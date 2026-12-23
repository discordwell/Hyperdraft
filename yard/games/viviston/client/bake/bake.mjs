// The small pictures of her, taken of the body behind the seam (`client/ship.ts`), whichever that is: the hands on the cards, her special arms, what she took off their ships (cards and wrecks), her containers, all of her for the last page and for the chart, and her sign in the bar.
//   node bake.mjs                       all of them, into games/viviston/baked/, which git does not know
//   node bake.mjs --query her=painted   of the body that this address asks for
//   node bake.mjs palm crane start      only those whose name has this in it
//   --out DIR                           somewhere else
// The body in `ship/` has a baker of its own (`ship/bake.mjs`): of that one these pages get her hands and all of her, but no single part.
// In that folder each file has the place it has in the game: `cp -r baked/art baked/client .` puts them there. CHROME names the browser, PAGES how many pages work at once. Needs no graphics card.
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), game = resolve(here, '../..'), yard = resolve(game, '../..'), shell = join(yard, 'packages/shell'), args = process.argv.slice(2);
const option = (name, or) => { const i = args.indexOf(name); return i < 0 ? or : args.splice(i, 2)[1]; }, out = resolve(option('--out', join(game, 'baked'))), query = option('--query', ''), t0 = Date.now();
const req = createRequire(join(shell, 'package.json')), vite = await import(pathToFileURL(join(dirname(req.resolve('vite/package.json')), 'dist/node/index.js')).href), store = join(yard, 'node_modules/.pnpm');
const { chromium } = createRequire(join(store, readdirSync(store).filter((d) => d.startsWith('playwright-core@')).sort().at(-1), 'node_modules/playwright-core/package.json'))('playwright-core');

const dist = mkdtempSync(join(tmpdir(), 'her-bake-')); const failed = new Map(); let server, browser, bad = 0, bytes = 0, done = 0;
try {
  await vite.build({ configFile: false, root: here, base: './', logLevel: 'error', resolve: { alias: { three: join(shell, 'node_modules/three/build/three.module.js') } }, worker: { format: 'es' }, build: { outDir: dist, emptyOutDir: true, target: 'es2023', rollupOptions: { input: join(here, 'bench.html') } } });
  const types = { '.html': 'text/html', '.js': 'text/javascript', '.webp': 'image/webp', '.svg': 'image/svg+xml', '.css': 'text/css' };
  server = createServer((q, r) => { const f = join(dist, decodeURIComponent(q.url.split('?')[0])); if (!existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[extname(f)] ?? 'application/octet-stream' }); r.end(readFileSync(f)); }); await new Promise((ok) => server.listen(0, '127.0.0.1', ok));
  browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox', '--ignore-gpu-blocklist'] });
  const open = async () => { const p = await browser.newPage({ viewport: { width: 960, height: 780 }, deviceScaleFactor: 1.5 }); p.setDefaultTimeout(240000); p.on('pageerror', (e) => console.log('error', e.message)); await p.goto(`http://127.0.0.1:${server.address().port}/bench.html?${query}`); await p.waitForFunction(() => window.ready === true); return p; };
  const first = await open(), all = await first.evaluate(() => window.pictures), jobs = all.filter((f) => args.length === 0 || args.some((a) => f.includes(a)));
  const work = async (p) => { for (let f = jobs.shift(); f; f = jobs.shift()) { try { const made = await p.evaluate((f) => window.bake(f), f), b = made.startsWith('data:') ? Buffer.from(made.slice(made.indexOf(',') + 1), 'base64') : Buffer.from(made); mkdirSync(dirname(join(out, f)), { recursive: true }); writeFileSync(join(out, f), b); bytes += b.length; done++; } catch (e) { bad++; const why = String(e.message).split('\n')[0]; failed.set(why, [...(failed.get(why) ?? []), f]); if (!browser.isConnected()) jobs.length = 0; } } };
  const pages = [first]; while (pages.length < Math.min(jobs.length, Number(process.env.PAGES ?? 3))) pages.push(await open()); await Promise.all(pages.map(work));
  for (const [why, files] of failed) console.log(`NOT MADE, ${why}: ${files.join(' ')}`);
  // Whatever the game has a picture of today and this body gives none for keeps its old look.
  if (args.length === 0 && browser.isConnected()) { const has = ['art/part', 'art/arm', 'art/ship', 'client/art/box', 'client/art/organ'].flatMap((d) => readdirSync(join(game, d)).filter((f) => f.endsWith('.webp')).map((f) => `${d}/${f}`)), left = has.filter((f) => !existsSync(join(out, f))); console.log(left.length === 0 ? 'every picture of her that the game has is there' : `no new picture for ${left.join(' ')}`); }
  console.log(`${done} pictures, ${Math.round(bytes / 1024)} KB, ${bad} not made, ${Math.round((Date.now() - t0) / 1000)} s, in ${out}`);
} finally { await browser?.close(); server?.close(); rmSync(dist, { recursive: true, force: true }); }
process.exitCode = bad > 0 ? 1 : 0;
