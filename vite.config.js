import { defineConfig } from 'vite';
import { resolve } from 'node:path';

// Multi-page: cada HTML é uma entrada. Os scripts legados (public/legacy)
// continuam como scripts clássicos até serem migrados para src/.
export default defineConfig({
  build: {
    target: 'es2020',
    // O chunk do three.js (~650 KB, ~165 KB gzip) é esperado: entra só por
    // import dinâmico nas páginas de produto, nunca no carregamento inicial.
    chunkSizeWarningLimit: 700,
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        honda: resolve(import.meta.dirname, 'honda.html'),
        nido: resolve(import.meta.dirname, 'nido.html'),
      },
    },
  },
});
