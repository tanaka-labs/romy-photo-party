// Generates the bundled, original SVG theme packs into public/themes/.
// Run: node scripts/gen-themes.mjs  (also runs as part of `npm run build`)
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { motifs, starPath, heartPath } from './motifs.mjs';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const OUT = path.join(root, 'public', 'themes');
const layoutsDef = JSON.parse(fs.readFileSync(path.join(root, 'src', 'layouts.json'), 'utf8'));
const { w: W, h: H } = layoutsDef.base;

const THEMES = [
  {
    id: 'kpop-stars', name: 'Stars de la K-pop', inspired: 'KPop Demon Hunters',
    palette: { bg1: '#2a1259', bg2: '#7b2ff7', bg3: '#ff4fd8', primary: '#c86bff', secondary: '#ff4fd8', accent: '#ffe066', light: '#9ef0ff', title: '#ffffff', titleStroke: '#5b1aa8' },
    stickers: ['mic', 'neonStar', 'lightning', 'note', 'heart', 'sparkle', 'star', 'starGlasses', 'zap', 'crown', 'heartGlasses', 'gem'],
    accessories: ['starGlasses', 'crown', 'heartGlasses', 'catEars'],
    pattern: ['neonStar', 'lightning', 'note', 'sparkle'],
    prompts: ['Chante comme une star !', 'Prends une pose de K-pop !', 'Fais un cœur avec tes doigts !', 'Montre tes super-pouvoirs !'],
  },
  {
    id: 'ice-kingdom', name: 'Royaume de glace', inspired: 'Frozen',
    palette: { bg1: '#e8f7ff', bg2: '#a9dcff', bg3: '#c9b8ff', primary: '#5aa9ff', secondary: '#8a7dff', accent: '#ffffff', light: '#f2fbff', title: '#2f6fd6', titleStroke: '#ffffff' },
    stickers: ['snowflake', 'crystal', 'castle', 'snowman', 'wand', 'sparkle', 'tiara', 'star', 'cloud', 'heart', 'gem', 'moon'],
    accessories: ['tiara', 'crown', 'starGlasses'],
    pattern: ['snowflake', 'sparkle', 'crystal'],
    prompts: ['Lance un sort de glace !', 'Danse comme une reine !', 'Fais un bonhomme de neige !'],
  },
  {
    id: 'princesses', name: 'Princesses', inspired: 'Disney Princess',
    palette: { bg1: '#ffe3f1', bg2: '#ffc2e0', bg3: '#ffe9b3', primary: '#ff6fb5', secondary: '#f6b93b', accent: '#ffd84d', light: '#fff4fa', title: '#d63c8f', titleStroke: '#ffffff' },
    stickers: ['crown', 'tiara', 'castle', 'gem', 'rose', 'wand', 'flower', 'heart', 'butterfly', 'sparkle', 'bow', 'star'],
    accessories: ['tiara', 'crown', 'bow', 'heartGlasses'],
    pattern: ['crown', 'heartPlain', 'sparkle', 'gem'],
    prompts: ['Fais une révérence !', 'Montre ta couronne !', 'Envoie un bisou magique !'],
  },
  {
    id: 'aloha', name: 'Aloha les vagues', inspired: 'Stitch',
    palette: { bg1: '#b8f1ff', bg2: '#4fc3f7', bg3: '#7ee8c2', primary: '#3a8dff', secondary: '#ff7aa8', accent: '#ffd23f', light: '#e9fbff', title: '#1e5fbf', titleStroke: '#ffffff' },
    stickers: ['alien', 'hibiscus', 'wave', 'palm', 'pineapple', 'surfboard', 'sunglasses', 'flower', 'heart', 'star', 'bubble', 'lollipop'],
    accessories: ['sunglasses', 'hibiscus', 'heartGlasses'],
    pattern: ['hibiscus', 'wave', 'palm'],
    prompts: ['Fais une pose de surfeur !', 'Fais une grimace rigolote !'],
  },
  {
    id: 'super-heros', name: 'Super-héros', inspired: 'Super-héros',
    palette: { bg1: '#fff36b', bg2: '#ff5a5a', bg3: '#4d7cff', primary: '#e8343a', secondary: '#2f62e8', accent: '#ffd400', light: '#ffffff', title: '#ffffff', titleStroke: '#1d2a6b' },
    stickers: ['pow', 'boum', 'zap', 'mask', 'shield', 'lightning', 'web', 'muscle', 'rocket', 'star', 'bubbleWow', 'sunglasses'],
    accessories: ['mask', 'sunglasses', 'starGlasses'],
    pattern: ['lightning', 'star', 'pow'],
    prompts: ['Prends une pose de super-héros !', 'Montre tes muscles !', 'Fais semblant de voler !'],
  },
  {
    id: 'maison-chats', name: 'La maison des chats', inspired: 'Gabby et la maison magique',
    palette: { bg1: '#ffe0f0', bg2: '#e2c7ff', bg3: '#c7f0ff', primary: '#ff8ac2', secondary: '#9b7bff', accent: '#ffd166', light: '#fff6fb', title: '#9b4dca', titleStroke: '#ffffff' },
    stickers: ['cat', 'catEars', 'paw', 'cupcake', 'dollhouse', 'rainbow', 'yarn', 'heart', 'star', 'bow', 'butterfly', 'lollipop'],
    accessories: ['catEars', 'bow', 'heartGlasses'],
    pattern: ['paw', 'heartPlain', 'cupcake'],
    prompts: ['Fais comme un chat !', 'Miaule comme un chaton !'],
  },
  {
    id: 'licorne', name: 'Licorne', inspired: 'Licorne',
    palette: { bg1: '#fde2ff', bg2: '#c9e4ff', bg3: '#fff3c4', primary: '#ff9de2', secondary: '#9bb8ff', accent: '#ffd36e', light: '#ffffff', title: '#b05fd6', titleStroke: '#ffffff' },
    stickers: ['unicorn', 'rainbow', 'cloud', 'star', 'moon', 'sparkle', 'heart', 'wand', 'butterfly', 'gem'],
    accessories: ['tiara', 'starGlasses', 'bow'],
    pattern: ['cloud', 'star', 'sparkle'],
    prompts: ['Fais un vœu magique !', 'Galope comme une licorne !'],
  },
  {
    id: 'dinosaures', name: 'Dinosaures', inspired: 'Dinosaures',
    palette: { bg1: '#e4ffd6', bg2: '#9fe69a', bg3: '#ffe59a', primary: '#46b85a', secondary: '#ff9f43', accent: '#ffd23f', light: '#f4ffe9', title: '#2e7d32', titleStroke: '#ffffff' },
    stickers: ['dino', 'footprint', 'volcano', 'egg', 'leaf', 'bone', 'palm', 'star', 'rocket', 'sunglasses'],
    accessories: ['sunglasses', 'partyHat', 'moustache'],
    pattern: ['footprint', 'leaf', 'bone'],
    prompts: ['Fais comme un dinosaure !', 'Rugis très fort !'],
  },
  {
    id: 'kawaii', name: 'Kawaii Japon', inspired: 'Kawaii Japan',
    palette: { bg1: '#fff0f5', bg2: '#ffd1e3', bg3: '#d9f7e8', primary: '#ff8fb1', secondary: '#7fd8be', accent: '#ffd166', light: '#ffffff', title: '#e0558a', titleStroke: '#ffffff' },
    stickers: ['sakura', 'onigiri', 'bunny', 'daruma', 'bubbleTea', 'heart', 'cloud', 'star', 'bow', 'sparkle'],
    accessories: ['bow', 'catEars', 'heartGlasses'],
    pattern: ['sakura', 'heartPlain', 'sparkle'],
    prompts: ['Fais un cœur !', 'Fais un signe de paix !'],
  },
  {
    id: 'anniversaire', name: 'Anniversaire', inspired: 'Anniversaire',
    palette: { bg1: '#fff5d6', bg2: '#ffd0e6', bg3: '#d4ecff', primary: '#ff6b9d', secondary: '#5ec8ff', accent: '#ffd23f', light: '#ffffff', title: '#e8457f', titleStroke: '#ffffff' },
    stickers: ['balloon', 'balloons', 'cake', 'candle6', 'gift', 'partyHat', 'confetti', 'star', 'heart', 'lollipop', 'bubble'],
    accessories: ['partyHat', 'sunglasses', 'moustache', 'crown'],
    pattern: ['balloon', 'confetti', 'star'],
    prompts: ['Fais ton plus beau sourire !', 'Souffle les bougies !'],
  },
  {
    id: 'heros-toile', name: 'Héros de la toile', inspired: 'Héros araignée (style original)',
    palette: { bg1: '#dff1ff', bg2: '#4d8cff', bg3: '#ff5a5a', primary: '#e8343a', secondary: '#2f62e8', accent: '#ffd400', light: '#ffffff', title: '#ffffff', titleStroke: '#1d2a6b' },
    stickers: ['spider', 'web', 'city', 'mask', 'pow', 'zap', 'boum', 'lightning', 'shield', 'muscle', 'bubbleWow', 'star'],
    accessories: ['mask', 'sunglasses', 'starGlasses'],
    pattern: ['web', 'spider', 'star'],
    prompts: ['Lance ta toile !', 'Grimpe comme une araignée !', 'Prends une pose de héros !', 'Saute au-dessus des immeubles !'],
  },
  {
    id: 'ninja', name: 'Ninjas', inspired: 'Ninja',
    palette: { bg1: '#e6f7e1', bg2: '#5cc97b', bg3: '#2b2b3a', primary: '#e8343a', secondary: '#2b2b3a', accent: '#ffd23f', light: '#ffffff', title: '#ffffff', titleStroke: '#1f3b2a' },
    stickers: ['ninja', 'shuriken', 'bamboo', 'moon', 'lightning', 'pow', 'star', 'sakura', 'sparkle', 'muscle'],
    accessories: ['mask', 'sunglasses'],
    pattern: ['shuriken', 'bamboo', 'star'],
    prompts: ['Fais une pose de ninja !', 'Chut… sois un ninja silencieux !', 'Fais un coup de karaté !'],
  },
  {
    id: 'espace', name: 'Espace et robots', inspired: 'Espace',
    palette: { bg1: '#1b1f4b', bg2: '#3b3f9e', bg3: '#7b2ff7', primary: '#ff6b3d', secondary: '#4fc3f7', accent: '#ffd23f', light: '#e9fbff', title: '#ffffff', titleStroke: '#1b1f4b' },
    stickers: ['rocket', 'robot', 'planet', 'ufo', 'astronaut', 'alien', 'moon', 'star', 'neonStar', 'sparkle', 'lightning'],
    accessories: ['starGlasses', 'sunglasses'],
    pattern: ['star', 'planet', 'sparkle'],
    prompts: ['Fais le robot !', 'Trois, deux, un… décollage !', 'Flotte comme un astronaute !'],
  },
  {
    id: 'pirates', name: 'Pirates', inspired: 'Pirates',
    palette: { bg1: '#fff3d0', bg2: '#7fd3ff', bg3: '#2a7fd6', primary: '#e8343a', secondary: '#2a7fd6', accent: '#ffd23f', light: '#ffffff', title: '#ffffff', titleStroke: '#5b3a29' },
    stickers: ['pirateHat', 'eyePatch', 'treasure', 'treasureMap', 'anchor', 'wave', 'palm', 'moustache', 'star', 'bubbleWow'],
    accessories: ['pirateHat', 'eyePatch', 'moustache'],
    pattern: ['anchor', 'wave', 'star'],
    prompts: ['Crie « À l’abordage ! »', 'Cherche le trésor !', 'Fais une tête de pirate !'],
  },
  {
    id: 'course', name: 'Course de voitures', inspired: 'Course auto',
    palette: { bg1: '#f2f2f2', bg2: '#ffd23f', bg3: '#ff5a5a', primary: '#e8343a', secondary: '#2f62e8', accent: '#ffd23f', light: '#ffffff', title: '#ffffff', titleStroke: '#2b2b3a' },
    stickers: ['raceCar', 'checkeredFlag', 'trophy', 'medal', 'lightning', 'zap', 'star', 'rocket', 'sunglasses', 'confetti', 'bubbleWow'],
    accessories: ['sunglasses', 'starGlasses'],
    pattern: ['checkeredFlag', 'lightning', 'star'],
    prompts: ['Fais vroum vroum !', 'Tiens ton volant !', 'Lève ta coupe de champion !'],
  },
  {
    id: 'football', name: 'Football', inspired: 'Football',
    palette: { bg1: '#e4ffd6', bg2: '#46b85a', bg3: '#2f62e8', primary: '#2f62e8', secondary: '#ffffff', accent: '#ffd23f', light: '#ffffff', title: '#ffffff', titleStroke: '#1f5a2a' },
    stickers: ['soccerBall', 'goal', 'jersey', 'trophy', 'medal', 'star', 'muscle', 'sparkle', 'confetti', 'bubbleWow', 'lightning'],
    accessories: ['sunglasses', 'partyHat'],
    pattern: ['soccerBall', 'star', 'sparkle'],
    prompts: ['Fais ta célébration de but !', 'Crie « But ! »', 'Montre tes muscles de champion !'],
  },
];

