import { useEffect, useRef } from 'react';
import type { AppConfig } from '../config';
import { camera, useCamera } from '../hooks/useCamera';
import { speak } from '../hooks/useSpeech';
import { CameraErrorPanel, CameraView, FR_NUMBERS } from './common';
import { Icon } from './Icons';

interface Props { config: AppConfig; onStart: () => void; onBack: () => void }

export function CameraScreen({ config, onStart, onBack }: Props) {
  const cam = useCamera();
  const started = useRef(false);
  useEffect(() => {
    void camera.start();
    const n = FR_NUMBERS[config.photosPerSession] ?? String(config.photosPerSession);
    const what = config.photosPerSession === 1 ? 'une photo rigolote' : `${n} photos rigolotes`;
    void speak(`Bienvenue ! Place-toi devant la caméra. C'est parti pour ${what} !`);
  }, [config.photosPerSession]);
  const go = () => {
    if (started.current || cam.status !== 'ready') return; // no duplicate starts
    started.current = true;
    onStart();
  };
  return (
    <main className="screen camera-screen">
      <header className="topbar">
        <button className="btn round" onClick={onBack} aria-label="Accueil"><Icon name="home" /></button>
        <h1>Prêts pour les photos ?</h1>
        <span className="spacer" />
      </header>
      <div className="camera-stage">
        <CameraView className="framed" />
        <div className="side-panel">
          <p className="hint">Place-toi devant la caméra.<br />On va faire <b>{config.photosPerSession} photos</b> rigolotes !</p>
          <button className="btn mega primary pulse" disabled={cam.status !== 'ready'} onClick={go}>
            <Icon name="play" size={56} /> On y va !
          </button>
        </div>
      </div>
      <CameraErrorPanel onRetry={() => void camera.start()} onHome={onBack} />
    </main>
  );
}
