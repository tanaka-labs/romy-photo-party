import { useEffect, useState } from 'react';
import { frameLooksUsable } from '../lib/canvas';

export type CameraStatus = 'idle' | 'starting' | 'ready' | 'error';
export type CameraErrorKind = 'denied' | 'missing' | 'busy' | 'insecure' | 'timeout' | 'ended' | 'unknown';

export const CAMERA_ERRORS: Record<CameraErrorKind, { title: string; help: string }> = {
  denied: { title: "La caméra n'est pas autorisée", help: "Demande à un adulte : Réglages › Safari › Caméra › Autoriser, puis recharge la page." },
  missing: { title: 'Aucune caméra trouvée', help: 'Vérifie que la caméra avant fonctionne, puis réessaie.' },
  busy: { title: 'La caméra est occupée', help: 'Ferme les autres applications qui utilisent la caméra, puis réessaie.' },
  insecure: { title: 'Connexion non sécurisée', help: "La caméra fonctionne uniquement avec une adresse https://." },
  timeout: { title: "La caméra ne répond pas", help: 'Réessaie dans un instant.' },
  ended: { title: 'La caméra a été interrompue', help: 'Touche « Réessayer » pour la relancer.' },
  unknown: { title: 'Problème de caméra', help: 'Réessaie, ou recharge la page.' },
};

type Listener = () => void;

function errorKind(e: unknown): CameraErrorKind {
  const n = (e as DOMException)?.name;
  if (n === 'NotAllowedError' || n === 'SecurityError' || n === 'PermissionDeniedError') return 'denied';
  if (n === 'NotFoundError' || n === 'OverconstrainedError' || n === 'DevicesNotFoundError') return 'missing';
  if (n === 'NotReadableError' || n === 'AbortError' || n === 'TrackStartError') return 'busy';
  return 'unknown';
}

/** Simulated camera for tests (?simcam=1): an animated canvas stream, no real camera. */
function simulatedStream(): MediaStream {
  const c = document.createElement('canvas');
  c.width = 1280;
  c.height = 720;
  const g = c.getContext('2d')!;
  let t = 0;
  const id = setInterval(() => {
    t++;
    const grd = g.createLinearGradient(0, 0, 1280, 720);
    grd.addColorStop(0, `hsl(${(t * 2) % 360} 70% 70%)`);
    grd.addColorStop(1, `hsl(${(t * 2 + 120) % 360} 70% 60%)`);
    g.fillStyle = grd;
    g.fillRect(0, 0, 1280, 720);
    g.fillStyle = '#fff';
    g.beginPath();
    g.arc(640 + Math.sin(t / 15) * 200, 360, 140, 0, Math.PI * 2);
    g.fill();
    g.fillStyle = '#333';
    g.font = 'bold 72px sans-serif';
    g.fillText('CAMÉRA SIMULÉE ' + t, 60, 110); // readable text reveals mirroring
    g.fillRect(60, 600, 120, 60); // left marker
  }, 33);
  const stream = (c as HTMLCanvasElement & { captureStream(fps: number): MediaStream }).captureStream(30);
  stream.getVideoTracks()[0].addEventListener('ended', () => clearInterval(id));
  (stream as MediaStream & { _stop?: () => void })._stop = () => clearInterval(id);
  return stream;
}

class CameraController {
  status: CameraStatus = 'idle';
  error: CameraErrorKind | null = null;
  stream: MediaStream | null = null;
  simulate = false;
  private listeners = new Set<Listener>();
  private startPromise: Promise<MediaStream | null> | null = null;
  private generation = 0;

  subscribe(l: Listener) {
    this.listeners.add(l);
    return () => void this.listeners.delete(l);
  }
  private emit() {
    this.listeners.forEach((l) => l());
  }
  private set(status: CameraStatus, error: CameraErrorKind | null = null) {
    this.status = status;
    this.error = error;
    this.emit();
  }

