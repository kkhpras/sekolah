import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Vite dev server on 5173; proxy /api -> the Express backend on 5000
// so the frontend only uses relative URLs (no CORS needed in the browser).
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
    host: true,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});
