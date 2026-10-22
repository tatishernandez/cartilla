import { defineConfig } from 'vite';

// base para GitHub Pages: https://tatishernandez.github.io/cartilla/
export default defineConfig({
  base: process.env.GITHUB_ACTIONS ? '/cartilla/' : '/',
});
