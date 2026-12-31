import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ command, mode }) => {
  const env = loadEnv(mode, '../../', '');
  const apiTarget = (env.VITE_API_URL || 'http://localhost:8787').replace(/\/+$/, '');

  return {
    base: command === 'serve' ? '/admin/' : '/',
    envDir: '../../',
    plugins: [react()],
    server: {
      port: 5173,
      proxy: {
        '/admin/__api': {
          target: apiTarget,
          changeOrigin: true,
          secure: true,
          rewrite: (path) => path.replace(/^\/admin\/__api/, ''),
        },
        '/api': {
          target: apiTarget,
          changeOrigin: true,
          secure: true,
        },
      },
    },
  };
});
