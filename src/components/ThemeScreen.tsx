import type { ThemeManifest } from '../lib/themes';
import { Icon } from './Icons';
import { speak } from '../hooks/useSpeech';
import { sfx } from '../hooks/useAudio';
import { useEffect } from 'react';

interface Props { themes: ThemeManifest[]; selected: string; onChoose: (id: string) => void; onBack: () => void }

export function ThemeScreen({ themes, selected, onChoose, onBack }: Props) {
  useEffect(() => {
    void speak('Choisis ton thème préféré !');
  }, []);
  return (
    <main className="screen theme-screen">
      <header className="topbar">
        <button className="btn round" onClick={onBack} aria-label="Retour"><Icon name="back" /></button>
        <h1>Choisis ton thème !</h1>
        <span className="spacer" />
      </header>
      <div className="theme-grid">
        {themes.map((t) => (
          <button
            key={t.id}
            className={`theme-card ${t.id === selected ? 'selected' : ''}`}
            style={{ ['--c1' as string]: t.palette.primary, ['--c2' as string]: t.palette.secondary }}
            onClick={() => {
              sfx.tap();
              onChoose(t.id);
            }}
          >
            {t.preview ? <img src={t.preview} alt="" draggable={false} /> : <div className="theme-fallback" />}
            <span>{t.name}</span>
          </button>
        ))}
      </div>
    </main>
  );
}