  /** Starts (or reuses) the front camera. Safe to call repeatedly. */
  start(): Promise<MediaStream | null> {
    if (this.stream && this.stream.getVideoTracks().some((t) => t.readyState === 'live')) return Promise.resolve(this.stream);
    if (this.startPromise) return this.startPromise;
    const gen = ++this.generation;
    this.set('starting');
    this.startPromise = (async () => {
      try {
        let stream: MediaStream;
        if (this.simulate) stream = simulatedStream();
        else {
          if (!navigator.mediaDevices?.getUserMedia) {
            this.set('error', window.isSecureContext ? 'missing' : 'insecure');
            return null;
          }
          try {
            stream = await navigator.mediaDevices.getUserMedia({
              video: { facingMode: 'user', width: { ideal: 1920 }, height: { ideal: 1080 } },
              audio: false,
            });
          } catch (e) {
            if ((e as DOMException)?.name !== 'OverconstrainedError') throw e;
            stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'user' }, audio: false });
          }
        }
        if (gen !== this.generation) {
          stopStream(stream);
          return null;
        }
        stream.getVideoTracks().forEach((t) =>
          t.addEventListener('ended', () => {
            if (this.stream === stream) {
              this.stream = null;
              this.set('error', 'ended');
            }
          }),
        );
        this.stream = stream;
        this.set('ready');
        return stream;
      } catch (e) {
        if (gen === this.generation) this.set('error', errorKind(e));
        return null;
      } finally {
        this.startPromise = null;
      }
    })();
    return this.startPromise;
  }

  stop() {
    this.generation++;
    this.startPromise = null;
    if (this.stream) stopStream(this.stream);
    this.stream = null;
    this.set('idle');
  }

  /** Test hook: simulates the camera being cut off (e.g. another app took it). */
  simulateInterruption() {
    const s = this.stream;
    if (!s) return;
    stopStream(s);
    this.stream = null;
    this.set('error', 'ended');
  }
}

function stopStream(s: MediaStream) {
  s.getTracks().forEach((t) => t.stop());
  (s as MediaStream & { _stop?: () => void })._stop?.();
}

export const camera = new CameraController();

export function useCamera() {
  const [, force] = useState(0);
  useEffect(() => camera.subscribe(() => force((n) => n + 1)), []);
  return camera;
}

/** Waits until the video element shows real, non-black frames. */
export async function waitForUsableVideo(video: HTMLVideoElement, timeoutMs = 8000): Promise<boolean> {
  const start = performance.now();
  if (video.readyState < 1) {
    await new Promise<void>((res) => {
      const done = () => res();
      video.addEventListener('loadedmetadata', done, { once: true });
      setTimeout(done, timeoutMs);
    });
  }
  try {
    await video.play();
  } catch {
    /* autoplay with muted+playsinline should work; keep checking frames */
  }
  const probe = document.createElement('canvas');
  probe.width = 32;
  probe.height = 18;
  const pctx = probe.getContext('2d', { willReadFrequently: true })!;
  while (performance.now() - start < timeoutMs) {
    if (video.videoWidth > 0 && video.readyState >= 2) {
      pctx.drawImage(video, 0, 0, 32, 18);
      if (frameLooksUsable(pctx.getImageData(0, 0, 32, 18).data)) return true;
    }
    await new Promise((r) => setTimeout(r, 120));
  }
  return false;
}

export interface Capture {
  blob: Blob;
  bitmap: ImageBitmap | HTMLCanvasElement;
  width: number;
  height: number;
}

/** Grabs a mirrored full-resolution frame. Returns null if the frame is black/unready. */
export async function captureFrame(video: HTMLVideoElement, quality = 0.92): Promise<Capture | null> {
  const w = video.videoWidth, h = video.videoHeight;
  if (!w || !h || video.readyState < 2) return null;
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d')!;
  ctx.translate(w, 0);
  ctx.scale(-1, 1); // mirror, matching the preview
  ctx.drawImage(video, 0, 0, w, h);
  const probe = document.createElement('canvas');
  probe.width = 32;
  probe.height = 18;
  const p = probe.getContext('2d', { willReadFrequently: true })!;
  p.drawImage(c, 0, 0, 32, 18);
  if (!frameLooksUsable(p.getImageData(0, 0, 32, 18).data)) return null;
  const blob = await new Promise<Blob | null>((r) => c.toBlob(r, 'image/jpeg', quality));
  if (!blob) return null;
  let bitmap: ImageBitmap | HTMLCanvasElement = c;
  try {
    bitmap = await createImageBitmap(c);
    c.width = c.height = 0;
  } catch {
    /* keep the canvas */
  }
  return { blob, bitmap, width: w, height: h };
}
