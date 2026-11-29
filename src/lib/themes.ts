export interface Palette { bg1: string; bg2: string; bg3: string; primary: string; secondary: string; accent: string; light: string; title: string; titleStroke: string }
export interface AssetRef { id: string; src: string; kind?: 'sticker' | 'frame' }
export interface FrameDef { id: string; name: string; layouts: Partial<Record<string, string>> }
export interface ThemeManifest {
  id: string;
  name: string;
  preview: string;
  palette: Palette;
  frames: FrameDef[];
  backgrounds: (AssetRef & { name: string })[];
  stickers: AssetRef[];
  accessories: AssetRef[];
  prompts: string[];
}

export const FALLBACK_THEME: ThemeManifest = {
  id: 'fallback',
  name: 'Fête',
  preview: '',
  palette: { bg1: '#fff0f7', bg2: '#ffd6ec', bg3: '#d9f4ff', primary: '#ff6fb5', secondary: '#8a7dff', accent: '#ffd23f', light: '#ffffff', title: '#e0458a', titleStroke: '#ffffff' },
  frames: [],
  backgrounds: [],
  stickers: [],
  accessories: [],
  prompts: [],
};

/** Validates a parsed manifest, filling anything missing from the fallback theme. */
export function normalizeManifest(raw: unknown): ThemeManifest | null {
  if (!raw || typeof raw !== 'object') return null;
  const m = raw as Partial<ThemeManifest>;
  if (typeof m.id !== 'string' || typeof m.name !== 'string') return null;
  const arr = <T,>(v: unknown): T[] => (Array.isArray(v) ? (v as T[]) : []);
  return {
    id: m.id,
    name: m.name,
    preview: typeof m.preview === 'string' ? m.preview : '',
    palette: { ...FALLBACK_THEME.palette, ...(m.palette ?? {}) },
    frames: arr<FrameDef>(m.frames).filter((f) => f && typeof f.id === 'string' && f.layouts),
    backgrounds: arr<AssetRef & { name: string }>(m.backgrounds).filter((b) => b && typeof b.src === 'string'),
    stickers: arr<AssetRef>(m.stickers).filter((s) => s && typeof s.src === 'string'),
    accessories: arr<AssetRef>(m.accessories).filter((s) => s && typeof s.src === 'string'),
    prompts: arr<string>(m.prompts).filter((p) => typeof p === 'string'),
  };
}

export interface ThemeLibrary { themes: ThemeManifest[]; general: AssetRef[] }

export async function loadThemeLibrary(): Promise<ThemeLibrary> {
  try {
    const idx = (await (await fetch('themes/index.json')).json()) as { themes: string[]; general: string };
    const themes = (
      await Promise.all(
        idx.themes.map(async (id) => {
          try {
            return normalizeManifest(await (await fetch(`themes/${id}/theme.json`)).json());
          } catch {
            return null;
          }
        }),
      )
    ).filter((t): t is ThemeManifest => !!t);
    let general: AssetRef[] = [];
    try {
      const g = (await (await fetch(`themes/${idx.general}/theme.json`)).json()) as { stickers: AssetRef[] };
      general = g.stickers ?? [];
    } catch {
      /* optional */
    }
    return { themes: themes.length ? themes : [FALLBACK_THEME], general };
  } catch {
    return { themes: [FALLBACK_THEME], general: [] };
  }
}

const imageCache = new Map<string, Promise<HTMLImageElement>>();

export function loadImage(src: string): Promise<HTMLImageElement> {
  let p = imageCache.get(src);
  if (!p) {
    p = new Promise<HTMLImageElement>((resolve, reject) => {
      const img = new Image();
      img.decoding = 'async';
      img.onload = () => resolve(img);
      img.onerror = () => {
        imageCache.delete(src);
        reject(new Error('image ' + src));
      };
      img.src = src;
    });
    imageCache.set(src, p);
  }
  return p;
}

/** Returns an already-loaded image synchronously, or undefined (and starts loading). */
const ready = new Map<string, HTMLImageElement>();
export function getImage(src: string, onLoad?: () => void): HTMLImageElement | undefined {
  const r = ready.get(src);
  if (r) return r;
  loadImage(src)
    .then((img) => {
      ready.set(src, img);
      onLoad?.();
    })
    .catch(() => undefined);
  return undefined;
}

/** Preloads every asset a theme needs for decorating. Resolves even if some files fail. */
export async function preloadTheme(t: ThemeManifest): Promise<void> {
  const srcs = [
    ...t.frames.flatMap((f) => Object.values(f.layouts).filter((s): s is string => !!s)),
    ...t.backgrounds.map((b) => b.src),
    ...t.stickers.map((s) => s.src),
    ...t.accessories.map((s) => s.src),
  ];
  await Promise.all(
    srcs.map((s) =>
      loadImage(s)
        .then((img) => void ready.set(s, img))
        .catch(() => undefined),
    ),
  );
}

export function registerReadyImage(src: string, img: HTMLImageElement) {
  ready.set(src, img);
  imageCache.set(src, Promise.resolve(img));
}
