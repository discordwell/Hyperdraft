import { createRequire } from 'node:module'; import { chromium } from '~/tools/node_modules/playwright/index.mjs'; import http from 'node:http'; import { mkdirSync, rmSync, readFileSync, writeFileSync } from 'node:fs';
const req = createRequire('~/wt/minecraft/frontend/package.json'); const vite = req.resolve('vite'); const { build } = createRequire(vite)('esbuild');
const S = '~/wt/minecraft/frontend/src/table/games/minecraft/scene/';
await build({ entryPoints: ['/tmp/mclook/blows.ts'], bundle: true, format: 'esm', outfile: '/tmp/mclook/out/blows.js', define: { 'import.meta.url': 'location.href' }, logLevel: 'error' });
await build({ entryPoints: [S + 'light.worker.js'], bundle: true, format: 'esm', outfile: '/tmp/mclook/out/light.worker.js', logLevel: 'error' });
const srv = http.createServer((q, r) => { if (q.url === '/') { r.setHeader('content-type', 'text/html'); r.end('<body style="margin:0;background:#58b3d2"><script type=module src=/blows.js></script>'); } else { r.setHeader('content-type', 'text/javascript'); try { r.end(readFileSync('/tmp/mclook/out' + q.url)); } catch { r.statusCode = 404; r.end(); } } }).listen(8313);
const [,, size, time, out, foe, times, ...names] = process.argv; const [w, h] = size === 'phone' ? [390, 799] : [1300, 670];
const b = await chromium.launch({ args: ['--disable-gpu'] }); const p = await b.newPage({ viewport: { width: w, height: h } }); p.on('pageerror', (e) => console.log(String(e))); p.on('console', (m) => m.type() === 'error' && console.log(m.text()));
await p.goto('http://127.0.0.1:8313/'); await p.waitForFunction(() => window.go);
await p.evaluate(([w, h, time, list, foe]) => window.go(w, h, time, list, foe), [w, h, time, names.map((n) => [n.replace('+', ''), n.endsWith('+') ? ['Flies'] : []]), foe]);
mkdirSync('shots', { recursive: true }); let was = 0;
await p.evaluate(() => { if (window.which === 'you') window.you(); else window.hit(); });
for (const t of times.split(',').map(Number)) { await p.evaluate((d) => window.at(d), t - was); was = t; await p.screenshot({ path: `shots/${out}-${t}.png` }); }
await b.close(); srv.close();
