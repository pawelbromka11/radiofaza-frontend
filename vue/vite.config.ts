import vue from '@vitejs/plugin-vue';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: '/vue/',
  plugins: [vue()],
  server: {
    fs: { allow: ['..'] },
    // The API sends no CORS headers; on radiofaza.pl it is same-origin.
    proxy: { '/api.php': { target: 'https://radiofaza.pl', changeOrigin: true } },
  },
  test: { environment: 'jsdom' },
});
