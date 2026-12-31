import { existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwind from '@astrojs/tailwind';

function readRootEnv(envPath) {
  const out = {};
  if (!existsSync(envPath)) return out;
  for (const raw of readFileSync(envPath, 'utf8').split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith('#')) continue;
    const eq = line.indexOf('=');
    if (eq === -1) continue;
    out[line.slice(0, eq).trim()] = line.slice(eq + 1).trim().replace(/^["']|["']$/g, '');
  }
  return out;
}

const rootEnv = readRootEnv(fileURLToPath(new URL('../../.env', import.meta.url)));
const apiTarget = (
  process.env.VITE_API_URL ||
  process.env.PUBLIC_API_URL ||
  rootEnv.VITE_API_URL ||
  rootEnv.PUBLIC_API_URL ||
  'http://localhost:8787'
).replace(/\/+$/, '');

export default defineConfig({
  server: {
    port: 4321,
  },
  vite: {
    envDir: '../../',
    optimizeDeps: {
      include: ['fabric', 'lucide-react'],
    },
    server: {
      proxy: {
        '/admin': {
          target: 'http://localhost:5173',
          changeOrigin: true,
          ws: true,
        },
        '/api': {
          target: apiTarget,
          changeOrigin: true,
          secure: true,
        },
      },
    },
  },
  integrations: [react(), tailwind()],
});
