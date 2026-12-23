// Builds the bench of the open spine by itself: node build.mjs [--out DIR] [--serve PORT]. Uses the shell's vite and three.
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), shell = join(here, '../../../packages/shell'), req = createRequire(join(shell, 'package.json'));
const vite = await import(pathToFileURL(join(dirname(req.resolve('vite/package.json')), 'dist/node/index.js')).href);
const arg = (n) => { const i = process.argv.indexOf(n); return i < 0 ? undefined : process.argv[i + 1]; };
const base = { configFile: false, root: here, base: './', resolve: { alias: { three: join(shell, 'node_modules/three/build/three.module.js') } }, worker: { format: 'es' }, logLevel: 'warn' };
if (arg('--serve')) { const s = await vite.createServer({ ...base, cacheDir: join(arg('--cache') ?? join(here, 'dist'), '.vite'), server: { port: Number(arg('--serve')), strictPort: true, hmr: false, watch: null, fs: { allow: [join(here, '../../..')] } } }); await s.listen(); console.log('serving', arg('--serve')); }
else { await vite.build({ ...base, build: { outDir: arg('--out') ?? join(here, 'dist'), emptyOutDir: true, target: 'es2023', rollupOptions: { input: join(here, 'spine.html') } } }); console.log('built'); }
