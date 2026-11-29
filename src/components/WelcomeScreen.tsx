import { useRef } from 'react';
import type { AppConfig } from '../config';
import type { ThemeManifest } from '../lib/themes';
import { Icon } from './Icons';
import { Sparkles } from './common';

interface Props { config: AppConfig; themes: ThemeManifest[]; onStart: () => void; onParent: () => void; onGallery: () => void }

export function WelcomeScreen({ config, themes, onStart, onParent, onGallery }: Props) {
  const timer = useRef<number | undefined>(undefined);
  const hold = (fn: () => void) => ({
    onPointerDown: () => {
      clearTimeout(timer.current);
      timer.current = window.setTimeout(fn, 1500);
    },
    onPointerUp: () => clearTimeout(timer.current),
    onPointerLeave: () => clearTimeout(timer.current),
    onPointerCancel: () => clearTimeout(timer.current),
    onContextMenu: (e: React.MouseEvent) => e.preventDefault(),
  });
  const deco = themes.flatMap((t) => t.stickers.slice(0, 2)).slice(0, 10);
  return (
    <main className="screen welcome">
      <Sparkles />
      <div className="welcome-deco" aria-hidden="true">
        {deco.map((s, i) => (
          <img key={s.id} src={s.src} alt="" className={`float f${i}`} draggable={false} />
        ))}
      </div>
      <div className="welcome-center">
        <div className="badge-age">{config.age}</div>
        <h1 className="rainbow-text">{config.birthdayName} fête ses {config.age} ans !</h1>
        <p className="lead">Bienvenue au photobooth !</p>
        <button className="btn mega primary pulse" onClick={onStart}>
          <Icon name="camera" size={56} /> C'est parti !
        </button>
      </div>
      <div className="parent-corner">
        <button className="btn ghost tiny" aria-label="Photos (parents) — appui long" {...hold(onGallery)}>
          <Icon name="gallery" size={26} />
        </button>
        <button className="btn ghost tiny" aria-label="Réglages parents — appui long" {...hold(onParent)}>
          <Icon name="gear" size={26} />
        </button>
      </div>
    </main>
  );
}
