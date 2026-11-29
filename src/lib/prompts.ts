export const GENERAL_PROMPTS = [
  'Fais une grimace !',
  'Fais un cœur avec tes mains !',
  'Fais ton plus beau sourire !',
  'Fais comme un chat !',
  'Prends une pose de super-héros !',
  'Tire la langue !',
  "Fais semblant d'être surpris !",
  'Fais une pose de star !',
  'Fais comme un dinosaure !',
  'Ferme un œil !',
  'Fais un bisou !',
];

function shuffle<T>(a: T[], rnd: () => number): T[] {
  const b = [...a];
  for (let i = b.length - 1; i > 0; i--) {
    const j = Math.floor(rnd() * (i + 1));
    [b[i], b[j]] = [b[j], b[i]];
  }
  return b;
}

/** Picks `count` unique prompts: up to two from the theme, the rest from the shared pool. */
export function pickPrompts(themePrompts: string[], count: number, rnd: () => number = Math.random): string[] {
  const norm = (s: string) => s.trim().toLowerCase();
  const out: string[] = [];
  const seen = new Set<string>();
  const add = (p: string) => {
    if (out.length < count && !seen.has(norm(p))) {
      seen.add(norm(p));
      out.push(p);
    }
  };
  shuffle(themePrompts, rnd).slice(0, Math.min(2, count)).forEach(add);
  shuffle([...GENERAL_PROMPTS, ...themePrompts], rnd).forEach(add);
  return shuffle(out, rnd);
}