const GENERAL = {
  id: '_general', name: 'Pour tout le monde',
  palette: { primary: '#ff6fb5', secondary: '#8a7dff', accent: '#ffd23f', light: '#ffffff' },
  stickers: ['crown', 'sunglasses', 'catEars', 'partyHat', 'heart', 'butterfly', 'rocket', 'balloon', 'flower', 'star', 'bubble', 'bubbleWow', 'rainbow', 'moustache'],
};

// ---------- helpers ----------
let seed = 1;
const rand = () => ((seed = (seed * 16807) % 2147483647) - 1) / 2147483646;
const svgDoc = (w, h, body, defs = '') =>
  `<svg xmlns="http://www.w3.org/2000/svg" width="${w}" height="${h}" viewBox="0 0 ${w} ${h}">${defs ? `<defs>${defs}</defs>` : ''}${body}</svg>\n`;
const place = (name, pal, x, y, size, rot = 0) =>
  `<g transform="translate(${x.toFixed(0)} ${y.toFixed(0)}) rotate(${rot.toFixed(0)}) scale(${(size / 200).toFixed(3)}) translate(-100 -100)">${motifs[name](pal)}</g>`;
const write = (rel, content) => {
  const p = path.join(OUT, rel);
  fs.mkdirSync(path.dirname(p), { recursive: true });
  fs.writeFileSync(p, content);
};

