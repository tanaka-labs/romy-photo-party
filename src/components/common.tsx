import { useEffect, useRef, type ReactNode } from 'react';
import { camera, useCamera, CAMERA_ERRORS } from '../hooks/useCamera';
import { Icon } from './Icons';

export const prefersReducedMotion = () => typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;

/** Live, mirrored, cover-cropped camera preview. */
export function CameraView({ onVideo, className = '' }: { onVideo?: (v: HTMLVideoElement | null) => void; className?: string }) {
  const cam = useCamera();
  const ref = useRef<HTMLVideoElement>(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (v.srcObject !== cam.stream) v.srcObject = cam.stream;
    if (cam.stream) void v.play().catch(() => undefined);
  }, [cam.stream]);
  useEffect(() => {
    onVideo?.(ref.current);
    return () => onVideo?.(null);
  }, [onVideo]);
  return (
    <div className={`camera-view ${className}`}>
      <video ref={ref} autoPlay muted playsInline disablePictureInPicture />
      {cam.status === 'starting' && <div className="camera-msg">Ouverture de la caméra…</div>}
    </div>
  );
}

export function CameraErrorPanel({ onRetry, onHome }: { onRetry: () => void; onHome: () => void }) {
  const cam = useCamera();
  if (cam.status !== 'error' || !cam.error) return null;
  const e = CAMERA_ERRORS[cam.error];
  return (
    <div className="overlay">
      <div className="card dialog" role="alertdialog" aria-label={e.title}>
        <div className="dialog-icon"><Icon name="camera" size={64} /></div>
        <h2>{e.title}</h2>
        <p>{e.help}</p>
        <div className="row">
          <button className="btn big primary" onClick={() => { camera.stop(); onRetry(); }}><Icon name="refresh" /> Réessayer</button>
          <button className="btn big" onClick={onHome}><Icon name="home" /> Accueil</button>
        </div>
      </div>
    </div>
  );
}

export function Confirm({ title, text, yes, no, onYes, onNo }: { title: string; text?: ReactNode; yes: string; no: string; onYes: () => void; onNo: () => void }) {
  return (
    <div className="overlay" onClick={onNo}>
      <div className="card dialog" role="alertdialog" aria-label={title} onClick={(e) => e.stopPropagation()}>
        <h2>{title}</h2>
        {text && <p>{text}</p>}
        <div className="row">
          <button className="btn big danger" onClick={onYes}>{yes}</button>
          <button className="btn big primary" onClick={onNo}>{no}</button>
        </div>
      </div>
    </div>
  );
}

export function Sparkles() {
  return (
    <div className="sparkles" aria-hidden="true">
      {Array.from({ length: 14 }, (_, i) => (
        <span key={i} style={{ left: `${(i * 37) % 100}%`, top: `${(i * 53) % 100}%`, animationDelay: `${(i % 7) * 0.4}s` }} className={i % 3 ? 'spk star' : 'spk heart'} />
      ))}
    </div>
  );
}

export const FR_NUMBERS = ['zéro', 'une', 'deux', 'trois', 'quatre', 'cinq', 'six', 'sept', 'huit'];
