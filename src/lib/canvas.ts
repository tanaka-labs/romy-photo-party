import { BASE, LAYOUTS, type LayoutId, type Slot } from './layouts';
import { getImage, type ThemeManifest } from './themes';

export type BrushColor = string; // css color or 'rainbow'

export interface Item {
  id: string;
  kind: 'sticker' | 'text';
  src?: string;
  text?: string;
  color?: string;
  /** Center, normalized to collage width / height. */
  x: number;
  y: number;
  /** Width (sticker) or font size (text), normalized to collage width. */
  size: number;
  rot: number;
}

export interface Stroke {
  color: BrushColor;
  width: number; // normalized to collage width
  eraser: boolean;
  points: number[]; // flat x,y pairs normalized to collage width/height
}

export interface EditState {
  layout: LayoutId;
  frameId: string;
  backgroundId: string;
  /** src of a frame imported by the parents; replaces the theme frame and header */
  customFrame?: string;
  items: Item[];
  strokes: Stroke[];
}

export interface Photo {
  bitmap: ImageBitmap | HTMLCanvasElement | HTMLImageElement;
  width: number;
  height: number;
}

export interface HeaderText { title: string; subtitle: string; date: string }

export const FONT_STACK = '"Chalkboard SE", "Arial Rounded MT Bold", "Avenir Next", "Comic Sans MS", system-ui, sans-serif';

export function emptyEdit(theme: ThemeManifest): EditState {
  return {
    layout: 'grid',
    frameId: theme.frames[0]?.id ?? '',
    backgroundId: theme.backgrounds[0]?.id ?? '',
    items: [],
    strokes: [],
  };
}

export function formatDate(d: Date, locale = 'fr-FR'): string {
  return d.toLocaleDateString(locale, { day: 'numeric', month: 'long', year: 'numeric' });
}

function roundRectPath(ctx: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

/** Draws `src` into the w×h box with cover cropping (never stretched). */
export function drawCover(ctx: CanvasRenderingContext2D, src: CanvasImageSource, sw: number, sh: number, x: number, y: number, w: number, h: number) {
  const scale = Math.max(w / sw, h / sh);
  const cw = w / scale;
  const ch = h / scale;
  ctx.drawImage(src, (sw - cw) / 2, (sh - ch) / 2, cw, ch, x, y, w, h);
}

function drawSlot(ctx: CanvasRenderingContext2D, s: Slot, photo: Photo | undefined, k: number, palette: ThemeManifest['palette']) {
  const [mt, mr, mb, ml] = s.mat;
  const ox = (s.x - ml) * k, oy = (s.y - mt) * k, ow = (s.w + ml + mr) * k, oh = (s.h + mt + mb) * k;
  ctx.save();
  ctx.translate(ox + ow / 2, oy + oh / 2);
  ctx.rotate((s.rot * Math.PI) / 180);
  ctx.translate(-ow / 2, -oh / 2);
  // mat with soft shadow
  ctx.shadowColor = 'rgba(60,30,90,.28)';
  ctx.shadowBlur = 30 * k;
  ctx.shadowOffsetY = 10 * k;
  roundRectPath(ctx, 0, 0, ow, oh, 28 * k);
  ctx.fillStyle = '#ffffff';
  ctx.fill();
  ctx.shadowColor = 'transparent';
  // photo, clipped
  const px = ml * k, py = mt * k, pw = s.w * k, ph = s.h * k;
  ctx.save();
  roundRectPath(ctx, px, py, pw, ph, 16 * k);
  ctx.clip();
  if (photo) drawCover(ctx, photo.bitmap, photo.width, photo.height, px, py, pw, ph);
  else {
    ctx.fillStyle = palette.bg2;
    ctx.fillRect(px, py, pw, ph);
  }
  ctx.restore();
  ctx.restore();
}

function drawText(ctx: CanvasRenderingContext2D, text: string, x: number, y: number, size: number, fill: string, stroke: string, rot = 0) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate((rot * Math.PI) / 180);
  ctx.font = `900 ${size}px ${FONT_STACK}`;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.lineWidth = size * 0.22;
  ctx.strokeStyle = stroke;
  ctx.strokeText(text, 0, 0);
  ctx.fillStyle = fill;
  ctx.fillText(text, 0, 0);
  ctx.restore();
}

function fitFont(ctx: CanvasRenderingContext2D, text: string, size: number, maxW: number) {
  ctx.font = `900 ${size}px ${FONT_STACK}`;
  const w = ctx.measureText(text).width;
  return w > maxW ? (size * maxW) / w : size;
}

let drawLayer: HTMLCanvasElement | null = null;

