import { defineConfig } from 'vite';
import media from './build/media.js';

export default defineConfig({
  plugins: [media({ photoDirs: ['public/photos', 'public/images'], music: 'public/music/romantic.mp3' })],
  build: {
    target: ['es2020', 'safari14', 'chrome87'],
    // build/media.js copies public/ itself, so the full-size original photos never ship.
    copyPublicDir: false,
    modulePreload: { polyfill: false },
  },
  worker: { format: 'es' },
});