/** Slot expanded by its mat, as a rotated rect. */
const outerRect = (s) => ({ x: s.x - s.mat[3], y: s.y - s.mat[0], w: s.w + s.mat[1] + s.mat[3], h: s.h + s.mat[0] + s.mat[2], rot: s.rot });
const rectSvg = (r, fill, extra = '') => {
  const cx = r.x + r.w / 2, cy = r.y + r.h / 2;
  return `<rect x="${r.x}" y="${r.y}" width="${r.w}" height="${r.h}" rx="28" fill="${fill}" transform="rotate(${r.rot} ${cx} ${cy})" ${extra}/>`;
};
const overlapsSlot = (x, y, rad, slots) =>
  slots.some((s) => {
    const o = outerRect(s);
    const pad = rad + 30 + Math.abs(o.rot) * 6;
    return x > o.x - pad && x < o.x + o.w + pad && y > o.y - pad && y < o.y + o.h + pad;
  });
const inHeader = (x, y, rad) => x > 280 - rad && x < 1520 + rad && y < 350 + rad;
const inFooter = (x, y, rad) => x > 560 - rad && x < 1240 + rad && y > 2270 - rad;

function scatter(slots, names, pal, count, minS, maxS) {
  let out = '';
  const placed = [];
  let tries = 0;
  while (placed.length < count && tries++ < 4000) {
    const size = minS + rand() * (maxS - minS);
    const r = size / 2;
    const x = r * 0.6 + rand() * (W - r * 1.2);
    const y = r * 0.6 + rand() * (H - r * 1.2);
    if (overlapsSlot(x, y, r * 0.75, slots) || inHeader(x, y, r * 0.8) || inFooter(x, y, r * 0.8)) continue;
    if (placed.some((p) => Math.hypot(p.x - x, p.y - y) < (p.r + r) * 0.85)) continue;
    placed.push({ x, y, r });
    out += place(names[placed.length % names.length], pal, x, y, size, rand() * 50 - 25);
  }
  return out;
}

