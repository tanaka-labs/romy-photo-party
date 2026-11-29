import { useEffect, useRef, useState } from 'react';
import { DEFAULT_CONFIG, type AppConfig } from '../config';
import type { AssetRef } from '../lib/themes';
import { deleteImport, newId, requestPersistence, saveImport, storageEstimate } from '../lib/storage';
import { validateAndRasterize } from '../lib/export';
import { Icon } from './Icons';

interface Props {
  config: AppConfig;
  setConfig: (c: AppConfig) => void;
  imports: AssetRef[];
  onImportsChanged: () => Promise<void>;
  onGallery: () => void;
  onBack: () => void;
}

export function ParentSettings({ config, setConfig, imports, onImportsChanged, onGallery, onBack }: Props) {
  const [msg, setMsg] = useState<string | null>(null);
  const [persisted, setPersisted] = useState<boolean | null>(null);
  const [usage, setUsage] = useState('');
  const fileRef = useRef<HTMLInputElement>(null);
  const frameRef = useRef<HTMLInputElement>(null);
  const [frameMsg, setFrameMsg] = useState<string | null>(null);
  const set = <K extends keyof AppConfig>(k: K, v: AppConfig[K]) => setConfig({ ...config, [k]: v });

  useEffect(() => {
    void requestPersistence().then(setPersisted);
    void storageEstimate().then((e) => e && setUsage(`${(e.usage / 1048576).toFixed(1)} Mo utilisés`));
  }, []);

  const onFiles = async (files: FileList | null, kind: 'sticker' | 'frame' = 'sticker') => {
    if (!files?.length) return;
    let ok = 0;
    const errors: string[] = [];
    for (const f of Array.from(files).slice(0, 20)) {
      try {
        const v = await validateAndRasterize(f, kind === 'frame' ? { outMaxSide: 2400, requireTransparency: true } : {});
        await saveImport({ id: newId(), name: f.name.slice(0, 60), createdAt: Date.now(), blob: v.blob, width: v.width, height: v.height, kind });
        ok++;
      } catch (e) {
        errors.push(`${f.name} : ${(e as Error).message}`);
      }
    }
    await onImportsChanged();
    const text = `${ok} ${kind === 'frame' ? 'cadre(s)' : 'image(s)'} ajouté(s).${errors.length ? ' ' + errors.join(' ') : ''}`;
    if (kind === 'frame') setFrameMsg(text);
    else setMsg(text);
    if (fileRef.current) fileRef.current.value = '';
    if (frameRef.current) frameRef.current.value = '';
  };

  const removeImport = async (id: string) => {
    await deleteImport(id.replace('import/', ''));
    await onImportsChanged();
  };

  const Toggle = ({ k, label }: { k: 'soundOn' | 'voiceOn' | 'galleryLocked' | 'autoReturn'; label: string }) => (
    <label className="toggle">
      <input type="checkbox" checked={config[k]} onChange={(e) => set(k, e.target.checked)} />
      <span className="track"><span className="thumb" /></span>
      {label}
    </label>
  );

  return (
    <main className="screen settings-screen">
      <header className="topbar">
        <button className="btn round" onClick={onBack} aria-label="Retour"><Icon name="back" /></button>
        <h1>Réglages parents</h1>
        <span className="spacer" />
        <button className="btn primary" onClick={onGallery}><Icon name="gallery" /> Galerie</button>
      </header>
      <div className="settings-grid">
        <section className="card">
          <h2>Fête</h2>
          <label className="field">Prénom <input value={config.birthdayName} maxLength={20} onChange={(e) => set('birthdayName', e.target.value || DEFAULT_CONFIG.birthdayName)} /></label>
          <label className="field">Âge <input type="number" min={1} max={99} value={config.age} onChange={(e) => set('age', Math.max(1, Math.min(99, Number(e.target.value) || DEFAULT_CONFIG.age)))} /></label>
          <label className="field">Compte à rebours
            <select value={config.countdownSeconds} onChange={(e) => set('countdownSeconds', Number(e.target.value))}>
              {[3, 5, 7, 10].map((n) => <option key={n} value={n}>{n} secondes</option>)}
            </select>
          </label>
        </section>
        <section className="card">
          <h2>Son et accès</h2>
          <Toggle k="soundOn" label="Sons (bips, appareil photo)" />
          <Toggle k="voiceOn" label="Voix en français" />
          <Toggle k="galleryLocked" label="Galerie réservée aux parents" />
          <Toggle k="autoReturn" label={`Retour automatique à l’accueil (${config.autoReturnSeconds} s après l’enregistrement)`} />
        </section>
        <section className="card">
          <h2>Mes images (privées)</h2>
          <p className="hint small">Autocollants : PNG/WebP transparents depuis Fichiers ou Photos. Ils restent sur cet iPad et ne sont jamais envoyés en ligne. SVG refusés.</p>
          <input ref={fileRef} type="file" accept="image/png,image/webp,image/jpeg" multiple onChange={(e) => void onFiles(e.target.files)} hidden />
          <button className="btn primary" onClick={() => fileRef.current?.click()}><Icon name="plus" /> Importer des images</button>
          <ImportGrid items={imports.filter((a) => a.kind !== 'frame')} onDelete={removeImport} />
          {msg && <p className="note">{msg}</p>}
        </section>
        <section className="card">
          <h2>Mes cadres (privés)</h2>
          <p className="hint small">Cadre : PNG transparent en portrait 3:4 (idéal 1800 × 2400 px), avec des trous transparents là où les photos doivent apparaître. Il remplace le cadre du thème et son titre. Choisis ensuite la disposition qui correspond aux trous. Reste sur cet iPad.</p>
          <input ref={frameRef} type="file" accept="image/png,image/webp" multiple onChange={(e) => void onFiles(e.target.files, 'frame')} hidden />
          <button className="btn primary" onClick={() => frameRef.current?.click()}><Icon name="plus" /> Importer des cadres</button>
          <ImportGrid items={imports.filter((a) => a.kind === 'frame')} onDelete={removeImport} tall />
          {frameMsg && <p className="note">{frameMsg}</p>}
        </section>
        <section className="card">
          <h2>Stockage</h2>
          <p>{usage}</p>
          <p>Stockage persistant : {persisted === null ? '…' : persisted ? 'accordé' : 'non accordé (Safari peut effacer les données en cas de manque de place)'}</p>
          <p className="hint small">Les photos restent dans ce navigateur sur cet iPad. Safari et l’app « écran d’accueil » ont des stockages séparés : utilisez toujours le même mode pendant la fête, et exportez le ZIP depuis la galerie avant d’effacer les données.</p>
        </section>
      </div>
    </main>
  );
}

function ImportGrid({ items, onDelete, tall }: { items: AssetRef[]; onDelete: (id: string) => void; tall?: boolean }) {
  return (
    <div className={`import-grid ${tall ? 'tall' : ''}`}>
      {items.map((a) => (
        <div key={a.id} className="import-item">
          <img src={a.src} alt="" />
          <button className="btn round danger small" aria-label="Supprimer l’image" onClick={() => onDelete(a.id)}><Icon name="trash" size={22} /></button>
        </div>
      ))}
    </div>
  );
}