function renderStrokes(target: CanvasRenderingContext2D, strokes: Stroke[], W: number, H: number) {
  if (!strokes.length) return;
  if (!drawLayer) drawLayer = document.createElement('canvas');
  if (drawLayer.width !== W || drawLayer.height !== H) {
    drawLayer.width = W;
    drawLayer.height = H;
  }
  const d = drawLayer.getContext('2d')!;
  d.clearRect(0, 0, W, H);
  d.lineCap = 'round';
  d.lineJoin = 'round';
  for (const s of strokes) {
    const pts = s.points;
    if (pts.length < 2) continue;
    d.globalCompositeOperation = s.eraser ? 'destination-out' : 'source-over';
    d.lineWidth = s.width * W;
    if (pts.length === 2) {
      d.beginPath();
      d.fillStyle = s.color === 'rainbow' ? 'hsl(330 90% 65%)' : s.color;
      d.arc(pts[0] * W, pts[1] * H, (s.width * W) / 2, 0, Math.PI * 2);
      d.fill();
      continue;
    }
    if (s.color === 'rainbow' && !s.eraser) {
      for (let i = 2; i < pts.length; i += 2) {
        d.strokeStyle = `hsl(${(i * 7) % 360} 90% 62%)`;
        d.beginPath();
        d.moveTo(pts[i - 2] * W, pts[i - 1] * H);
        d.lineTo(pts[i] * W, pts[i + 1] * H);
        d.stroke();
      }
    } else {
      d.strokeStyle = s.eraser ? '#000' : s.color;
      d.beginPath();
      d.moveTo(pts[0] * W, pts[1] * H);
      for (let i = 2; i < pts.length; i += 2) d.lineTo(pts[i] * W, pts[i + 1] * H);
      d.stroke();
    }
  }
  d.globalCompositeOperation = 'source-over';
  target.drawImage(drawLayer, 0, 0);
}

export function stickerBox(item: Item, W: number, H: number) {
  const img = item.src ? getImage(item.src) : undefined;
  const aspect = img && img.naturalWidth ? img.naturalHeight / img.naturalWidth : 1;
  const w = item.size * W;
  return { cx: item.x * W, cy: item.y * H, w, h: w * aspect };
}

export function textBox(ctx: CanvasRenderingContext2D, item: Item, W: number, H: number) {
  const size = item.size * W;
  ctx.font = `900 ${size}px ${FONT_STACK}`;
  const w = ctx.measureText(item.text ?? '').width + size * 0.3;
  return { cx: item.x * W, cy: item.y * H, w, h: size * 1.25 };
}

export interface RenderInput {
  theme: ThemeManifest;
  edit: EditState;
  photos: (Photo | undefined)[];
  header: HeaderText;
  /** Called when a not-yet-loaded image finishes loading (preview only). */
  onAssetLoad?: () => void;
  /** Preview-only selection outline. */
  selectedId?: string | null;
}

/** Renders the whole collage. Layer order: background, photos, frame, stickers, drawings, text. */
export function renderCollage(ctx: CanvasRenderingContext2D, W: number, H: number, input: RenderInput) {
  const { theme, edit, photos, header, onAssetLoad } = input;
  const k = W / BASE.w;
  const layout = LAYOUTS[edit.layout] ?? LAYOUTS.grid;
  const pal = theme.palette;
  ctx.save();
  ctx.clearRect(0, 0, W, H);

  // 1. background
  const g = ctx.createLinearGradient(0, 0, W * 0.6, H);
  g.addColorStop(0, pal.bg1);
  g.addColorStop(0.55, pal.bg2);
  g.addColorStop(1, pal.bg3);
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, W, H);
  const bg = theme.backgrounds.find((b) => b.id === edit.backgroundId) ?? theme.backgrounds[0];
  const bgImg = bg ? getImage(bg.src, onAssetLoad) : undefined;
  if (bgImg) ctx.drawImage(bgImg, 0, 0, W, H);

  // 2. photos (each with its own mat so overlapping layouts stack correctly)
  layout.slots.forEach((s, i) => drawSlot(ctx, s, photos[i], k, pal));

  // 3. transparent frame overlay (an imported frame replaces the theme frame and its header)
  const custom = edit.customFrame ? getImage(edit.customFrame, onAssetLoad) : undefined;
  if (custom) drawCover(ctx, custom, custom.naturalWidth, custom.naturalHeight, 0, 0, W, H);
  else drawThemeFrame(ctx, W, H, k, theme, edit, layout, header, onAssetLoad);

  // 4. stickers & accessories
  for (const it of edit.items) {
    if (it.kind !== 'sticker' || !it.src) continue;
    const img = getImage(it.src, onAssetLoad);
    if (!img) continue;
    const b = stickerBox(it, W, H);
    ctx.save();
    ctx.translate(b.cx, b.cy);
    ctx.rotate((it.rot * Math.PI) / 180);
    ctx.drawImage(img, -b.w / 2, -b.h / 2, b.w, b.h);
    ctx.restore();
  }

  // 5. drawings
  renderStrokes(ctx, edit.strokes, W, H);

  // 6. text
  for (const it of edit.items) {
    if (it.kind !== 'text' || !it.text) continue;
    drawText(ctx, it.text, it.x * W, it.y * H, it.size * W, it.color ?? pal.primary, '#ffffff', it.rot);
  }

  // preview-only selection outline
  if (input.selectedId) {
    const it = edit.items.find((i) => i.id === input.selectedId);
    if (it) {
      const b = it.kind === 'text' ? textBox(ctx, it, W, H) : stickerBox(it, W, H);
      ctx.save();
      ctx.translate(b.cx, b.cy);
      ctx.rotate((it.rot * Math.PI) / 180);
      ctx.setLineDash([14 * k, 10 * k]);
      ctx.lineWidth = 6 * k;
      ctx.strokeStyle = '#ff3d9a';
      roundRectPath(ctx, -b.w / 2 - 10 * k, -b.h / 2 - 10 * k, b.w + 20 * k, b.h + 20 * k, 20 * k);
      ctx.stroke();
      ctx.restore();
    }
  }
  ctx.restore();
}

