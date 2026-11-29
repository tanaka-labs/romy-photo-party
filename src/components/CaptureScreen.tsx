import { useCallback, useEffect, useRef, useState } from 'react';
import { URL_FLAGS, type AppConfig } from '../config';
import type { ThemeManifest } from '../lib/themes';
import { pickPrompts } from '../lib/prompts';
import { camera, captureFrame, useCamera, waitForUsableVideo, type Capture } from '../hooks/useCamera';
import { cancelSpeech, speak } from '../hooks/useSpeech';
import { sfx } from '../hooks/useAudio';
import { isAbort, runCountdown, sleep } from '../hooks/useCountdown';
import { CameraView, prefersReducedMotion } from './common';
import { Icon } from './Icons';

interface Props { config: AppConfig; theme: ThemeManifest; onDone: (c: Capture[]) => void; onExit: () => void }

type Phase = 'prepare' | 'prompt' | 'countdown' | 'flash' | 'preview' | 'done' | 'interrupted' | 'failed';

export function CaptureScreen({ config, theme, onDone, onExit }: Props) {
  const cam = useCamera();
  const total = config.photosPerSession;
  const [prompts] = useState(() => pickPrompts(theme.prompts, total));
  const [index, setIndex] = useState(0);
  const [phase, setPhase] = useState<Phase>('prepare');
  const [count, setCount] = useState(0);
  const [shots, setShots] = useState<Capture[]>([]);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const shotsRef = useRef<Capture[]>([]);
  const running = useRef(false);
  const finished = useRef(false);
  const onVideo = useCallback((v: HTMLVideoElement | null) => void (videoRef.current = v), []);

  const countdownSec = URL_FLAGS.fast ? 3 : config.countdownSeconds;
  const tickMs = URL_FLAGS.fast ? 300 : 1000;

  const run = useCallback(async () => {
    if (running.current || finished.current) return; // prevent duplicate starts
    running.current = true;
    const ac = new AbortController();
    abortRef.current = ac;
    const sig = ac.signal;
    try {
      setPhase('prepare');
      const stream = await camera.start();
      if (!stream) throw new Error('camera');
      await sleep(50, sig);
      const v = videoRef.current;
      if (!v || !(await waitForUsableVideo(v))) throw new Error('camera');
      for (let i = shotsRef.current.length; i < total; i++) {
        if (sig.aborted) return;
        setIndex(i);
        setPhase('prompt');
        // show the prompt for at least a few seconds, longer if the voice is still speaking
        await Promise.all([speak(prompts[i], URL_FLAGS.fast ? 1500 : 6000), sleep(URL_FLAGS.fast ? 600 : 3000, sig)]);
        setPhase('countdown');
        await runCountdown(countdownSec, (n) => {
          setCount(n);
          if (n <= 3) sfx.beep(n === 1);
        }, sig, tickMs);
        // capture: retry briefly if the frame is not usable (never store black frames)
        let shot: Capture | null = null;
        for (let a = 0; a < 15 && !shot; a++) {
          if (sig.aborted) return;
          shot = videoRef.current ? await captureFrame(videoRef.current, config.output.quality) : null;
          if (!shot) await sleep(120, sig);
        }
        if (!shot) throw new Error('frame');
        sfx.shutter();
        setPhase('flash');
        shotsRef.current = [...shotsRef.current, shot];
        setShots(shotsRef.current);
        const url = URL.createObjectURL(shot.blob);
        setPreviewUrl(url);
        await sleep(prefersReducedMotion() ? 80 : 250, sig);
        setPhase('preview');
        await sleep(URL_FLAGS.fast ? 400 : 2000, sig);
        URL.revokeObjectURL(url);
        setPreviewUrl(null);
      }
      setPhase('done');
      finished.current = true;
      await Promise.race([speak('Super ! Maintenant, on décore les photos !', 2500), sleep(URL_FLAGS.fast ? 200 : 1800, sig)]);
      if (!sig.aborted) onDone(shotsRef.current);
    } catch (e) {
      if (isAbort(e) || sig.aborted) return;
      cancelSpeech();
      setPhase(camera.status === 'error' || (e as Error).message === 'camera' ? 'interrupted' : 'failed');
    } finally {
      running.current = false;
    }
  }, [config.output.quality, countdownSec, onDone, prompts, tickMs, total]);

  const interrupt = useCallback(() => {
    if (finished.current) return;
    abortRef.current?.abort();
    cancelSpeech();
    setPreviewUrl((u) => {
      if (u) URL.revokeObjectURL(u);
      return null;
    });
    setPhase('interrupted');
  }, []);

  useEffect(() => {
    // deferred so a dev StrictMode mount/unmount/mount only starts one sequence
    const t = setTimeout(() => void run(), 0);
    return () => {
      clearTimeout(t);
      abortRef.current?.abort();
      cancelSpeech();
    };
  }, [run]);

  // Backgrounding: stop everything and offer to continue.
  useEffect(() => {
    const onVis = () => {
      if (document.visibilityState === 'hidden' && !finished.current) {
        interrupt();
        camera.stop();
      }
    };
    document.addEventListener('visibilitychange', onVis);
    return () => document.removeEventListener('visibilitychange', onVis);
  }, [interrupt]);

  // Camera track ended mid-session.
  useEffect(() => {
    if (cam.status === 'error' && !finished.current) interrupt();
  }, [cam.status, interrupt]);

  const resume = () => {
    camera.stop();
    const tryRun = () => (running.current ? setTimeout(tryRun, 150) : void run());
    void camera.start().then(tryRun);
  };
  const restart = () => {
    shotsRef.current.forEach((s) => 'close' in s.bitmap && (s.bitmap as ImageBitmap).close());
    shotsRef.current = [];
    setShots([]);
    resume();
  };

  return (
    <main className="screen capture-screen" data-phase={phase}>
      <CameraView className="full" onVideo={onVideo} />
      <div className="capture-top">
        <button className="btn round" onClick={() => { abortRef.current?.abort(); onExit(); }} aria-label="Arrêter"><Icon name="home" /></button>
        <div className="progress" aria-label={`Photo ${Math.min(index + 1, total)} sur ${total}`}>
          {Array.from({ length: total }, (_, i) => (
            <div key={i} className={`dot ${i < shots.length ? 'done' : i === index ? 'current' : ''}`}>
              {shots[i] ? <ShotThumb shot={shots[i]} /> : <span>{i + 1}</span>}
            </div>
          ))}
        </div>
        <span className="spacer" />
      </div>
      {(phase === 'prompt' || phase === 'countdown') && (
        <div className="prompt-bubble" key={index}>
          <small>Photo {index + 1} / {total}</small>
          {prompts[index]}
        </div>
      )}
      {phase === 'countdown' && <div className="countdown" key={count}>{count}</div>}
      {phase === 'prepare' && <div className="prompt-bubble">Regarde la caméra…</div>}
      {phase === 'flash' && <div className="flash" />}
      {phase === 'preview' && previewUrl && (
        <div className="shot-preview"><img src={previewUrl} alt="Photo prise" /><span>Trop bien !</span></div>
      )}
      {phase === 'done' && <div className="prompt-bubble big">Super ! On décore !</div>}
      {(phase === 'interrupted' || phase === 'failed') && (
        <div className="overlay">
          <div className="card dialog" role="alertdialog">
            <h2>{phase === 'failed' ? 'Oups, la photo a raté' : 'Oups ! La séance a été interrompue'}</h2>
            <p>{shots.length > 0 ? `${shots.length} photo${shots.length > 1 ? 's' : ''} déjà prise${shots.length > 1 ? 's' : ''}.` : 'Aucune photo prise pour le moment.'}</p>
            <div className="row">
              {shots.length > 0 && <button className="btn big primary" onClick={resume}><Icon name="play" /> Continuer</button>}
              <button className={`btn big ${shots.length ? '' : 'primary'}`} onClick={restart}><Icon name="refresh" /> Recommencer</button>
              <button className="btn big" onClick={onExit}><Icon name="home" /> Accueil</button>
            </div>
          </div>
        </div>
      )}
    </main>
  );
}

function ShotThumb({ shot }: { shot: Capture }) {
  const [url, setUrl] = useState<string | null>(null);
  useEffect(() => {
    const u = URL.createObjectURL(shot.blob);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [shot]);
  return url ? <img src={url} alt="" /> : null;
}
