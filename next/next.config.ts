import path from 'node:path';
import type { NextConfig } from 'next';
import { PHASE_DEVELOPMENT_SERVER } from 'next/constants';

export default function config(phase: string): NextConfig {
  const base: NextConfig = {
    basePath: '/next',
    trailingSlash: true,
    // shared/ lives one level up.
    turbopack: { root: path.join(__dirname, '..') },
  };

  // Static export for plain hosting. Rewrites do not exist in an export, so the
  // API proxy (no CORS headers there) is for the dev server only.
  if (phase !== PHASE_DEVELOPMENT_SERVER) return { ...base, output: 'export' };

  return {
    ...base,
    rewrites: async () => [
      { source: '/api.php', destination: 'https://radiofaza.pl/api.php', basePath: false },
    ],
  };
}
