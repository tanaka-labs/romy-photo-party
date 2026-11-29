import { defineConfig, type Plugin } from 'vite';
import react from '@vitejs/plugin-react';
import fs from 'node:fs';
import path from 'node:path';

/** Writes the precache list (built assets + bundled theme files) into dist/sw.js. */
function swPrecache(): Plugin {
  return {
    name: 'sw-precache',
    apply: 'build',
    closeBundle() {
      const dist = path.resolve('dist');
      const files: string[] = [];
      const walk = (dir: string) => {
        for (const f of fs.readdirSync(dir)) {
          const p = path.join(dir, f);
          if (fs.statSync(p).isDirectory()) walk(p);
          else files.push(path.relative(dist, p).split(path.sep).join('/'));
        }
      };
      walk(dist);
      const list = files.filter((f) => f !== 'sw.js' && !f.endsWith('.map'));
      const version = Date.now().toString(36);
      const swPath = path.join(dist, 'sw.js');
      const src = fs.readFileSync(swPath, 'utf8')
        .replace('__PRECACHE__', JSON.stringify(['./', ...list]))
        .replace('__VERSION__', version);
      fs.writeFileSync(swPath, src);
    },
  };
}

export default defineConfig({
  plugins: [react(), swPrecache()],
  base: './',
  build: { target: 'es2020', sourcemap: false },
  test: { environment: 'jsdom' },
} as never);