export function canvasToBlob(canvas: HTMLCanvasElement, type: string, quality?: number): Promise<Blob> {
  return new Promise((resolve, reject) =>
    canvas.toBlob((b) => (b ? resolve(b) : reject(new Error('toBlob failed'))), type, quality),
  );
}

/** Full-resolution JPEG export using the exact same renderer as the preview. */
export async function exportCollage(input: RenderInput, width: number, height: number, quality: number) {
  const c = document.createElement('canvas');
  c.width = width;
  c.height = height;
  const ctx = c.getContext('2d')!;
  renderCollage(ctx, width, height, { ...input, selectedId: null, onAssetLoad: undefined });
  const full = await canvasToBlob(c, 'image/jpeg', quality);
  const t = document.createElement('canvas');
  t.width = 300;
  t.height = Math.round((300 * height) / width);
  t.getContext('2d')!.drawImage(c, 0, 0, t.width, t.height);
  const thumb = await canvasToBlob(t, 'image/jpeg', 0.8);
  c.width = c.height = 0; // release memory early on iOS
  t.width = t.height = 0;
  return { full, thumb };
}

/** Rough "is this frame usable?" check: rejects black / blank frames. */
export function frameLooksUsable(data: Uint8ClampedArray): boolean {
  let max = 0, sum = 0, sumSq = 0;
  const n = data.length / 4;
  for (let i = 0; i < data.length; i += 4) {
    const l = 0.299 * data[i] + 0.587 * data[i + 1] + 0.114 * data[i + 2];
    if (l > max) max = l;
    sum += l;
    sumSq += l * l;
  }
  const mean = sum / n;
  const variance = sumSq / n - mean * mean;
  return max > 18 && (variance > 4 || mean > 40);
}

type Layout = (typeof LAYOUTS)[LayoutId];

/** Theme frame overlay plus the header texts that belong to it. */
function drawThemeFrame(ctx: CanvasRenderingContext2D, W: number, H: number, k: number, theme: ThemeManifest, edit: EditState, layout: Layout, header: HeaderText, onAssetLoad?: () => void) {
  const pal = theme.palette;
  const frame = theme.frames.find((f) => f.id === edit.frameId) ?? theme.frames[0];
  const frameSrc = frame?.layouts[edit.layout];
  const frameImg = frameSrc ? getImage(frameSrc, onAssetLoad) : undefined;
  if (frameImg) ctx.drawImage(frameImg, 0, 0, W, H);
  const titleSize = fitFont(ctx, header.title, 150 * k, 1120 * k);
  drawText(ctx, header.title, W / 2, layout.titleY * k, titleSize, pal.title, pal.titleStroke);
  drawText(ctx, header.subtitle, W / 2, layout.subtitleY * k, fitFont(ctx, header.subtitle, 78 * k, 1080 * k), pal.primary, '#ffffff');
  drawText(ctx, header.date, W / 2, layout.dateY * k, fitFont(ctx, header.date, 56 * k, 620 * k), pal.title === '#ffffff' ? pal.primary : pal.title, '#ffffff');
}