// ---------- frames ----------
function frame(theme, style, layoutId) {
  const L = layoutsDef.layouts[layoutId];
  const pal = theme.palette;
  seed = 7 + layoutId.length * 13 + style.length * 31 + theme.id.length;
  const mask = `<mask id="holes" maskUnits="userSpaceOnUse" x="0" y="0" width="${W}" height="${H}"><rect width="${W}" height="${H}" fill="#fff"/>${L.slots.map((s) => rectSvg(outerRect(s), '#000')).join('')}</mask>`;
  const grad = `<linearGradient id="rb" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${pal.primary}"/><stop offset=".5" stop-color="${pal.secondary}"/><stop offset="1" stop-color="${pal.accent}"/></linearGradient>
  <linearGradient id="rainbow" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="#ff7eb6"/><stop offset=".25" stop-color="#ffb86b"/><stop offset=".5" stop-color="#fff07a"/><stop offset=".75" stop-color="#7ee8a2"/><stop offset="1" stop-color="#8ab4ff"/></linearGradient>`;
  let body = '';
  // outer border
  if (style === 'classic') {
    body += `<rect x="22" y="22" width="${W - 44}" height="${H - 44}" rx="70" fill="none" stroke="url(#rb)" stroke-width="44"/>`;
    body += `<rect x="58" y="58" width="${W - 116}" height="${H - 116}" rx="46" fill="none" stroke="#fff" stroke-width="10" stroke-dasharray="2 34" stroke-linecap="round"/>`;
  } else if (style === 'rainbow') {
    body += `<rect x="26" y="26" width="${W - 52}" height="${H - 52}" rx="80" fill="none" stroke="url(#rainbow)" stroke-width="52"/>`;
  } else {
    body += `<rect x="30" y="30" width="${W - 60}" height="${H - 60}" rx="60" fill="none" stroke="${pal.light}" stroke-width="40" opacity=".35"/><rect x="30" y="30" width="${W - 60}" height="${H - 60}" rx="60" fill="none" stroke="${pal.primary}" stroke-width="16"/>`;
  }
  // header plate for the title text (text itself is drawn by the app)
  body += `<rect x="280" y="70" width="1240" height="280" rx="140" fill="${pal.light}" fill-opacity=".88" stroke="url(#rb)" stroke-width="16"/>`;
  body += place(theme.stickers[0], pal, 250, 210, 230, -12) + place(theme.stickers[1], pal, 1550, 210, 230, 12);
  // footer plate for the date
  body += `<rect x="560" y="2270" width="680" height="110" rx="55" fill="${pal.light}" fill-opacity=".9" stroke="url(#rb)" stroke-width="10"/>`;
  // scattered decorations in the margins
  const names = style === 'confetti' ? [...theme.pattern, ...theme.stickers.slice(2, 6)] : theme.stickers.slice(2, 8);
  body += scatter(L.slots, names, pal, style === 'confetti' ? 26 : 14, 110, style === 'confetti' ? 190 : 230);
  if (style === 'confetti') {
    for (let i = 0; i < 70; i++) {
      const x = rand() * W, y = rand() * H;
      if (overlapsSlot(x, y, 10, L.slots) || inHeader(x, y, 0)) continue;
      const c = [pal.primary, pal.secondary, pal.accent, '#fff'][i % 4];
      body += i % 3 ? `<circle cx="${x.toFixed(0)}" cy="${y.toFixed(0)}" r="${(8 + rand() * 10).toFixed(0)}" fill="${c}"/>` : `<path d="${starPath(x, y, 22, 9)}" fill="${c}"/>`;
    }
  }
  const nice = { classic: 'Classique', rainbow: 'Arc-en-ciel', confetti: 'Confettis' }[style];
  return { svg: svgDoc(W, H, `<g mask="url(#holes)">${body}</g>`, mask + grad), nice };
}

