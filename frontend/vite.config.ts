import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

const backendTarget = process.env.VITE_BACKEND_TARGET ?? 'http://localhost:8030'

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
    dedupe: ['react', 'react-dom'], // the wiki's frame lies in `yard/`, above this folder, and has no React of its own
  },
  // Serve card art assets from project root
  publicDir: 'public',
  server: {
    port: 3000,
    proxy: {
      '/api': {
        target: backendTarget,
        changeOrigin: true,
      },
      // The roguelikes are their own static apps, served by the backend at /roguelike/<id>/
      // (src/server/roguelike.py). /roguelike alone is this app's shelf, so it is not proxied.
      '^/roguelike/[^/]+': {
        target: backendTarget,
        changeOrigin: true,
      },
      '/socket.io': {
        target: backendTarget,
        changeOrigin: true,
        ws: true,
      },
    },
    // Serve assets from project root for card art
    fs: {
      allow: ['..'],
    },
  },
  build: {
    rollupOptions: {
      output: {
        manualChunks(id) {
          // socket.io-client — bulky, used by all modes
          if (id.includes('node_modules/socket.io-client') || id.includes('node_modules/engine.io-client')) {
            return 'vendor-socketio';
          }
          // framer-motion — heavy animation lib used mainly by PKM/YGO
          if (id.includes('node_modules/framer-motion')) {
            return 'vendor-framer-motion';
          }
          // zustand — small but isolate for clarity
          if (id.includes('node_modules/zustand')) {
            return 'vendor-zustand';
          }
          // React core
          if (id.includes('node_modules/react-dom') || id.includes('node_modules/react/') || id.includes('node_modules/react-router')) {
            return 'vendor-react';
          }
        },
      },
    },
  },
})
