import { defineConfig, type Plugin } from 'vite'
import react from '@vitejs/plugin-react'
import path from 'path'

const backendTarget = process.env.VITE_BACKEND_TARGET ?? 'http://localhost:8030'

/**
 * The styles that all card games share lie in the page's first file, so they stand before those of any game, which win where both weigh the same.
 * From another file they come before or after a game's by what the page happened to fetch first (2026-12-27: a door opened by its address had
 * Undo under the big button and no hand, in all twelve games; from the shelf all was well). No test sees that: it is so only in what was built.
 */
const frameFirst: Plugin = {
  name: 'frame-first',
  generateBundle(_, bundle) {
    const first = Object.values(bundle).flatMap((part) => (part.type === 'chunk' && part.isEntry ? part.moduleIds : []))
    const gone = ['src/table/table.css', 'src/table/kit/kit.css'].filter((file) => !first.some((id) => id.endsWith(file)))
    if (gone.length > 0) this.error(`${gone.join(' and ')} must be imported by src/main.tsx: in a file of their own they can come after a game's styles`)
  },
}

// https://vitejs.dev/config/
export default defineConfig({
  plugins: [react(), frameFirst],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@kit': path.resolve(__dirname, './src/wiki/kit'),
    },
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
