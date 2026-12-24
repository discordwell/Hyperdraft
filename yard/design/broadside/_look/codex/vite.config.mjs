import { defineConfig } from '../../../../packages/shell/node_modules/vite/dist/node/index.js'
import { resolve } from 'node:path'
export default defineConfig({ root: '.', base: './', build: { outDir: 'dist', emptyOutDir: true, assetsInlineLimit: 100000000, rollupOptions: { input: resolve('index.html') }, minify: 'esbuild' } })
