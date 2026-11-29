import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import tailwindcss from '@tailwindcss/vite';

// Dev server proxies /api to the Express API so the SPA stays same-origin
// in development (no CORS preflights). In production set VITE_API_URL to the
// deployed API origin, e.g. https://api.example.com/api/v1.
export default defineConfig({
  plugins: [react(), tailwindcss()],
  build: {
    rollupOptions: {
      output: {
        // Keep app code separate from long-lived vendor chunks for caching.
        manualChunks: {
          'react-vendor': ['react', 'react-dom', 'react-router-dom'],
          motion: ['framer-motion'],
          query: ['@tanstack/react-query'],
          axios: ['axios'],
        },
      },
    },
  },
  server: {
    // host: true also listens on the LAN so the site can be opened from a
    // phone on the same Wi-Fi (http://<pc-ip>:<port>). Dev-only setting.
    host: true,
    port: 5173,
    proxy: {
      '/api': {
        target: 'http://localhost:5000',
        changeOrigin: true,
      },
    },
  },
});