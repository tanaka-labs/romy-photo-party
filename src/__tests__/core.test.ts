import 'fake-indexeddb/auto';
import { describe, expect, it } from 'vitest';
import fs from 'node:fs';
import path from 'node:path';
import { GENERAL_PROMPTS, pickPrompts } from '../lib/prompts';
import { normalizeManifest, FALLBACK_THEME } from '../lib/themes';
import { frameLooksUsable } from '../lib/canvas';
import { LAYOUTS, LAYOUT_IDS, BASE } from '../lib/layouts';
import { saveSession, listSessions, getFinal, getOriginal, deleteSession } from '../lib/storage';
import { DEFAULT_CONFIG } from '../config';

describe('prompts', () => {
  it('always returns 4 unique prompts, mixing theme and general prompts', () => {
    const theme = ['Fais comme un chat !', 'Miaule comme un chaton !'];
    for (let i = 0; i < 500; i++) {
      const p = pickPrompts(theme, 4);
      expect(p).toHaveLength(4);
      expect(new Set(p.map((x) => x.toLowerCase())).size).toBe(4);
      expect(p.some((x) => theme.includes(x))).toBe(true);
    }
  });
  it('works with no theme prompts', () => {
    const p = pickPrompts([], 4);
    expect(new Set(p).size).toBe(4);
    p.forEach((x) => expect(GENERAL_PROMPTS).toContain(x));
  });
});

describe('theme manifests', () => {
  const dir = path.resolve(__dirname, '../../public/themes');
  const index = JSON.parse(fs.readFileSync(path.join(dir, 'index.json'), 'utf8'));
  it('has sixteen themes, each valid with frames for every layout and enough stickers', () => {
    expect(index.themes).toHaveLength(16);
    for (const id of index.themes) {
      const m = normalizeManifest(JSON.parse(fs.readFileSync(path.join(dir, id, 'theme.json'), 'utf8')))!;
      expect(m).not.toBeNull();
      expect(m.stickers.length).toBeGreaterThanOrEqual(10);
      expect(m.frames.length).toBe(3);
      expect(m.backgrounds.length).toBe(3);
      expect(m.prompts.length).toBeGreaterThanOrEqual(1);
      for (const f of m.frames) for (const l of LAYOUT_IDS) {
        const src = f.layouts[l]!;
        const svg = fs.readFileSync(path.join(dir, '..', src), 'utf8');
        expect(svg).toContain('mask="url(#holes)"');
        expect(svg).not.toMatch(/<script|href="http|xlink:href="http/i);
      }
      for (const s of [...m.stickers, ...m.accessories, ...m.backgrounds]) expect(fs.existsSync(path.join(dir, '..', s.src))).toBe(true);
    }
  });
  it('rejects invalid manifests and fills defaults', () => {
    expect(normalizeManifest(null)).toBeNull();
    expect(normalizeManifest({ name: 'x' })).toBeNull();
    const m = normalizeManifest({ id: 'x', name: 'X', stickers: 'nope' })!;
    expect(m.stickers).toEqual([]);
    expect(m.palette).toEqual(FALLBACK_THEME.palette);
  });
});

describe('layouts', () => {
  it('every layout has 4 slots inside the page', () => {
    for (const id of LAYOUT_IDS) {
      const L = LAYOUTS[id];
      expect(L.slots).toHaveLength(DEFAULT_CONFIG.photosPerSession);
      for (const s of L.slots) {
        expect(s.x - s.mat[3]).toBeGreaterThanOrEqual(0);
        expect(s.y - s.mat[0]).toBeGreaterThan(L.subtitleY);
        expect(s.x + s.w + s.mat[1]).toBeLessThanOrEqual(BASE.w);
        expect(s.y + s.h + s.mat[2]).toBeLessThan(L.dateY);
      }
    }
  });
  it('output keeps the 3:4 base ratio', () => {
    expect(DEFAULT_CONFIG.output.width / DEFAULT_CONFIG.output.height).toBeCloseTo(BASE.w / BASE.h);
  });
});

describe('black frame detection', () => {
  const px = (fn: (i: number) => number) => {
    const d = new Uint8ClampedArray(32 * 18 * 4);
    for (let i = 0; i < 32 * 18; i++) {
      const v = fn(i);
      d.set([v, v, v, 255], i * 4);
    }
    return d;
  };
  it('rejects black and accepts real content', () => {
    expect(frameLooksUsable(px(() => 0))).toBe(false);
    expect(frameLooksUsable(px(() => 3))).toBe(false);
    expect(frameLooksUsable(px((i) => (i * 7) % 255))).toBe(true);
    expect(frameLooksUsable(px(() => 120))).toBe(true); // flat but lit (e.g. a wall)
  });
});

describe('IndexedDB storage', () => {
  it('saves atomically, lists, reads and deletes', async () => {
    const b = (s: string) => new Blob([s], { type: 'image/jpeg' });
    await saveSession({ id: 'a', createdAt: 1, themeId: 't', layout: 'grid', photoCount: 2, thumb: b('t'), final: b('final'), originals: [b('o1'), b('o2')] });
    await saveSession({ id: 'b', createdAt: 2, themeId: 't', layout: 'grid', photoCount: 1, thumb: b('t'), final: b('final2'), originals: [b('o')] });
    const list = await listSessions();
    expect(list.map((s) => s.id)).toEqual(['b', 'a']);
    expect(await getFinal('a')).toBeTruthy();
    expect(await getOriginal('a', 1)).toBeTruthy();
    await deleteSession('a');
    expect((await listSessions()).map((s) => s.id)).toEqual(['b']);
    expect(await getFinal('a')).toBeUndefined();
    expect(await getOriginal('a', 0)).toBeUndefined();
  });
});
