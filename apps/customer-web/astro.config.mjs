import { defineConfig } from 'astro/config';
import react from '@astrojs/react';
import tailwind from '@astrojs/tailwind';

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
      },
    },
  },
  integrations: [react(), tailwind()],
});
