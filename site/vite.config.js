import { defineConfig } from 'vite';

export default defineConfig({
  base: '/astrology-skill/',
  build: {
    outDir: 'dist',
    assetsInlineLimit: 0,
  },
});
