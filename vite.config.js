import { resolve } from 'node:path';
import { defineConfig } from 'vite';

// base para GitHub Pages: https://tatishernandez.github.io/cartilla/
// Dos páginas: la cartilla (/) y el juego (/juego/).
export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/cartilla/' : '/',
  build: {
    rollupOptions: {
      input: {
        cartilla: resolve(import.meta.dirname, 'index.html'),
        juego: resolve(import.meta.dirname, 'juego/index.html'),
      },
    },
  },
});
