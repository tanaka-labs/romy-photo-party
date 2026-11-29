import { useEffect, useState } from 'react';
import type { ThemeManifest } from '../lib/themes';
import { deleteSession, getFinal, listSessions, storageEstimate, type SessionMeta } from '../lib/storage';
import { buildZip, canShareFile, downloadBlob, fileName, shareFile, toFile } from '../lib/export';
import { Confirm } from './common';
import { Icon } from './Icons';

interface Props { themes: ThemeManifest[]; onBack: () => void }

const fmtDate = (t: number) => new Date(t).toLocaleString('fr-FR', { day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit' });
const mb = (n: number) => `${(n / 1024 / 1024).toFixed(n > 1e9 ? 0 : 1)} Mo`;

export function GalleryScreen({ themes, onBack }: Props) {
  const [items, setItems] = useState<(SessionMeta & { url: string })[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [open, setOpen] = useState<{ meta: SessionMeta; url: string; blob: Blob } | null>(null);
  const [toDelete, setToDelete] = useState<SessionMeta | null>(null);
  const [zipState, setZipState] = useState<null | { done: number; total: number } | { blob: Blob }>(null);
  const [usage, setUsage] = useState<string>('');

  const load = async () => {
    try {
      const list = await listSessions();
      setItems((old) => {
        old?.forEach((o) => URL.revokeObjectURL(o.url));
        return list.map((m) => ({ ...m, url: URL.createObjectURL(m.thumb) }));
      });
      const est = await storageEstimate();
      if (est) setUsage(`${mb(est.usage)} utilisés${est.quota ? ` sur ${mb(est.quota)}` : ''}`);
    } catch {
      setError('Impossible de lire les photos enregistrées.');
    }
  };

  useEffect(() => {
    void load();
    return () => setItems((old) => (old?.forEach((o) => URL.revokeObjectURL(o.url)), null));
  }, []);

  useEffect(() => () => void (open && URL.revokeObjectURL(open.url)), [open]);

  const openItem = async (m: SessionMeta) => {
    const blob = await getFinal(m.id);
    if (blob) setOpen({ meta: m, blob, url: URL.createObjectURL(blob) });
  };

  const exportOne = () => {
    if (!open) return;
    const f = toFile(open.blob, `${fileName(open.meta.createdAt)}.jpg`);
    if (canShareFile(f)) void shareFile(f);
    else downloadBlob(f, f.name);
  };

  const makeZip = async () => {
    setError(null);
    setZipState({ done: 0, total: items?.length ?? 0 });
    try {
      const blob = await buildZip((done, total) => setZipState({ done, total }));
      setZipState({ blob });
    } catch {
      setZipState(null);
      setError("Pas assez de mémoire pour créer le ZIP. Exporte les photos une par une, ou supprime-en quelques-unes après les avoir exportées.");
    }
  };
  const zipName = `romy-photo-party-${new Date().toISOString().slice(0, 10)}.zip`;
  const sendZip = (blob: Blob) => {
    const f = new File([blob], zipName, { type: 'application/zip' });
    if (canShareFile(f)) void shareFile(f);
    else downloadBlob(f, f.name);
  };

  const themeName = (id: string) => themes.find((t) => t.id === id)?.name ?? id;

  return (
    <main className="screen gallery-screen">
      <header className="topbar">
        <button className="btn round" onClick={onBack} aria-label="Retour"><Icon name="back" /></button>
        <h1>Les photos ({items?.length ?? '…'})</h1>
        <span className="spacer" />
        <button className="btn primary" onClick={() => void makeZip()} disabled={!items?.length || (!!zipState && 'done' in zipState)}>
          <Icon name="zip" /> Tout exporter (ZIP)
        </button>
      </header>
      {usage && <p className="hint small center">Stockage local : {usage}. Exporte tout avant d’effacer les données de Safari.</p>}
      {error && <p className="error-box" role="alert">{error}</p>}
      {zipState && 'done' in zipState && <p className="note center">Création du ZIP… {zipState.done} / {zipState.total}</p>}
      {zipState && 'blob' in zipState && (
        <div className="note center">
          ZIP prêt ({mb(zipState.blob.size)}).{' '}
          <button className="btn primary" onClick={() => sendZip(zipState.blob)}><Icon name="share" /> Enregistrer le ZIP</button>
        </div>
      )}
      {items && items.length === 0 && <p className="lead center">Aucune photo pour le moment.</p>}
      <div className="gallery-grid">
        {items?.map((m) => (
          <button key={m.id} className="gallery-item" onClick={() => void openItem(m)}>
            <img src={m.url} alt="" loading="lazy" />
            <span>{fmtDate(m.createdAt)}</span>
            <small>{themeName(m.themeId)}</small>
          </button>
        ))}
      </div>
      {open && (
        <div className="overlay full-image" onClick={() => setOpen(null)}>
          <img src={open.url} alt="Photo en grand" onClick={(e) => e.stopPropagation()} />
          <div className="row" onClick={(e) => e.stopPropagation()}>
            <button className="btn big primary" onClick={exportOne}><Icon name="share" /> Exporter</button>
            <button className="btn big danger" onClick={() => setToDelete(open.meta)}><Icon name="trash" /> Supprimer</button>
            <button className="btn big" onClick={() => setOpen(null)}><Icon name="close" /> Fermer</button>
          </div>
        </div>
      )}
      {toDelete && (
        <Confirm
          title="Supprimer cette photo ?"
          text="Elle sera effacée de l’iPad (photo décorée et originales). Impossible d’annuler."
          yes="Supprimer"
          no="Annuler"
          onNo={() => setToDelete(null)}
          onYes={async () => {
            await deleteSession(toDelete.id);
            setZipState(null); // a ZIP built before the deletion is stale
            setToDelete(null);
            setOpen(null);
            void load();
          }}
        />
      )}
    </main>
  );
}
