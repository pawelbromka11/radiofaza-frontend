import react from '@vitejs/plugin-react';
import { defineConfig } from 'vitest/config';

export default defineConfig({
  base: '/react/',
  plugins: [react()],
  server: {
    fs: { allow: ['..'] },
    // The API sends no CORS headers; on radiofaza.pl it is same-origin.
    proxy: { '/api.php': { target: 'https://radiofaza.pl', changeOrigin: true } },
  },
  test: { environment: 'jsdom' },
});
