// Original illustrated SVG motifs. Every motif draws into a 200×200 box.
// p = palette { primary, secondary, accent, light, ink }
const INK = '#3d2b56';
const S = (w = 6) => `stroke="${INK}" stroke-width="${w}" stroke-linejoin="round" stroke-linecap="round"`;

const starPath = (cx, cy, R, r, n = 5, rot = -90) => {
  let d = '';
  for (let i = 0; i < n * 2; i++) {
    const a = ((rot + (i * 180) / n) * Math.PI) / 180;
    const rad = i % 2 ? r : R;
    d += `${i ? 'L' : 'M'}${(cx + rad * Math.cos(a)).toFixed(1)},${(cy + rad * Math.sin(a)).toFixed(1)}`;
  }
  return d + 'Z';
};
const heartPath = (cx, cy, s) =>
  `M${cx},${cy + s * 0.75} C${cx - s * 1.25},${cy - s * 0.05} ${cx - s * 0.75},${cy - s * 0.95} ${cx},${cy - s * 0.35} C${cx + s * 0.75},${cy - s * 0.95} ${cx + s * 1.25},${cy - s * 0.05} ${cx},${cy + s * 0.75}Z`;

/** Cute face: two eyes, blush, smile. */
const face = (cx, cy, s = 1) => `
  <ellipse cx="${cx - 18 * s}" cy="${cy}" rx="${6 * s}" ry="${8 * s}" fill="${INK}"/>
  <ellipse cx="${cx + 18 * s}" cy="${cy}" rx="${6 * s}" ry="${8 * s}" fill="${INK}"/>
  <circle cx="${cx - 16 * s}" cy="${cy - 3 * s}" r="${2.2 * s}" fill="#fff"/>
  <circle cx="${cx + 20 * s}" cy="${cy - 3 * s}" r="${2.2 * s}" fill="#fff"/>
  <ellipse cx="${cx - 32 * s}" cy="${cy + 13 * s}" rx="${9 * s}" ry="${5 * s}" fill="#ff8fb8" opacity=".7"/>
  <ellipse cx="${cx + 32 * s}" cy="${cy + 13 * s}" rx="${9 * s}" ry="${5 * s}" fill="#ff8fb8" opacity=".7"/>
  <path d="M${cx - 9 * s},${cy + 12 * s} Q${cx},${cy + 21 * s} ${cx + 9 * s},${cy + 12 * s}" fill="none" ${S(4 * s)}/>`;

