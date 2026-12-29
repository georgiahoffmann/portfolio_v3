import { defineConfig } from 'vite';
import { resolve } from 'node:path';
import { readdirSync, rmSync } from 'node:fs';

const DRAFTS = ['nido', 'zeni', 'pielli'];
const showDrafts = process.env.DRAFTS === '1';
const pages = ['index', 'honda', ...(showDrafts ? DRAFTS : [])];

const dropDraftAssets = {
  name: 'drop-draft-assets',
  apply: 'build',
  closeBundle() {
    if (showDrafts) return;
    const out = this.environment.config.build.outDir;
    for (const dir of ['models', 'posters']) {
      const folder = resolve(import.meta.dirname, out, dir);
      let files = [];
      try { files = readdirSync(folder); } catch { continue; }
      for (const f of files) if (DRAFTS.some(d => f.startsWith(d))) rmSync(resolve(folder, f));
    }
  },
};

export default defineConfig({
  plugins: [dropDraftAssets],
  build: {
    target: 'es2020',
    chunkSizeWarningLimit: 750,
    rollupOptions: {
      input: Object.fromEntries(pages.map(p => [p === 'index' ? 'main' : p, resolve(import.meta.dirname, `${p}.html`)])),
    },
  },
});
