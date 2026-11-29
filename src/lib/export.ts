import { getFinal, getOriginal, listSessions } from './storage';

export function fileName(createdAt: number, suffix = '') {
  const d = new Date(createdAt);
  const p = (n: number) => String(n).padStart(2, '0');
  return `romy-${d.getFullYear()}${p(d.getMonth() + 1)}${p(d.getDate())}-${p(d.getHours())}${p(d.getMinutes())}${p(d.getSeconds())}${suffix}`;
}

export function toFile(blob: Blob, name: string): File {
  return new File([blob], name, { type: blob.type || 'image/jpeg', lastModified: Date.now() });
}

export function canShareFile(file: File): boolean {
  try {
    return typeof navigator.share === 'function' && typeof navigator.canShare === 'function' && navigator.canShare({ files: [file] });
  } catch {
    return false;
  }
}

export type ShareResult = 'shared' | 'cancelled' | 'unsupported' | 'error';

/** Must be called directly from a click handler (user activation). */
export async function shareFile(file: File): Promise<ShareResult> {
  if (!canShareFile(file)) return 'unsupported';
  try {
    await navigator.share({ files: [file] });
    return 'shared';
  } catch (e) {
    return (e as DOMException)?.name === 'AbortError' ? 'cancelled' : 'error';
  }
}

export function downloadBlob(blob: Blob, name: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = name;
  a.rel = 'noopener';
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

/** Builds a ZIP of every saved session locally: decorees/ and originales/ folders. */
export async function buildZip(onProgress?: (done: number, total: number) => void): Promise<Blob> {
  const { default: JSZip } = await import('jszip');
  const zip = new JSZip();
  const dec = zip.folder('decorees')!;
  const orig = zip.folder('originales')!;
  const sessions = await listSessions();
  let done = 0;
  for (const s of sessions) {
    const base = fileName(s.createdAt);
    const f = await getFinal(s.id);
    if (f) dec.file(`${base}.jpg`, f, { binary: true });
    for (let i = 0; i < s.photoCount; i++) {
      const o = await getOriginal(s.id, i);
      if (o) orig.file(`${base}/photo-${i + 1}.jpg`, o, { binary: true });
    }
    onProgress?.(++done, sessions.length);
  }
  // JPEGs are already compressed: STORE keeps CPU and memory low.
  return zip.generateAsync({ type: 'blob', compression: 'STORE', mimeType: 'application/zip' });
}

// ---------- parent imports ----------
export const IMPORT_LIMITS = { maxBytes: 8 * 1024 * 1024, maxSide: 4096, minSide: 32, outMaxSide: 1024 };
const ALLOWED = ['image/png', 'image/webp', 'image/jpeg'];

export interface ValidatedImport { blob: Blob; width: number; height: number }

/**
 * Validates and re-encodes an imported image. SVG and anything else are rejected;
 * raster images are decoded and re-rasterized to PNG, which strips metadata and
 * cannot carry scripts or external references.
 */
export interface ImportOptions {
  /** longest side of the stored PNG */
  outMaxSide?: number;
  /** frames must let the photos show through */
  requireTransparency?: boolean;
}

export async function validateAndRasterize(file: File, opts: ImportOptions = {}): Promise<ValidatedImport> {
  if (!ALLOWED.includes(file.type)) throw new Error('Format non accepté (PNG, WebP ou JPEG uniquement).');
  if (file.size > IMPORT_LIMITS.maxBytes) throw new Error('Fichier trop lourd (8 Mo maximum).');
  const head = new Uint8Array(await file.slice(0, 12).arrayBuffer());
  const isPng = head[0] === 0x89 && head[1] === 0x50 && head[2] === 0x4e && head[3] === 0x47;
  const isJpg = head[0] === 0xff && head[1] === 0xd8;
  const isWebp = head[0] === 0x52 && head[1] === 0x49 && head[8] === 0x57 && head[9] === 0x45;
  if (!isPng && !isJpg && !isWebp) throw new Error("Le contenu du fichier n'est pas une image valide.");
  let bmp: ImageBitmap;
  try {
    bmp = await createImageBitmap(file);
  } catch {
    throw new Error("Impossible de lire l'image.");
  }
  const { width, height } = bmp;
  if (width > IMPORT_LIMITS.maxSide || height > IMPORT_LIMITS.maxSide) {
    bmp.close();
    throw new Error('Image trop grande (4096 px maximum).');
  }
  if (width < IMPORT_LIMITS.minSide || height < IMPORT_LIMITS.minSide) {
    bmp.close();
    throw new Error('Image trop petite.');
  }
  const scale = Math.min(1, (opts.outMaxSide ?? IMPORT_LIMITS.outMaxSide) / Math.max(width, height));
  const c = document.createElement('canvas');
  c.width = Math.round(width * scale);
  c.height = Math.round(height * scale);
  c.getContext('2d')!.drawImage(bmp, 0, 0, c.width, c.height);
  bmp.close();
  if (opts.requireTransparency && transparentShare(c) < 0.03) {
    c.width = c.height = 0;
    throw new Error("Ce cadre n'a pas de zones transparentes : les photos seraient cachées. Utilise un PNG avec des trous transparents.");
  }
  const blob = await new Promise<Blob>((res, rej) => c.toBlob((b) => (b ? res(b) : rej(new Error('Encodage impossible'))), 'image/png'));
  const out = { blob, width: c.width, height: c.height };
  c.width = c.height = 0;
  return out;
}

/** Share of (mostly) transparent pixels, sampled on a small copy. */
export function transparentShare(src: HTMLCanvasElement): number {
  const p = document.createElement('canvas');
  p.width = 90;
  p.height = 120;
  const g = p.getContext('2d', { willReadFrequently: true })!;
  g.drawImage(src, 0, 0, p.width, p.height);
  const d = g.getImageData(0, 0, p.width, p.height).data;
  let t = 0;
  for (let i = 3; i < d.length; i += 4) if (d[i] < 128) t++;
  return t / (d.length / 4);
}

export function canShareFiles(files: File[]): boolean {
  try {
    return files.length > 0 && typeof navigator.share === 'function' && typeof navigator.canShare === 'function' && navigator.canShare({ files });
  } catch {
    return false;
  }
}

/** Shares several images at once (iOS: « Enregistrer N images » → Photos). Call from a click handler. */
export async function shareFiles(files: File[]): Promise<ShareResult> {
  if (!canShareFiles(files)) return 'unsupported';
  try {
    await navigator.share({ files });
    return 'shared';
  } catch (e) {
    return (e as DOMException)?.name === 'AbortError' ? 'cancelled' : 'error';
  }
}