export const motifs = {
  star: (p) => `<path d="${starPath(100, 106, 88, 40)}" fill="${p.accent}" ${S()}/>${face(100, 108, 0.9)}`,
  sparkle: (p) => `<path d="M100,10 Q112,88 190,100 Q112,112 100,190 Q88,112 10,100 Q88,88 100,10Z" fill="${p.light}" ${S(5)}/><circle cx="100" cy="100" r="14" fill="${p.accent}"/>`,
  heart: (p) => `<path d="${heartPath(100, 100, 82)}" fill="${p.primary}" ${S()}/>${face(100, 92, 0.9)}`,
  heartPlain: (p) => `<path d="${heartPath(100, 100, 82)}" fill="${p.secondary}" ${S()}/><path d="M50,60 Q60,45 75,48" fill="none" stroke="#fff" stroke-width="9" stroke-linecap="round" opacity=".8"/>`,
  crown: (p) => `<path d="M25,150 L18,60 L62,100 L100,40 L138,100 L182,60 L175,150Z" fill="${p.accent}" ${S()}/><rect x="25" y="145" width="150" height="26" rx="8" fill="${p.secondary}" ${S()}/><circle cx="100" cy="112" r="14" fill="${p.primary}" ${S(4)}/><circle cx="18" cy="58" r="9" fill="${p.light}" ${S(4)}/><circle cx="100" cy="38" r="10" fill="${p.light}" ${S(4)}/><circle cx="182" cy="58" r="9" fill="${p.light}" ${S(4)}/>`,
  tiara: (p) => `<path d="M15,150 Q100,95 185,150 L170,160 Q100,120 30,160Z" fill="${p.secondary}" ${S(5)}/><path d="M60,128 L72,85 L88,118 L100,55 L112,118 L128,85 L140,128" fill="${p.light}" ${S(5)}/><path d="M100,60 l10,18 -10,14 -10,-14Z" fill="${p.primary}" ${S(4)}/>`,
  mic: (p) => `<rect x="88" y="100" width="24" height="82" rx="10" fill="${p.secondary}" ${S()}/><circle cx="100" cy="70" r="48" fill="${p.light}" ${S()}/><path d="M60,55 h80 M55,72 h90 M60,90 h80" stroke="${p.primary}" stroke-width="5" opacity=".7"/><rect x="78" y="112" width="44" height="12" rx="6" fill="${p.accent}" ${S(4)}/>`,
  lightning: (p) => `<path d="M118,8 L40,112 L92,112 L72,192 L162,78 L108,78 L138,8Z" fill="${p.accent}" ${S()}/>`,
  note: (p) => `<path d="M70,150 L70,40 L160,22 L160,130" fill="none" ${S(10)}/><path d="M70,40 L160,22 L160,52 L70,70Z" fill="${INK}"/><ellipse cx="52" cy="152" rx="28" ry="22" fill="${p.primary}" ${S()}/><ellipse cx="142" cy="132" rx="28" ry="22" fill="${p.secondary}" ${S()}/>`,
  neonStar: (p) => `<path d="${starPath(100, 105, 86, 38)}" fill="none" stroke="${p.light}" stroke-width="18" opacity=".35"/><path d="${starPath(100, 105, 86, 38)}" fill="${p.primary}" stroke="${p.light}" stroke-width="7" stroke-linejoin="round"/>`,
  snowflake: (p) => {
    let arms = '';
    for (let i = 0; i < 6; i++) arms += `<g transform="rotate(${i * 60} 100 100)"><path d="M100,100 V18 M100,48 L80,30 M100,48 L120,30 M100,74 L84,60 M100,74 L116,60" stroke="${p.light}" stroke-width="10" stroke-linecap="round" fill="none"/></g>`;
    let core = '';
    for (let i = 0; i < 6; i++) core += `<g transform="rotate(${i * 60} 100 100)"><path d="M100,100 V18 M100,48 L80,30 M100,48 L120,30 M100,74 L84,60 M100,74 L116,60" stroke="${p.primary}" stroke-width="5" stroke-linecap="round" fill="none"/></g>`;
    return arms + core + `<circle cx="100" cy="100" r="14" fill="${p.light}" stroke="${p.primary}" stroke-width="5"/>`;
  },
  crystal: (p) => `<path d="M100,10 L150,70 L130,185 L70,185 L50,70Z" fill="${p.light}" ${S(5)}/><path d="M100,10 L100,185 M50,70 L150,70 M100,10 L75,70 L100,185 L125,70Z" fill="${p.secondary}" fill-opacity=".45" ${S(3)}/>`,
  castle: (p) => `<rect x="40" y="90" width="120" height="95" fill="${p.light}" ${S()}/><rect x="20" y="70" width="40" height="115" fill="${p.secondary}" ${S()}/><rect x="140" y="70" width="40" height="115" fill="${p.secondary}" ${S()}/><path d="M15,72 L40,20 L65,72Z M135,72 L160,20 L185,72Z" fill="${p.primary}" ${S()}/><path d="M75,92 L100,35 L125,92Z" fill="${p.accent}" ${S()}/><path d="M82,185 V145 Q100,122 118,145 V185Z" fill="${p.primary}" ${S(5)}/><circle cx="40" cy="105" r="8" fill="${INK}"/><circle cx="160" cy="105" r="8" fill="${INK}"/>`,
  snowman: (p) => `<circle cx="100" cy="140" r="52" fill="#fff" ${S()}/><circle cx="100" cy="68" r="40" fill="#fff" ${S()}/><path d="M100,72 L138,80 L100,84Z" fill="#ff9a3c" ${S(3)}/><circle cx="86" cy="60" r="5" fill="${INK}"/><circle cx="114" cy="60" r="5" fill="${INK}"/><path d="M62,100 Q100,118 138,100 L140,114 Q100,130 60,114Z" fill="${p.primary}" ${S(4)}/><circle cx="100" cy="135" r="5" fill="${INK}"/><circle cx="100" cy="155" r="5" fill="${INK}"/>`,
  wand: (p) => `<path d="M40,175 L120,85" ${S(14)}/><path d="M40,175 L120,85" stroke="${p.light}" stroke-width="7" stroke-linecap="round"/><path d="${starPath(135, 65, 52, 22)}" fill="${p.accent}" ${S()}/><circle cx="45" cy="40" r="6" fill="${p.light}"/><circle cx="175" cy="135" r="7" fill="${p.light}"/>`,
  gem: (p) => `<path d="M50,40 H150 L185,80 L100,180 L15,80Z" fill="${p.primary}" ${S()}/><path d="M15,80 H185 M50,40 L75,80 L100,180 L125,80 L150,40 M75,80 L100,40 L125,80" fill="none" ${S(3)}/><path d="M55,52 L68,70" stroke="#fff" stroke-width="8" stroke-linecap="round" opacity=".8"/>`,
  flower: (p) => {
    let petals = '';
    for (let i = 0; i < 6; i++) petals += `<ellipse cx="100" cy="52" rx="28" ry="42" fill="${p.primary}" ${S(5)} transform="rotate(${i * 60} 100 100)"/>`;
    return petals + `<circle cx="100" cy="100" r="30" fill="${p.accent}" ${S(5)}/>${face(100, 98, 0.55)}`;
  },
  rose: (p) => `<path d="M100,110 L100,190" stroke="#4caf50" stroke-width="10" stroke-linecap="round"/><path d="M100,160 Q130,140 150,150 Q130,170 100,160Z" fill="#6fd08c" ${S(4)}/><circle cx="100" cy="80" r="60" fill="${p.primary}" ${S()}/><path d="M100,80 m-30,0 a30,30 0 1,1 30,30 a18,18 0 1,1 -14,-26" fill="none" ${S(5)}/>`,
  hibiscus: (p) => {
    let petals = '';
    for (let i = 0; i < 5; i++) petals += `<path d="M100,100 C60,60 70,10 100,14 C130,10 140,60 100,100Z" fill="${p.primary}" ${S(5)} transform="rotate(${i * 72} 100 100)"/>`;
    return petals + `<path d="M100,100 L135,62" stroke="${p.accent}" stroke-width="7" stroke-linecap="round"/><circle cx="138" cy="58" r="9" fill="${p.accent}" ${S(3)}/><circle cx="100" cy="100" r="12" fill="${p.light}"/>`;
  },
  wave: (p) => `<path d="M10,150 Q40,60 100,70 Q160,80 150,130 Q140,105 115,110 Q95,118 110,150Z" fill="${p.primary}" ${S()}/><path d="M10,150 H190 V185 H10Z" fill="${p.secondary}" ${S()}/><path d="M60,100 Q85,82 110,92" fill="none" stroke="#fff" stroke-width="8" stroke-linecap="round"/>`,
  palm: (p) => `<path d="M100,190 Q95,130 108,80" fill="none" stroke="#a0673a" stroke-width="18" stroke-linecap="round"/><path d="M108,80 Q60,40 20,70 Q60,60 108,80 Q150,30 185,60 Q140,55 108,80 Q120,30 90,15 Q115,45 108,80 Q60,80 40,120 Q80,85 108,80 Q160,80 170,125 Q140,88 108,80Z" fill="#5cc97b" ${S(5)}/><circle cx="100" cy="85" r="10" fill="#8b5a2b" ${S(3)}/><circle cx="116" cy="88" r="10" fill="#8b5a2b" ${S(3)}/>`,
  pineapple: (p) => `<path d="M100,60 L80,10 L95,35 L100,5 L105,35 L120,10Z" fill="#5cc97b" ${S(5)}/><ellipse cx="100" cy="120" rx="55" ry="68" fill="${p.accent}" ${S()}/><path d="M60,80 L140,160 M140,80 L60,160 M50,120 L100,70 L150,120 L100,170Z" fill="none" stroke="#d98b1f" stroke-width="5"/>${face(100, 120, 0.7)}`,
  surfboard: (p) => `<path d="M100,10 C150,40 150,160 100,190 C50,160 50,40 100,10Z" fill="${p.secondary}" ${S()}/><path d="M100,15 V185" stroke="${p.accent}" stroke-width="12"/><path d="M100,15 V185" stroke="#fff" stroke-width="4"/>`,
  alien: (p) => `<path d="M70,40 Q60,10 48,8 M130,40 Q140,10 152,8" fill="none" ${S(5)}/><circle cx="48" cy="8" r="9" fill="${p.accent}" ${S(4)}/><circle cx="152" cy="8" r="9" fill="${p.accent}" ${S(4)}/><path d="M30,110 Q30,35 100,35 Q170,35 170,110 Q170,180 100,180 Q30,180 30,110Z" fill="${p.primary}" ${S()}/><ellipse cx="72" cy="100" rx="20" ry="26" fill="${INK}"/><ellipse cx="128" cy="100" rx="20" ry="26" fill="${INK}"/><circle cx="78" cy="90" r="7" fill="#fff"/><circle cx="134" cy="90" r="7" fill="#fff"/><path d="M80,145 Q100,162 120,145" fill="none" ${S(5)}/><ellipse cx="50" cy="135" rx="10" ry="6" fill="#ff8fb8" opacity=".8"/><ellipse cx="150" cy="135" rx="10" ry="6" fill="#ff8fb8" opacity=".8"/>`,
  pow: (p) => `<path d="${starPath(100, 100, 95, 62, 12)}" fill="${p.accent}" ${S()}/><text x="100" y="118" font-family="Arial Black, Impact, sans-serif" font-weight="900" font-size="54" text-anchor="middle" fill="${p.primary}" stroke="${INK}" stroke-width="3">POW!</text>`,
  boum: (p) => `<path d="${starPath(100, 100, 95, 66, 10, -72)}" fill="${p.primary}" ${S()}/><text x="100" y="117" font-family="Arial Black, Impact, sans-serif" font-weight="900" font-size="46" text-anchor="middle" fill="${p.accent}" stroke="${INK}" stroke-width="3">BOUM!</text>`,
  zap: (p) => `<path d="M20,40 L180,25 L165,140 L110,140 L80,185 L82,140 L35,150Z" fill="${p.light}" ${S()}/><text x="100" y="108" font-family="Arial Black, Impact, sans-serif" font-weight="900" font-size="58" text-anchor="middle" fill="${p.secondary}" stroke="${INK}" stroke-width="3">ZAP!</text>`,
  mask: (p) => `<path d="M10,80 Q100,40 190,80 Q195,140 140,140 Q115,140 100,118 Q85,140 60,140 Q5,140 10,80Z" fill="${p.primary}" ${S()}/><ellipse cx="62" cy="96" rx="24" ry="15" fill="#fff" ${S(4)}/><ellipse cx="138" cy="96" rx="24" ry="15" fill="#fff" ${S(4)}/>`,
  shield: (p) => `<path d="M100,12 L175,40 Q175,140 100,190 Q25,140 25,40Z" fill="${p.secondary}" ${S()}/><path d="M100,35 L155,55 Q152,128 100,165 Q48,128 45,55Z" fill="${p.primary}" ${S(4)}/><path d="${starPath(100, 98, 36, 16)}" fill="${p.accent}" ${S(4)}/>`,
  web: () => {
    let s = '';
    for (let i = 0; i < 8; i++) s += `<path d="M100,100 L${100 + 95 * Math.cos((i * Math.PI) / 4)},${100 + 95 * Math.sin((i * Math.PI) / 4)}" stroke="${INK}" stroke-width="4"/>`;
    for (const r of [25, 50, 75]) {
      let d = '';
      for (let i = 0; i <= 8; i++) {
        const a = (i * Math.PI) / 4;
        d += `${i ? 'Q' + (100 + r * 0.8 * Math.cos(a - Math.PI / 8)) + ',' + (100 + r * 0.8 * Math.sin(a - Math.PI / 8)) + ' ' : 'M'}${100 + r * Math.cos(a)},${100 + r * Math.sin(a)}`;
      }
      s += `<path d="${d}" fill="none" stroke="${INK}" stroke-width="4"/>`;
    }
    return `<circle cx="100" cy="100" r="96" fill="#fff" opacity=".6"/>` + s;
  },
  muscle: (p) => `<path d="M30,150 Q20,90 60,70 Q70,30 110,40 Q130,45 120,70 Q100,72 98,90 Q150,70 175,110 Q190,160 130,170 Q80,178 30,150Z" fill="#ffcf9e" ${S()}/><path d="M100,95 Q120,110 140,100" fill="none" ${S(4)}/><path d="${starPath(160, 40, 22, 9)}" fill="${p.accent}" ${S(3)}/>`,
  catEars: (p) => `<path d="M20,150 L40,30 L95,110Z" fill="${p.primary}" ${S()}/><path d="M180,150 L160,30 L105,110Z" fill="${p.primary}" ${S()}/><path d="M42,120 L50,62 L78,105Z M158,120 L150,62 L122,105Z" fill="#ffb3d1"/><path d="M15,160 Q100,95 185,160" fill="none" ${S(12)}/><path d="M15,160 Q100,95 185,160" fill="none" stroke="${p.secondary}" stroke-width="6" stroke-linecap="round"/>`,
  cat: (p) => `<path d="M35,90 L45,20 L85,60 Q100,55 115,60 L155,20 L165,90 Q180,175 100,180 Q20,175 35,90Z" fill="${p.light}" ${S()}/><path d="M52,60 L55,38 L72,56Z M148,60 L145,38 L128,56Z" fill="#ffb3d1"/>${face(100, 112, 1)}<path d="M20,120 H55 M22,135 L55,128 M180,120 H145 M178,135 L145,128" ${S(3)}/>`,
  paw: (p) => `<ellipse cx="100" cy="130" rx="45" ry="38" fill="${p.primary}" ${S()}/><ellipse cx="45" cy="80" rx="18" ry="24" fill="${p.primary}" ${S(5)}/><ellipse cx="80" cy="45" rx="18" ry="24" fill="${p.primary}" ${S(5)}/><ellipse cx="120" cy="45" rx="18" ry="24" fill="${p.primary}" ${S(5)}/><ellipse cx="155" cy="80" rx="18" ry="24" fill="${p.primary}" ${S(5)}/>`,
  cupcake: (p) => `<path d="M45,110 L60,185 H140 L155,110Z" fill="${p.secondary}" ${S()}/><path d="M70,115 L78,185 M100,115 V185 M130,115 L122,185" stroke="${INK}" stroke-width="3" opacity=".5"/><path d="M35,115 Q30,80 60,75 Q60,40 100,42 Q140,40 140,75 Q170,80 165,115Z" fill="${p.primary}" ${S()}/><circle cx="100" cy="30" r="14" fill="#ff4d6d" ${S(4)}/><circle cx="70" cy="90" r="4" fill="${p.accent}"/><circle cx="125" cy="80" r="4" fill="${p.light}"/><circle cx="100" cy="98" r="4" fill="${p.accent}"/>`,
  dollhouse: (p) => `<path d="M20,90 L100,20 L180,90Z" fill="${p.primary}" ${S()}/><rect x="35" y="88" width="130" height="97" fill="${p.light}" ${S()}/><rect x="55" y="105" width="35" height="30" fill="#bfe8ff" ${S(4)}/><rect x="110" y="105" width="35" height="30" fill="#bfe8ff" ${S(4)}/><path d="M85,185 V150 H115 V185" fill="${p.secondary}" ${S(4)}/><path d="${heartPath(100, 62, 14)}" fill="${p.accent}" ${S(3)}/>`,
  rainbow: () => `<path d="M10,160 A90,90 0 0 1 190,160" fill="none" stroke="#ff6b8b" stroke-width="22"/><path d="M32,160 A68,68 0 0 1 168,160" fill="none" stroke="#ffb347" stroke-width="22"/><path d="M54,160 A46,46 0 0 1 146,160" fill="none" stroke="#7ed957" stroke-width="22"/><path d="M76,160 A24,24 0 0 1 124,160" fill="none" stroke="#6ecbff" stroke-width="22"/><ellipse cx="30" cy="165" rx="32" ry="20" fill="#fff" ${S(4)}/><ellipse cx="170" cy="165" rx="32" ry="20" fill="#fff" ${S(4)}/>`,
  yarn: (p) => `<circle cx="100" cy="100" r="70" fill="${p.primary}" ${S()}/><path d="M45,70 Q100,40 150,90 M38,105 Q100,70 165,120 M50,140 Q110,100 150,150 M70,40 Q60,110 110,168" fill="none" stroke="${INK}" stroke-width="3" opacity=".6"/><path d="M160,145 Q190,170 175,190" fill="none" ${S(5)}/>`,
  unicorn: (p) => `<path d="M95,45 L120,2 L120,52Z" fill="${p.accent}" ${S(5)}/><path d="M50,190 Q40,120 70,80 Q80,45 125,50 Q165,60 175,105 Q180,125 160,130 Q140,128 125,110 Q115,150 125,190Z" fill="#fff" ${S()}/><path d="M70,80 Q50,70 40,95 Q30,120 45,150 Q55,110 70,100 Q60,130 70,160 Q78,110 90,90Z" fill="${p.primary}" ${S(5)}/><path d="M85,60 Q70,50 75,75" fill="${p.secondary}" ${S(4)}/><circle cx="138" cy="85" r="7" fill="${INK}"/><ellipse cx="150" cy="108" rx="9" ry="6" fill="#ff8fb8" opacity=".8"/>`,
  cloud: (p) => `<path d="M40,150 Q10,150 12,120 Q15,92 45,95 Q45,55 85,52 Q115,50 125,78 Q150,62 170,82 Q195,100 185,130 Q182,150 160,150Z" fill="#fff" ${S()}/>${face(100, 112, 0.8)}<path d="M45,150 H160" stroke="${p.secondary}" stroke-width="2" opacity="0"/>`,
  moon: (p) => `<path d="M130,20 A80,80 0 1 0 180,140 A65,65 0 1 1 130,20Z" fill="${p.accent}" ${S()}/><circle cx="85" cy="105" r="5" fill="${INK}"/><path d="M95,128 Q105,135 115,128" fill="none" ${S(4)}/>`,
  dino: (p) => `<path d="M30,180 L45,130 Q30,110 40,90 Q50,60 85,65 Q95,25 135,25 Q180,25 180,60 Q180,85 150,88 L135,90 Q140,130 120,150 L125,180 L105,180 L100,158 Q80,162 68,155 L65,180Z" fill="${p.primary}" ${S()}/><path d="M60,70 L70,48 L82,66 M95,58 L102,36 L112,52" fill="${p.accent}" ${S(4)}/><circle cx="150" cy="48" r="8" fill="${INK}"/><circle cx="153" cy="45" r="3" fill="#fff"/><path d="M140,72 Q155,80 170,72" fill="none" ${S(4)}/><path d="M118,105 L140,110" ${S(5)}/>`,
  footprint: (p) => `<path d="M100,190 Q55,185 60,130 Q65,95 100,95 Q135,95 140,130 Q145,185 100,190Z" fill="${p.secondary}" ${S()}/><path d="M60,90 L45,30 L80,75Z M100,85 L100,15 L118,78Z M140,90 L160,30 L122,75Z" fill="${p.secondary}" ${S(5)}/>`,
  volcano: (p) => `<path d="M15,190 L70,70 H130 L185,190Z" fill="#a0673a" ${S()}/><path d="M70,70 Q80,95 95,80 Q105,100 115,82 Q125,95 130,70Z" fill="#ff6b3d" ${S(4)}/><path d="M85,60 Q70,30 90,10 Q100,35 110,15 Q130,35 115,60Z" fill="${p.accent}" ${S(4)}/>`,
  egg: (p) => `<path d="M100,15 Q160,15 165,115 Q165,185 100,185 Q35,185 35,115 Q40,15 100,15Z" fill="${p.light}" ${S()}/><circle cx="75" cy="70" r="12" fill="${p.primary}"/><circle cx="125" cy="110" r="16" fill="${p.primary}"/><circle cx="80" cy="140" r="9" fill="${p.primary}"/><path d="M38,105 L60,90 L80,110 L100,92 L120,110 L140,90 L162,105" fill="none" ${S(5)}/>`,
  leaf: () => `<path d="M100,190 Q100,120 100,60" fill="none" ${S(6)}/><path d="M100,180 Q20,130 40,40 Q100,60 100,180Z" fill="#5cc97b" ${S(5)}/><path d="M100,170 Q180,120 165,30 Q100,60 100,170Z" fill="#7fe09a" ${S(5)}/>`,
  bone: () => `<path d="M45,60 A22,22 0 1 1 70,40 L130,100 A22,22 0 1 1 160,140 A22,22 0 1 1 130,160 L70,100 A22,22 0 1 1 45,60Z" fill="#fff8e7" ${S()}/>`,
  sakura: (p) => {
    let petals = '';
    for (let i = 0; i < 5; i++) petals += `<path d="M100,100 C70,70 72,25 92,22 L100,34 L108,22 C128,25 130,70 100,100Z" fill="${p.primary}" ${S(4)} transform="rotate(${i * 72} 100 100)"/>`;
    return petals + `<circle cx="100" cy="100" r="13" fill="${p.accent}" ${S(3)}/>`;
  },
  onigiri: () => `<path d="M100,20 Q130,20 170,120 Q190,175 100,175 Q10,175 30,120 Q70,20 100,20Z" fill="#fff" ${S()}/><rect x="62" y="125" width="76" height="50" rx="6" fill="#2d4a3e" ${S(4)}/>${face(100, 92, 0.8)}`,
  bunny: (p) => `<ellipse cx="72" cy="50" rx="18" ry="45" fill="#fff" ${S()}/><ellipse cx="128" cy="50" rx="18" ry="45" fill="#fff" ${S()}/><ellipse cx="72" cy="55" rx="8" ry="30" fill="${p.primary}"/><ellipse cx="128" cy="55" rx="8" ry="30" fill="${p.primary}"/><ellipse cx="100" cy="130" rx="70" ry="55" fill="#fff" ${S()}/>${face(100, 125, 1)}`,
  daruma: (p) => `<path d="M100,15 Q175,15 175,110 Q175,185 100,185 Q25,185 25,110 Q25,15 100,15Z" fill="${p.primary}" ${S()}/><ellipse cx="100" cy="85" rx="48" ry="40" fill="#fff8ee" ${S(4)}/>${face(100, 85, 0.8)}<path d="M60,150 Q100,130 140,150" fill="none" stroke="${p.accent}" stroke-width="8" stroke-linecap="round"/>`,
  bubbleTea: (p) => `<path d="M50,50 L65,185 H135 L150,50Z" fill="${p.light}" ${S()}/><path d="M55,95 H145 L138,185 H62Z" fill="#c99a6b" opacity=".6"/><circle cx="80" cy="165" r="9" fill="${INK}"/><circle cx="105" cy="170" r="9" fill="${INK}"/><circle cx="125" cy="160" r="9" fill="${INK}"/><rect x="40" y="38" width="120" height="18" rx="9" fill="${p.primary}" ${S(5)}/><path d="M115,40 L135,5" ${S(12)}/>${face(100, 118, 0.6)}`,
  balloon: (p) => `<path d="M100,150 Q90,170 110,185 Q95,195 100,200" fill="none" ${S(3)}/><ellipse cx="100" cy="75" rx="58" ry="70" fill="${p.primary}" ${S()}/><path d="M92,145 L108,145 L100,155Z" fill="${p.primary}" ${S(4)}/><ellipse cx="78" cy="48" rx="10" ry="18" fill="#fff" opacity=".7" transform="rotate(25 78 48)"/>`,
  balloons: (p) => `<path d="M60,120 L100,195 M140,110 L100,195 M100,100 L100,195" ${S(3)}/><ellipse cx="60" cy="70" rx="38" ry="46" fill="${p.primary}" ${S(5)}/><ellipse cx="140" cy="62" rx="38" ry="46" fill="${p.secondary}" ${S(5)}/><ellipse cx="100" cy="52" rx="38" ry="46" fill="${p.accent}" ${S(5)}/>`,
  cake: (p) => `<rect x="25" y="100" width="150" height="80" rx="12" fill="${p.secondary}" ${S()}/><path d="M25,120 Q45,140 62,120 Q80,140 100,120 Q120,140 138,120 Q155,140 175,120 V105 Q175,100 165,100 H35 Q25,100 25,110Z" fill="#fff" ${S(4)}/><rect x="60" y="55" width="14" height="45" rx="4" fill="${p.primary}" ${S(4)}/><rect x="93" y="50" width="14" height="50" rx="4" fill="${p.accent}" ${S(4)}/><rect x="126" y="55" width="14" height="45" rx="4" fill="${p.primary}" ${S(4)}/><path d="M67,50 Q60,38 67,28 Q74,38 67,50Z M100,45 Q93,33 100,23 Q107,33 100,45Z M133,50 Q126,38 133,28 Q140,38 133,50Z" fill="#ffb020"/>`,
  candle6: (p) => `<text x="100" y="175" font-family="Arial Rounded MT Bold, Arial Black, sans-serif" font-weight="900" font-size="190" text-anchor="middle" fill="${p.primary}" stroke="${INK}" stroke-width="7" paint-order="stroke">6</text><path d="M100,30 Q88,14 100,0 Q112,14 100,30Z" fill="#ffb020" ${S(3)}/>`,
  gift: (p) => `<rect x="30" y="80" width="140" height="105" rx="8" fill="${p.primary}" ${S()}/><rect x="20" y="60" width="160" height="35" rx="8" fill="${p.secondary}" ${S()}/><rect x="88" y="60" width="24" height="125" fill="${p.accent}" ${S(4)}/><path d="M100,60 Q60,10 50,40 Q50,60 100,60 Q150,60 150,40 Q140,10 100,60Z" fill="${p.accent}" ${S(5)}/>`,
  partyHat: (p) => `<path d="M100,15 L160,180 H40Z" fill="${p.primary}" ${S()}/><path d="M78,75 L122,75 M65,115 L135,115 M52,152 L148,152" stroke="${p.accent}" stroke-width="12"/><path d="M100,15 L160,180 H40Z" fill="none" ${S()}/><circle cx="100" cy="15" r="14" fill="${p.secondary}" ${S(4)}/><rect x="30" y="172" width="140" height="18" rx="9" fill="${p.light}" ${S(4)}/>`,
  confetti: (p) => `<rect x="20" y="30" width="22" height="12" rx="3" fill="${p.primary}" transform="rotate(25 30 36)"/><rect x="140" y="20" width="22" height="12" rx="3" fill="${p.accent}" transform="rotate(-30 150 26)"/><circle cx="90" cy="45" r="9" fill="${p.secondary}"/><path d="${starPath(160, 110, 20, 8)}" fill="${p.accent}"/><rect x="40" y="130" width="22" height="12" rx="3" fill="${p.secondary}" transform="rotate(-20 50 136)"/><circle cx="110" cy="160" r="8" fill="${p.primary}"/><path d="M70,90 q10,-15 20,0 t20,0" fill="none" stroke="${p.primary}" stroke-width="6" stroke-linecap="round"/><circle cx="35" cy="85" r="6" fill="${p.accent}"/><path d="${heartPath(120, 90, 14)}" fill="${p.primary}"/>`,
  sunglasses: (p) => `<path d="M10,70 H190" ${S(10)}/><path d="M18,70 H92 Q95,135 55,135 Q15,135 18,70Z" fill="${p.primary}" ${S()}/><path d="M108,70 H182 Q185,135 145,135 Q105,135 108,70Z" fill="${p.primary}" ${S()}/><path d="M35,85 L55,85" stroke="#fff" stroke-width="7" stroke-linecap="round"/><path d="M125,85 L145,85" stroke="#fff" stroke-width="7" stroke-linecap="round"/>`,
  heartGlasses: (p) => `<path d="M10,90 H190" ${S(9)}/><path d="${heartPath(55, 95, 46)}" fill="${p.primary}" ${S()}/><path d="${heartPath(145, 95, 46)}" fill="${p.primary}" ${S()}/>`,
  starGlasses: (p) => `<path d="M10,95 H190" ${S(9)}/><path d="${starPath(55, 100, 50, 24)}" fill="${p.accent}" ${S()}/><path d="${starPath(145, 100, 50, 24)}" fill="${p.accent}" ${S()}/>`,
  moustache: () => `<path d="M100,95 Q80,70 50,85 Q25,100 10,85 Q15,130 55,125 Q85,120 100,105 Q115,120 145,125 Q185,130 190,85 Q175,100 150,85 Q120,70 100,95Z" fill="#5b3a29" ${S(5)}/>`,
  bow: (p) => `<path d="M100,100 L25,50 Q10,100 25,150Z" fill="${p.primary}" ${S()}/><path d="M100,100 L175,50 Q190,100 175,150Z" fill="${p.primary}" ${S()}/><circle cx="100" cy="100" r="22" fill="${p.secondary}" ${S()}/>`,
  butterfly: (p) => `<path d="M100,100 Q60,20 25,45 Q5,80 60,110 Q20,130 40,165 Q70,185 100,120Z" fill="${p.primary}" ${S(5)}/><path d="M100,100 Q140,20 175,45 Q195,80 140,110 Q180,130 160,165 Q130,185 100,120Z" fill="${p.secondary}" ${S(5)}/><ellipse cx="100" cy="110" rx="9" ry="40" fill="${INK}"/><path d="M96,72 Q85,45 75,40 M104,72 Q115,45 125,40" fill="none" ${S(3)}/>`,
  rocket: (p) => `<path d="M100,10 Q150,50 140,130 H60 Q50,50 100,10Z" fill="#fff" ${S()}/><circle cx="100" cy="72" r="20" fill="#9fdcff" ${S(5)}/><path d="M60,105 L30,150 L62,135Z M140,105 L170,150 L138,135Z" fill="${p.primary}" ${S(5)}/><path d="M72,132 Q100,200 128,132Z" fill="#ffb020" ${S(4)}/><path d="M86,132 Q100,175 114,132Z" fill="#ff6b3d"/>`,
  bubble: (p) => `<path d="M20,40 Q20,15 50,15 H150 Q180,15 180,40 V110 Q180,135 150,135 H85 L50,180 L58,135 H50 Q20,135 20,110Z" fill="#fff" ${S()}/><text x="100" y="92" font-family="Chalkboard SE, Comic Sans MS, Arial Rounded MT Bold, sans-serif" font-weight="700" font-size="38" text-anchor="middle" fill="${p.primary}">Coucou !</text>`,
  bubbleWow: (p) => `<path d="M20,40 Q20,15 50,15 H150 Q180,15 180,40 V110 Q180,135 150,135 H140 L150,180 L110,135 H50 Q20,135 20,110Z" fill="#fff" ${S()}/><text x="100" y="98" font-family="Arial Black, Impact, sans-serif" font-weight="900" font-size="50" text-anchor="middle" fill="${p.secondary}">WAOUH</text>`,
  lollipop: (p) => `<path d="M100,110 V195" stroke="#fff" stroke-width="12" stroke-linecap="round"/><path d="M100,110 V195" ${S(3)} opacity=".4"/><circle cx="100" cy="70" r="62" fill="${p.primary}" ${S()}/><path d="M100,70 m0,-8 a8,8 0 1,1 -8,8 a16,16 0 1,1 16,16 a24,24 0 1,1 -24,-24 a32,32 0 1,1 32,32 a40,40 0 1,1 -40,-40" fill="none" stroke="#fff" stroke-width="7"/>`,
};

export const INK_COLOR = INK;
export { starPath, heartPath };