// ---------- backgrounds ----------
function background(theme, kind) {
  const pal = theme.palette;
  seed = 99 + kind.length * 7 + theme.id.length * 3;
  let defs = `<linearGradient id="g" x1="0" y1="0" x2=".6" y2="1"><stop offset="0" stop-color="${pal.bg1}"/><stop offset=".55" stop-color="${pal.bg2}"/><stop offset="1" stop-color="${pal.bg3}"/></linearGradient>`;
  let body = `<rect width="${W}" height="${H}" fill="url(#g)"/>`;
  if (kind === 'motifs') {
    for (let i = 0; i < 46; i++) body += `<g opacity=".28">${place(theme.pattern[i % theme.pattern.length], pal, rand() * W, rand() * H, 90 + rand() * 120, rand() * 360)}</g>`;
  } else if (kind === 'rayons') {
    for (let i = 0; i < 24; i++) {
      const a1 = (i * 15 * Math.PI) / 180, a2 = ((i * 15 + 7.5) * Math.PI) / 180;
      body += `<path d="M900,1200 L${900 + 2400 * Math.cos(a1)},${1200 + 2400 * Math.sin(a1)} L${900 + 2400 * Math.cos(a2)},${1200 + 2400 * Math.sin(a2)}Z" fill="#fff" opacity=".18"/>`;
    }
  } else {
    defs += `<pattern id="d" width="120" height="120" patternUnits="userSpaceOnUse"><circle cx="30" cy="30" r="14" fill="#fff" opacity=".45"/><path d="${heartPath(90, 90, 14)}" fill="${pal.primary}" opacity=".25"/></pattern>`;
    body += `<rect width="${W}" height="${H}" fill="url(#d)"/>`;
  }
  return svgDoc(W, H, body, defs);
}

