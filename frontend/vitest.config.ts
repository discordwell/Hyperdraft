import { defineConfig } from 'vitest/config';
import react from '@vitejs/plugin-react';
import path from 'path';

export default defineConfig({
  plugins: [react()],
  assetsInclude: ['**/*.md', '**/*.py'], // a test globs them; without this `vitest related` reads them as code and stops
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
    dedupe: ['react', 'react-dom'], // the wiki's frame lies in `yard/`, above this folder, and has no React of its own
  },
  test: {
    environment: 'happy-dom',
    globals: true,
    include: ['src/**/*.test.{ts,tsx}'],
    setupFiles: ['./src/test/setup.ts'],
    testTimeout: 20_000, // a file's first drawing of a whole board took over five seconds on a full machine, twice (2026-12-22)
  },
});
