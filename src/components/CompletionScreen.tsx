import { useEffect, useMemo, useRef, useState } from 'react';
import type { AppConfig } from '../config';
import type { SaveState } from '../App';
import { exportCollage, type EditState, type HeaderText } from '../lib/canvas';
import { preloadTheme, type ThemeManifest } from '../lib/themes';
import { newId, saveSessionWithFaults, StorageError } from '../lib/storage';
import { canShareFile, downloadBlob, fileName, shareFile, toFile } from '../lib/export';
import type { Capture } from '../hooks/useCamera';
import { sfx } from '../hooks/useAudio';
import { speak } from '../hooks/useSpeech';
import { Icon } from './Icons';
import { Sparkles } from './common';

interface Props {
  config: AppConfig;
  theme: ThemeManifest;
  captures: Capture[];
  edit: EditState;
  header: HeaderText;
  save: SaveState;
  setSave: (s: SaveState) => void;
  onBackToEdit: () => void;
  onNew: () => void;
  onGallery: () => void;
}

export function CompletionScreen(p: Props) {
  const { save, setSave } = p;
  const [url, setUrl] = useState<string | null>(null);
  const [showFull, setShowFull] = useState(false);
  const [sharing, setSharing] = useState(false);
  const [note, setNote] = useState<string | null>(null);
  const [left, setLeft] = useState(p.config.autoReturnSeconds);
  const busy = useRef(false);
  const createdAt = useRef(Date.now());

  const doSave = async () => {
    if (busy.current) return;
    busy.current = true;
    setSave({ status: 'saving', final: save.final });
    let rendered: Blob | undefined = save.final;
    try {
      await preloadTheme(p.theme);
      if (document.fonts?.ready) await document.fonts.ready;
      const { width, height, quality } = p.config.output;
      const photos = p.captures.map((c) => ({ bitmap: c.bitmap, width: c.width, height: c.height }));
      const { full, thumb } = await exportCollage({ theme: p.theme, edit: p.edit, photos, header: p.header }, width, height, quality);
      rendered = full;
      const id = save.id ?? newId();
      await saveSessionWithFaults({
        id,
        createdAt: createdAt.current,
        themeId: p.theme.id,
        layout: p.edit.layout,
        photoCount: p.captures.length,
        thumb,
        final: full,
        originals: p.captures.map((c) => c.blob),
      });
      // success only after the IndexedDB transaction has completed
      setSave({ status: 'saved', id, final: full });
      sfx.celebrate();
      void speak('Bravo ! Tes photos sont magnifiques !');
    } catch (e) {
      const msg = e instanceof StorageError && e.kind === 'quota' ? "La mémoire de l'iPad est pleine." : "L'enregistrement n'a pas fonctionné.";
      // keep the rendered image so it can still be exported manually
      setSave({ status: 'error', error: msg, final: rendered });
    } finally {
      busy.current = false;
    }
  };

  useEffect(() => {
    if (save.status === 'idle') void doSave();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!save.final) return;
    const u = URL.createObjectURL(save.final);
    setUrl(u);
    return () => URL.revokeObjectURL(u);
  }, [save.final]);

  // pre-generate the File so share() can be called synchronously from the tap
  const file = useMemo(() => (save.final ? toFile(save.final, `${fileName(createdAt.current)}.jpg`) : null), [save.final]);

  // optional auto-return, only after a successful save and never while sharing
  useEffect(() => {
    if (!p.config.autoReturn || save.status !== 'saved' || sharing || showFull) return;
    setLeft(p.config.autoReturnSeconds);
    const t = setInterval(() => setLeft((n) => n - 1), 1000);
    const reset = () => setLeft(p.config.autoReturnSeconds);
    window.addEventListener('pointerdown', reset);
    return () => {
      clearInterval(t);
      window.removeEventListener('pointerdown', reset);
    };
  }, [p.config.autoReturn, p.config.autoReturnSeconds, save.status, sharing, showFull]);
  useEffect(() => {
    if (left <= 0 && save.status === 'saved' && !sharing) p.onNew();
  }, [left, save.status, sharing, p]);

  const onSavePhoto = () => {
    if (!file) return;
    if (canShareFile(file)) {
      setSharing(true);
      setNote(null);
      void shareFile(file).then((r) => {
        setSharing(false);
        if (r === 'shared') setNote('Photo partagée. Si tu as choisi « Enregistrer l’image », elle est dans Photos.');
        if (r === 'error') {
          setNote('Le partage n’a pas marché. Appuie longuement sur l’image pour l’enregistrer.');
          setShowFull(true);
        }
      });
    } else {
      downloadBlob(file, file.name);
      setShowFull(true);
      setNote('Si rien ne se passe, appuie longuement sur l’image puis « Enregistrer dans Photos ».');
    }
  };

  return (
    <main className="screen complete-screen">
      {save.status === 'saved' && <Sparkles />}
      <section className="complete-photo">
        {url ? <img src={url} alt="Ton montage photo" onClick={() => setShowFull(true)} /> : <div className="saving-spinner" aria-label="Enregistrement" />}
      </section>
      <section className="complete-side">
        {save.status === 'saving' && <h1>Enregistrement…</h1>}
        {save.status === 'saved' && (
          <>
            <h1 className="rainbow-text">Bravo !</h1>
            <p className="lead">Tes photos sont magnifiques !</p>
          </>
        )}
        {save.status === 'error' && (
          <div className="error-box" role="alert">
            <h2>Oups !</h2>
            <p>{save.error} Tes décorations sont gardées.</p>
            <div className="col">
              <button className="btn big primary" onClick={() => void doSave()}><Icon name="refresh" /> Réessayer</button>
              {file && <button className="btn big" onClick={onSavePhoto}><Icon name="share" /> Exporter la photo</button>}
              <button className="btn big" onClick={p.onBackToEdit}><Icon name="back" /> Retour à la décoration</button>
            </div>
          </div>
        )}
        {save.status === 'saved' && (
          <div className="col">
            <button className="btn big primary" onClick={onSavePhoto} disabled={!file}><Icon name="share" /> Enregistrer la photo</button>
            <button className="btn big mint" onClick={p.onNew}><Icon name="camera" /> Nouvelle photo</button>
            <button className="btn big" onClick={p.onGallery}><Icon name="gallery" /> Voir les photos</button>
          </div>
        )}
        {note && <p className="note">{note}</p>}
        {save.status === 'saved' && p.config.autoReturn && !sharing && left <= 15 && <p className="hint small">Retour à l’accueil dans {left} s…</p>}
      </section>
      {showFull && url && (
        <div className="overlay full-image" onClick={() => setShowFull(false)}>
          <img src={url} alt="Ton montage photo en grand" onClick={(e) => e.stopPropagation()} />
          <p>Appuie longuement sur l’image pour l’enregistrer.</p>
          <button className="btn round close" aria-label="Fermer"><Icon name="close" /></button>
        </div>
      )}
    </main>
  );
}
