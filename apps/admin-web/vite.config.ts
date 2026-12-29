import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig(({ command }) => ({
  base: command === 'serve' ? '/admin/' : '/',
  envDir: '../../',
  plugins: [react()],
  server: {
    port: 5173,
  },
}));
