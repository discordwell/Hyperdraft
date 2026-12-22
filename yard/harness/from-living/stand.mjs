// node stand.mjs <yard> <site> <out-prefix> <state.json...>: opens the built game, puts each state in its save, continues it, takes a still. Prints every warning, error and missing file.
import { createServer } from 'node:http'; import { existsSync, readFileSync, statSync } from 'node:fs'; import { basename, extname, join } from 'node:path'; import { createRequire } from 'node:module';
const [YARD, SITE, OUT, ...STATES] = process.argv.slice(2);
const { chromium } = createRequire(join(YARD, 'node_modules/.pnpm/playwright-core@1.65.0/node_modules/playwright-core/package.json'))('playwright-core');
const T = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.woff2': 'font/woff2', '.webp': 'image/webp', '.png': 'image/png', '.json': 'application/json', '.svg': 'image/svg+xml' };
const srv = createServer((q, r) => { let f = join(SITE, decodeURIComponent(new URL(q.url, 'http://x').pathname)); if (existsSync(f) && statSync(f).isDirectory()) f = join(f, 'index.html'); if (!existsSync(f)) return void r.writeHead(404).end(); r.writeHead(200, { 'content-type': T[extname(f)] ?? 'application/octet-stream' }).end(readFileSync(f)); });
await new Promise((ok) => srv.listen(0, '127.0.0.1', ok)); const at = `http://127.0.0.1:${srv.address().port}/`;
const b = await chromium.launch({ executablePath: '/usr/bin/google-chrome', args: ['--no-sandbox', '--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--ignore-gpu-blocklist'] });
process.on('uncaughtException', async (e) => { console.log('ERROR ' + String(e).slice(0, 200)); await b.close().catch(() => {}); process.exit(1); }); process.on('unhandledRejection', (e) => { throw e; });
await Promise.all(STATES.map(async (file) => {
  const c = await b.newContext({ viewport: { width: 1728, height: 934 } }); const p = await c.newPage(); const said = new Set();
  p.on('console', (m) => { if (['warning', 'error'].includes(m.type()) && !/GPU stall|GL Driver|software WebGL/i.test(m.text())) said.add(m.type() + ': ' + m.text().slice(0, 220)); }); p.on('pageerror', (e) => said.add('ERROR ' + String(e).slice(0, 300))); p.on('response', (r) => r.status() > 399 && !r.url().endsWith('favicon.ico') && said.add(r.status() + ' ' + r.url().replace(at, '')));
  await p.goto(at + 'index.html?still'); await p.waitForFunction(() => [...document.querySelectorAll('button')].some((x) => x.textContent.trim().startsWith('Hard'))); await p.evaluate(() => [...document.querySelectorAll('button')].find((x) => x.textContent.trim().startsWith('Hard')).click()); await p.waitForFunction(() => localStorage.getItem('yard.viviston.save') !== null, null, { timeout: 30000 });
  await p.goto(at + 'build.json'); await p.evaluate((st) => { const k = 'yard.viviston.save', e = JSON.parse(localStorage.getItem(k)); e.state = st; e.rec = null; delete e.undo; localStorage.setItem(k, JSON.stringify(e)); }, JSON.parse(readFileSync(file, 'utf8')));
  await p.goto(at + 'index.html?still'); await p.waitForSelector('[data-control=continue]'); await p.evaluate(() => document.querySelector('[data-control=continue]').click()); await p.waitForSelector('[data-her=here]', { timeout: 45000 }).catch(() => said.add('her body did not come in 45 s')); await p.waitForTimeout(4000);
  const arms = await p.evaluate(() => [...document.querySelectorAll('canvas')].map((x) => x.className).join(' ')); await p.screenshot({ path: `${OUT}-${basename(file, '.json')}.png`, timeout: 60000 });
  console.log(`still ${basename(file)}: canvases ${arms}; ${said.size ? [...said].join(' | ') : 'nothing said'}`); await c.close();
})); await b.close(); srv.close();
