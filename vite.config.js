import { defineConfig } from 'vite';
import { resolve } from 'node:path';

// Multi-page: cada HTML é uma entrada. Os scripts legados (public/legacy)
// continuam como scripts clássicos até serem migrados para src/.
export default defineConfig({
  build: {
    target: 'es2020',
    rollupOptions: {
      input: {
        main: resolve(import.meta.dirname, 'index.html'),
        honda: resolve(import.meta.dirname, 'honda.html'),
      },
    },
  },
});
