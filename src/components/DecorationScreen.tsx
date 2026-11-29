import { useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import type { AppConfig } from '../config';
import { renderCollage, stickerBox, textBox, type EditState, type HeaderText, type Item, type Photo, type Stroke } from '../lib/canvas';
import { LAYOUTS, LAYOUT_IDS, BASE, type LayoutId } from '../lib/layouts';
import { preloadTheme, type AssetRef, type ThemeManifest } from '../lib/themes';
import type { Capture } from '../hooks/useCamera';
import { sfx } from '../hooks/useAudio';
import { speak } from '../hooks/useSpeech';
import { Confirm } from './common';
import { Icon } from './Icons';

interface Props {
  config: AppConfig;
  theme: ThemeManifest;
  themes: ThemeManifest[];
  general: AssetRef[];
  imports: AssetRef[];
  /** frames imported by the parents (transparent PNG) */
  importFrames: AssetRef[];
  captures: Capture[];
  edit: EditState;
  header: HeaderText;
  onChange: (e: EditState) => void;
  onTheme: (id: string) => void;
  onRetake: () => void;
  onFinish: () => void;
}

type Tab = 'stickers' | 'draw' | 'text' | 'frame';
const COLORS = [
  { c: '#ff5fa2', n: 'Rose' },
  { c: '#9b5de5', n: 'Violet' },
  { c: '#3a86ff', n: 'Bleu' },
  { c: '#2ec4b6', n: 'Vert' },
  { c: '#ffd60a', n: 'Jaune' },
  { c: '#ef233c', n: 'Rouge' },
  { c: '#ffffff', n: 'Blanc' },
  { c: 'rainbow', n: 'Arc-en-ciel' },
];
const WIDTHS = [0.008, 0.016, 0.028];
const PRESET_TEXTS = ['BFF', 'Trop cool !', "On s'amuse !", 'Les super copains !'];
const ASPECT = BASE.h / BASE.w;

const uid = () => Math.random().toString(36).slice(2, 10);
const clone = (e: EditState): EditState => ({ ...e, items: e.items.map((i) => ({ ...i })), strokes: e.strokes.map((s) => ({ ...s, points: [...s.points] })) });

export function DecorationScreen(p: Props) {
  const { theme, captures, header } = p;
  const [tab, setTab] = useState<Tab>('stickers');
  const [color, setColor] = useState(COLORS[0].c);
  const [width, setWidth] = useState(WIDTHS[1]);
  const [eraser, setEraser] = useState(false);
  const [selected, setSelected] = useState<string | null>(null);
  const [confirm, setConfirm] = useState<null | 'retake' | 'clear'>(null);
  const [name, setName] = useState('');
  const [, setTick] = useState(0);

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const wrapRef = useRef<HTMLDivElement>(null);
  const editRef = useRef<EditState>(clone(p.edit));
  const history = useRef<EditState[]>([]);
  const frame = useRef(0);
  const selectedRef = useRef<string | null>(null);
  selectedRef.current = selected;

  // Keep the local working copy in sync when the parent changes edit (e.g. theme switch).
  useEffect(() => {
    editRef.current = clone(p.edit);
    draw();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [p.edit]);

  const photos: Photo[] = captures.map((c) => ({ bitmap: c.bitmap, width: c.width, height: c.height }));

  const draw = useCallback(() => {
    cancelAnimationFrame(frame.current);
    frame.current = requestAnimationFrame(() => {
      const c = canvasRef.current;
      if (!c) return;
      const ctx = c.getContext('2d');
      if (!ctx) return;
      renderCollage(ctx, c.width, c.height, { theme, edit: editRef.current, photos, header, selectedId: selectedRef.current, onAssetLoad: draw });
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [theme, captures, header]);

  // Fit the canvas to the available space (handles rotation / resize).
  useLayoutEffect(() => {
    const wrap = wrapRef.current;
    const c = canvasRef.current;
    if (!wrap || !c) return;
    const fit = () => {
      const r = wrap.getBoundingClientRect();
      let h = r.height;
      let w = h / ASPECT;
      if (w > r.width) {
        w = r.width;
        h = w * ASPECT;
      }
      c.style.width = `${Math.floor(w)}px`;
      c.style.height = `${Math.floor(h)}px`;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      c.width = Math.round(w * dpr);
      c.height = Math.round(h * dpr);
      draw();
    };
    fit();
    const ro = new ResizeObserver(fit);
    ro.observe(wrap);
    return () => ro.disconnect();
  }, [draw]);

  useEffect(() => {
    draw();
  }, [draw, selected]);

  useEffect(() => {
    void preloadTheme(theme).then(draw);
  }, [theme, draw]);

  useEffect(() => {
    void speak('Décore tes photos avec des autocollants et des dessins !');
  }, []);

  const pushHistory = () => {
    history.current.push(clone(editRef.current));
    if (history.current.length > 60) history.current.shift();
  };
  const commit = () => {
    p.onChange(clone(editRef.current));
    setTick((t) => t + 1);
  };
  const mutate = (fn: (e: EditState) => void) => {
    pushHistory();
    fn(editRef.current);
    commit();
    draw();
  };
  const undo = () => {
    const prev = history.current.pop();
    if (!prev) return;
    sfx.tap();
    editRef.current = prev;
    if (selected && !prev.items.some((i) => i.id === selected)) setSelected(null);
    commit();
    draw();
  };

  // ---------- adding things ----------
  const addSticker = (src: string, accessory = false) => {
    sfx.tap();
    const id = uid();
    const jitter = () => (Math.random() - 0.5) * 0.25;
    mutate((e) =>
      e.items.push({ id, kind: 'sticker', src, x: 0.5 + jitter(), y: 0.5 + jitter() * 0.8, size: accessory ? 0.26 : 0.2, rot: Math.round((Math.random() - 0.5) * 20) }),
    );
    setSelected(id);
  };
  const addText = (text: string) => {
    if (!text.trim()) return;
    sfx.tap();
    const id = uid();
    const c = color === 'rainbow' || color === '#ffffff' ? theme.palette.primary : color;
    mutate((e) => e.items.push({ id, kind: 'text', text: text.trim().slice(0, 24), color: c, x: 0.5, y: 0.5 + (Math.random() - 0.5) * 0.3, size: 0.07, rot: Math.round((Math.random() - 0.5) * 12) }));
    setSelected(id);
  };

  // ---------- selection controls ----------
  const sel = editRef.current.items.find((i) => i.id === selected);
  const changeSel = (fn: (i: Item) => void) => {
    if (!selected) return;
    sfx.tap();
    mutate((e) => {
      const it = e.items.find((i) => i.id === selected);
      if (it) fn(it);
    });
  };
  const deleteSel = () => {
    if (!selected) return;
    sfx.tap();
    mutate((e) => (e.items = e.items.filter((i) => i.id !== selected)));
    setSelected(null);
  };
  const bringFront = (id: string) => {
    const e = editRef.current;
    const idx = e.items.findIndex((i) => i.id === id);
    if (idx >= 0 && idx < e.items.length - 1) e.items.push(...e.items.splice(idx, 1));
  };

  // ---------- pointer handling ----------
  const pointers = useRef(new Map<number, { x: number; y: number }>());
  const gesture = useRef<null | {
    kind: 'drag' | 'pinch' | 'draw';
    id?: string;
    start?: { x: number; y: number; ix: number; iy: number };
    pinch?: { dist: number; angle: number; size: number; rot: number };
    stroke?: Stroke;
    moved?: boolean;
  }>(null);

  const toNorm = (e: { clientX: number; clientY: number }) => {
    const r = canvasRef.current!.getBoundingClientRect();
    return { x: (e.clientX - r.left) / r.width, y: (e.clientY - r.top) / r.height };
  };

  const hitTest = (nx: number, ny: number): Item | undefined => {
    const c = canvasRef.current!;
    const ctx = c.getContext('2d')!;
    const W = c.width, H = c.height;
    const px = nx * W, py = ny * H;
    const items = editRef.current.items;
    const order = [...items.filter((i) => i.kind === 'text'), ...items.filter((i) => i.kind === 'sticker')].reverse();
    // texts are drawn above stickers: test them first (topmost first)
    const texts = order.filter((i) => i.kind === 'text');
    const stickers = order.filter((i) => i.kind === 'sticker');
    for (const it of [...texts, ...stickers]) {
      const b = it.kind === 'text' ? textBox(ctx, it, W, H) : stickerBox(it, W, H);
      const a = (-it.rot * Math.PI) / 180;
      const dx = px - b.cx, dy = py - b.cy;
      const lx = dx * Math.cos(a) - dy * Math.sin(a);
      const ly = dx * Math.sin(a) + dy * Math.cos(a);
      const pad = Math.max(12, W * 0.015);
      if (Math.abs(lx) <= b.w / 2 + pad && Math.abs(ly) <= b.h / 2 + pad) return it;
    }
    return undefined;
  };

  const onDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    canvasRef.current!.setPointerCapture(e.pointerId);
    const n = toNorm(e);
    pointers.current.set(e.pointerId, n);
    if (tab === 'draw') {
      if (pointers.current.size > 1) return;
      pushHistory();
      const stroke: Stroke = { color: eraser ? '#000' : color, width: eraser ? width * 2.2 : width, eraser, points: [n.x, n.y] };
      editRef.current.strokes.push(stroke);
      gesture.current = { kind: 'draw', stroke };
      draw();
      return;
    }
    if (pointers.current.size === 2 && gesture.current?.id) {
      const [a, b] = [...pointers.current.values()];
      const it = editRef.current.items.find((i) => i.id === gesture.current!.id);
      if (it) gesture.current = { kind: 'pinch', id: it.id, pinch: { dist: Math.hypot(a.x - b.x, (a.y - b.y) * ASPECT), angle: Math.atan2((b.y - a.y) * ASPECT, b.x - a.x), size: it.size, rot: it.rot }, moved: true };
      return;
    }
    const hit = hitTest(n.x, n.y);
    if (hit) {
      pushHistory();
      bringFront(hit.id);
      setSelected(hit.id);
      gesture.current = { kind: 'drag', id: hit.id, start: { x: n.x, y: n.y, ix: hit.x, iy: hit.y } };
    } else {
      setSelected(null);
      gesture.current = null;
    }
  };

  const onMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!pointers.current.has(e.pointerId)) return;
    const g = gesture.current;
    const events = typeof e.nativeEvent.getCoalescedEvents === 'function' ? e.nativeEvent.getCoalescedEvents() : [];
    const list = events.length ? events : [e.nativeEvent];
    const n = toNorm(list[list.length - 1]);
    pointers.current.set(e.pointerId, n);
    if (!g) return;
    if (g.kind === 'draw' && g.stroke) {
      for (const ev of list) {
        const q = toNorm(ev);
        const pts = g.stroke.points;
        const lx = pts[pts.length - 2], ly = pts[pts.length - 1];
        if (Math.hypot(q.x - lx, (q.y - ly) * ASPECT) > 0.002) pts.push(q.x, q.y);
      }
      draw();
      return;
    }
    const it = editRef.current.items.find((i) => i.id === g.id);
    if (!it) return;
    if (g.kind === 'drag' && g.start) {
      it.x = Math.min(1, Math.max(0, g.start.ix + n.x - g.start.x));
      it.y = Math.min(1, Math.max(0, g.start.iy + n.y - g.start.y));
      g.moved = true;
    } else if (g.kind === 'pinch' && g.pinch && pointers.current.size >= 2) {
      const [a, b] = [...pointers.current.values()];
      const dist = Math.hypot(a.x - b.x, (a.y - b.y) * ASPECT);
      const angle = Math.atan2((b.y - a.y) * ASPECT, b.x - a.x);
      it.size = clampSize(it, g.pinch.size * (dist / g.pinch.dist));
      it.rot = g.pinch.rot + ((angle - g.pinch.angle) * 180) / Math.PI;
    }
    draw();
  };

  const onUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    pointers.current.delete(e.pointerId);
    const g = gesture.current;
    if (!g) return;
    if (g.kind === 'pinch') {
      if (pointers.current.size === 0) {
        gesture.current = null;
        commit();
      }
      return;
    }
    if (g.kind === 'drag' && !g.moved) history.current.pop(); // a tap is not an edit
    gesture.current = null;
    commit();
    draw();
  };

  const e = editRef.current;
  const hasEdits = e.items.length > 0 || e.strokes.length > 0;

  return (
    <main className="screen decorate-screen">
      <section className="deco-canvas-wrap" ref={wrapRef}>
        <canvas
          ref={canvasRef}
          className={`deco-canvas ${tab === 'draw' ? 'drawing' : ''}`}
          onPointerDown={onDown}
          onPointerMove={onMove}
          onPointerUp={onUp}
          onPointerCancel={onUp}
          aria-label="Ton montage photo"
        />
      </section>

      <aside className="deco-panel">
        <div className="deco-actions">
          <button className="btn round" onClick={undo} disabled={!history.current.length} aria-label="Annuler"><Icon name="undo" /></button>
          <button className="btn" onClick={() => (hasEdits ? setConfirm('retake') : p.onRetake())}><Icon name="camera" /> Reprendre les photos</button>
          <button className="btn primary big" onClick={() => { setSelected(null); p.onFinish(); }}><Icon name="check" /> Terminer</button>
        </div>

        <nav className="tabs" role="tablist">
          {([
            ['stickers', 'sticker', 'Autocollants'],
            ['draw', 'brush', 'Dessin'],
            ['text', 'text', 'Textes'],
            ['frame', 'frame', 'Cadre'],
          ] as const).map(([id, icon, label]) => (
            <button key={id} role="tab" aria-selected={tab === id} className={`tab ${tab === id ? 'on' : ''}`} onClick={() => { setTab(id); if (id === 'draw') setSelected(null); }}>
              <Icon name={icon} size={30} />
              <span>{label}</span>
            </button>
          ))}
        </nav>

        {sel && tab !== 'draw' && (
          <div className="sel-tools" aria-label="Autocollant choisi">
            <button className="btn round" aria-label="Plus petit" onClick={() => changeSel((i) => (i.size = clampSize(i, i.size / 1.18)))}><Icon name="minus" /></button>
            <button className="btn round" aria-label="Plus grand" onClick={() => changeSel((i) => (i.size = clampSize(i, i.size * 1.18)))}><Icon name="plus" /></button>
            <button className="btn round" aria-label="Tourner à gauche" onClick={() => changeSel((i) => (i.rot -= 15))}><Icon name="rotL" /></button>
            <button className="btn round" aria-label="Tourner à droite" onClick={() => changeSel((i) => (i.rot += 15))}><Icon name="rotR" /></button>
            <button className="btn round danger" aria-label="Supprimer" onClick={deleteSel}><Icon name="trash" /></button>
          </div>
        )}

        <div className="tab-body">
          {tab === 'stickers' && (
            <>
              <StickerGrid title={theme.name} items={theme.stickers} onPick={(s) => addSticker(s)} />
              {theme.accessories.length > 0 && <StickerGrid title="Accessoires" items={theme.accessories} onPick={(s) => addSticker(s, true)} />}
              {p.general.length > 0 && <StickerGrid title="Pour tout le monde" items={p.general} onPick={(s) => addSticker(s)} />}
              {p.imports.length > 0 && <StickerGrid title="Mes images" items={p.imports} onPick={(s) => addSticker(s, true)} />}
            </>
          )}
          {tab === 'draw' && (
            <div className="draw-tools">
              <div className="swatches">
                {COLORS.map((c) => (
                  <button
                    key={c.c}
                    aria-label={c.n}
                    className={`swatch ${!eraser && color === c.c ? 'on' : ''} ${c.c === 'rainbow' ? 'rainbow' : ''}`}
                    style={c.c === 'rainbow' ? undefined : { background: c.c }}
                    onClick={() => { setColor(c.c); setEraser(false); sfx.tap(); }}
                  />
                ))}
              </div>
              <div className="row">
                {WIDTHS.map((w, i) => (
                  <button key={w} className={`btn round ${width === w ? 'on' : ''}`} aria-label={['Fin', 'Moyen', 'Gros'][i]} onClick={() => setWidth(w)}>
                    <span className="dotw" style={{ width: 8 + i * 9, height: 8 + i * 9 }} />
                  </button>
                ))}
                <button className={`btn ${eraser ? 'on' : ''}`} onClick={() => setEraser((v) => !v)}><Icon name="eraser" /> Gomme</button>
                <button className="btn danger" disabled={!e.strokes.length} onClick={() => setConfirm('clear')}><Icon name="trash" /> Tout effacer</button>
              </div>
              <p className="hint small">Dessine avec ton doigt sur la photo !</p>
            </div>
          )}
          {tab === 'text' && (
            <div className="text-tools">
              <div className="preset-texts">
                {PRESET_TEXTS.map((t) => (
                  <button key={t} className="btn text-chip" onClick={() => addText(t)}>{t}</button>
                ))}
              </div>
              <div className="swatches small">
                {COLORS.filter((c) => c.c !== 'rainbow' && c.c !== '#ffffff').map((c) => (
                  <button key={c.c} aria-label={c.n} className={`swatch ${color === c.c ? 'on' : ''}`} style={{ background: c.c }} onClick={() => setColor(c.c)} />
                ))}
              </div>
              <form className="row" onSubmit={(ev) => { ev.preventDefault(); addText(name); setName(''); (document.activeElement as HTMLElement)?.blur(); }}>
                <input className="name-input" value={name} maxLength={24} onChange={(ev) => setName(ev.target.value)} placeholder="Écris un prénom…" autoComplete="off" autoCorrect="off" enterKeyHint="done" />
                <button className="btn primary" type="submit" disabled={!name.trim()}><Icon name="plus" /> Ajouter</button>
              </form>
            </div>
          )}
          {tab === 'frame' && (
            <div className="frame-tools">
              <h3>Disposition</h3>
              <div className="choice-row">
                {LAYOUT_IDS.map((id) => (
                  <button key={id} className={`choice ${e.layout === id ? 'on' : ''}`} onClick={() => mutate((x) => (x.layout = id))}>
                    <LayoutIcon id={id} />
                    <span>{LAYOUTS[id].name}</span>
                  </button>
                ))}
              </div>
              {(theme.frames.length > 1 || p.importFrames.length > 0) && (
                <>
                  <h3>Cadre</h3>
                  <div className="choice-row">
                    {theme.frames.map((f) => (
                      <button key={f.id} className={`choice text ${!e.customFrame && e.frameId === f.id ? 'on' : ''}`} onClick={() => mutate((x) => { x.frameId = f.id; x.customFrame = undefined; })}>{f.name}</button>
                    ))}
                  </div>
                </>
              )}
              {p.importFrames.length > 0 && (
                <>
                  <h3>Mes cadres</h3>
                  <div className="choice-row">
                    {p.importFrames.map((f) => (
                      <button key={f.id} className={`choice bg ${e.customFrame === f.src ? 'on' : ''}`} onClick={() => mutate((x) => (x.customFrame = f.src))} aria-label="Cadre importé">
                        <img src={f.src} alt="" />
                      </button>
                    ))}
                  </div>
                </>
              )}
              {theme.backgrounds.length > 1 && (
                <>
                  <h3>Fond</h3>
                  <div className="choice-row">
                    {theme.backgrounds.map((b) => (
                      <button key={b.id} className={`choice bg ${e.backgroundId === b.id ? 'on' : ''}`} onClick={() => mutate((x) => (x.backgroundId = b.id))}>
                        <img src={b.src} alt="" /><span>{b.name}</span>
                      </button>
                    ))}
                  </div>
                </>
              )}
              <h3>Thème</h3>
              <div className="theme-strip">
                {p.themes.map((t) => (
                  <button key={t.id} className={`mini-theme ${t.id === theme.id ? 'on' : ''}`} onClick={() => { sfx.tap(); p.onTheme(t.id); }}>
                    {t.preview && <img src={t.preview} alt="" />}
                    <span>{t.name}</span>
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </aside>

      {confirm === 'retake' && (
        <Confirm
          title="Reprendre les photos ?"
          text="Tes décorations seront effacées."
          yes="Oui, reprendre"
          no="Non, garder"
          onNo={() => setConfirm(null)}
          onYes={() => { setConfirm(null); p.onRetake(); }}
        />
      )}
      {confirm === 'clear' && (
        <Confirm
          title="Effacer tous les dessins ?"
          yes="Oui, effacer"
          no="Non"
          onNo={() => setConfirm(null)}
          onYes={() => { setConfirm(null); mutate((x) => (x.strokes = [])); }}
        />
      )}
    </main>
  );
}

function clampSize(it: Item, s: number) {
  return it.kind === 'text' ? Math.min(0.25, Math.max(0.025, s)) : Math.min(0.9, Math.max(0.05, s));
}

function StickerGrid({ title, items, onPick }: { title: string; items: AssetRef[]; onPick: (src: string) => void }) {
  return (
    <section className="sticker-section">
      <h3>{title}</h3>
      <div className="sticker-grid">
        {items.map((s) => (
          <button key={s.id} className="sticker-btn" onClick={() => onPick(s.src)} aria-label="Ajouter l'autocollant">
            <img src={s.src} alt="" draggable={false} loading="lazy" />
          </button>
        ))}
      </div>
    </section>
  );
}

function LayoutIcon({ id }: { id: LayoutId }) {
  const L = LAYOUTS[id];
  return (
    <svg viewBox={`0 0 ${BASE.w} ${BASE.h}`} width="46" height="62" aria-hidden="true">
      <rect width={BASE.w} height={BASE.h} rx="120" fill="#fff" stroke="#c9a8ff" strokeWidth="60" />
      <rect x="400" y="130" width="1000" height="140" rx="70" fill="#ffc2e0" />
      {L.slots.map((s, i) => (
        <rect key={i} x={s.x} y={s.y} width={s.w} height={s.h} rx="40" fill={['#ff8fc7', '#a78bfa', '#7dd3fc', '#86efac'][i]} transform={`rotate(${s.rot} ${s.x + s.w / 2} ${s.y + s.h / 2})`} />
      ))}
    </svg>
  );
}