// ---------- preview card ----------
function preview(theme) {
  const pal = theme.palette;
  seed = 5 + theme.id.length;
  let body = `<defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop offset="0" stop-color="${pal.bg1}"/><stop offset=".6" stop-color="${pal.bg2}"/><stop offset="1" stop-color="${pal.bg3}"/></linearGradient></defs><rect width="400" height="300" rx="36" fill="url(#g)"/>`;
  for (let i = 0; i < 8; i++) body += `<g opacity=".3">${place(theme.pattern[i % theme.pattern.length], pal, rand() * 400, rand() * 300, 50 + rand() * 40, rand() * 360)}</g>`;
  body += place(theme.stickers[0], pal, 120, 160, 170, -10) + place(theme.stickers[1], pal, 290, 120, 140, 12) + place(theme.stickers[2], pal, 300, 230, 110, -6);
  return `<svg xmlns="http://www.w3.org/2000/svg" width="400" height="300" viewBox="0 0 400 300">${body}</svg>\n`;
}

// ---------- write everything ----------
fs.rmSync(OUT, { recursive: true, force: true });
const index = [];
for (const t of THEMES) {
  const dir = t.id;
  const frames = [];
  for (const style of ['classic', 'rainbow', 'confetti']) {
    const layouts = {};
    let nice = '';
    for (const lid of Object.keys(layoutsDef.layouts)) {
      const f = frame(t, style, lid);
      nice = f.nice;
      write(`${dir}/frames/${style}-${lid}.svg`, f.svg);
      layouts[lid] = `themes/${dir}/frames/${style}-${lid}.svg`;
    }
    frames.push({ id: style, name: nice, layouts });
  }
  const backgrounds = [];
  for (const [kind, name] of [['motifs', 'Motifs'], ['rayons', 'Rayons'], ['pois', 'Pois']]) {
    write(`${dir}/backgrounds/${kind}.svg`, background(t, kind));
    backgrounds.push({ id: kind, name, src: `themes/${dir}/backgrounds/${kind}.svg` });
  }
  const stickers = t.stickers.map((m) => {
    write(`${dir}/stickers/${m}.svg`, svgDoc(400, 400, motifs[m](t.palette)).replace('viewBox="0 0 400 400"', 'viewBox="0 0 200 200"'));
    return { id: `${dir}/${m}`, src: `themes/${dir}/stickers/${m}.svg` };
  });
  const accessories = t.accessories.map((m) => {
    write(`${dir}/accessories/${m}.svg`, svgDoc(400, 400, motifs[m](t.palette)).replace('viewBox="0 0 400 400"', 'viewBox="0 0 200 200"'));
    return { id: `${dir}/acc-${m}`, src: `themes/${dir}/accessories/${m}.svg` };
  });
  write(`${dir}/preview.svg`, preview(t));
  const manifest = { id: t.id, name: t.name, inspiredBy: t.inspired, preview: `themes/${dir}/preview.svg`, palette: t.palette, frames, backgrounds, stickers, accessories, prompts: t.prompts };
  write(`${dir}/theme.json`, JSON.stringify(manifest, null, 2));
  index.push(t.id);
}
const g = GENERAL;
const gStickers = g.stickers.map((m) => {
  write(`${g.id}/stickers/${m}.svg`, svgDoc(400, 400, motifs[m](g.palette)).replace('viewBox="0 0 400 400"', 'viewBox="0 0 200 200"'));
  return { id: `${g.id}/${m}`, src: `themes/${g.id}/stickers/${m}.svg` };
});
write(`${g.id}/theme.json`, JSON.stringify({ id: g.id, name: g.name, stickers: gStickers }, null, 2));
write('index.json', JSON.stringify({ themes: index, general: g.id }, null, 2));
console.log(`Generated ${index.length} themes + general pack into public/themes`);
