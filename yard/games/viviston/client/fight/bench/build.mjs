// node build.mjs --out DIR: the board alone, on the toy's rules. Uses the shell's vite.
import { createRequire } from 'node:module';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
const here = dirname(fileURLToPath(import.meta.url)), shell = join(here, '../../../../../packages/shell'), req = createRequire(join(shell, 'package.json'));
const vite = await import(pathToFileURL(join(dirname(req.resolve('vite/package.json')), 'dist/node/index.js')).href);
const out = process.argv[process.argv.indexOf('--out') + 1];
await vite.build({ configFile: false, root: here, base: './', resolve: { alias: { three: join(shell, 'node_modules/three/build/three.module.js'), react: join(shell, 'node_modules/react'), 'react-dom': join(shell, 'node_modules/react-dom') } }, worker: { format: 'es' }, logLevel: 'warn', build: { minify: !process.argv.includes('--plain'), outDir: out, emptyOutDir: true, target: 'es2023', rollupOptions: { input: join(here, 'index.html') } } });
console.log('built', out);
