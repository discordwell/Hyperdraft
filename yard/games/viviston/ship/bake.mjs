// The pictures of the parts, the people's growths and the arms, taken of the ship itself: one small webp for each.
//   node bake.mjs                    all of them
//   node bake.mjs palm frontDoor     only these
// They go to ../art/part/<card>.webp (and <card>-own.webp, <card>-metal.webp for the two ways of growing further), ../art/person/<id>.webp, ../art/arm/<kind>.webp; and
// ../art/ship/start.webp is all of her as she sets out, with nothing behind her (`node bake.mjs start`).
// CHROME names the browser, PAGES how many pages work at once. Needs no graphics card.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), art = resolve(here, '../art'), store = resolve(here, '../../../node_modules/.pnpm');
const W = 640, H = 520, MOST = 40 * 1024, only = process.argv.slice(2);
const kit = readdirSync(store).filter((d) => d.startsWith('playwright-core@')).sort().at(-1);
const { chromium } = createRequire(join(store, kit, 'node_modules/playwright-core/package.json'))('playwright-core');

const dist = mkdtempSync(join(tmpdir(), 'ship-bake-'));
execFileSync('node', [join(here, 'build.mjs'), '--out', dist], { stdio: 'ignore' });
const types = { '.html': 'text/html', '.js': 'text/javascript' };
const server = createServer((q, r) => { const f = join(dist, decodeURIComponent(q.url.split('?')[0])); if (!existsSync(f)) { r.writeHead(404); r.end(); return; } r.writeHead(200, { 'content-type': types[extname(f)] ?? 'application/octet-stream' }); r.end(readFileSync(f)); });
await new Promise((done) => server.listen(0, '127.0.0.1', done));
const browser = await chromium.launch({ executablePath: process.env.CHROME ?? '/usr/bin/google-chrome', args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader', '--no-sandbox', '--ignore-gpu-blocklist'] });
const open = async () => {
  const page = await browser.newPage({ viewport: { width: 400, height: 300 } });
  page.on('pageerror', (e) => console.log('error', e.message));
  await page.goto(`http://127.0.0.1:${server.address().port}/bench.html?still&bare&n=0`); await page.evaluate(() => window.ready);
  return page;
};
const first = await open(), names = await first.evaluate(() => ({ things: Object.keys(window.THINGS), folk: Object.keys(window.FOLK), arms: window.ARMS_OF_HER }));
const jobs = [
  ...names.things.flatMap((id) => [['part', id, ''], ['part', id, 'own'], ['part', id, 'metal']]),
  ...names.folk.filter((id) => !names.arms.includes(id)).map((id) => ['person', id, '']), ...names.arms.map((id) => ['arm', id, '']),
  ['ship', 'start', ''],
].filter(([, id]) => only.length === 0 || only.includes(id));
for (const d of ['part', 'person', 'arm', 'ship']) mkdirSync(join(art, d), { recursive: true });

let bytes = 0, done = 0, heavy = 0;
const work = async (page) => {
  for (let j = jobs.shift(); j; j = jobs.shift()) {
    const [where, id, way] = j;
    const data = await page.evaluate(async ([where, id, way, W, H, MOST]) => {
      if (where === 'ship') {
        const image = new Image(); image.src = await window.ship.still(window.start, { from: 'side' }, 2800, 1040); await image.decode();
        const c = document.createElement('canvas'); c.width = 1400; c.height = 520; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(image, 0, 0, 1400, 520); return c.toDataURL('image/webp', 0.86);
      }
      const part = { id: where === 'arm' ? 'arm:0' : where === 'person' ? `person:${id}` : 'one', what: id, kind: 'gland', ...(where === 'arm' ? { size: 1.3, at: 0.45, around: 1.45 } : where === 'person' ? { size: 0.8 } : { size: 1.6, at: 0.47 }), ...(way ? { way, level: 1 } : {}) };
      const image = new Image(); image.src = await window.ship.still([part], { from: 'close', part: part.id, bare: true }, W * 2, H * 2); await image.decode();
      const c = document.createElement('canvas'); c.width = W; c.height = H; const x = c.getContext('2d');
      const ground = x.createRadialGradient(W * 0.5, H * 0.46, 0, W * 0.5, H * 0.5, W * 0.68); ground.addColorStop(0, '#4d7078'); ground.addColorStop(0.45, '#2c4650'); ground.addColorStop(1, '#101b22');
      x.fillStyle = ground; x.fillRect(0, 0, W, H); x.imageSmoothingQuality = 'high'; x.drawImage(image, 0, 0, W, H);
      for (let q = 0.86; ; q -= 0.05) { const u = c.toDataURL('image/webp', q); if ((u.length - 23) * 0.75 < MOST || q < 0.4) return u; }
    }, [where, id, way, W, H, MOST]);
    const b = Buffer.from(data.slice(data.indexOf(',') + 1), 'base64'); writeFileSync(join(art, where, `${id}${way ? `-${way}` : ''}.webp`), b);
    bytes += b.length; done++; if (b.length > MOST && where !== 'ship') { heavy++; console.log(`over the limit: ${where}/${id} ${way} ${b.length}`); }
  }
};
const pages = [first]; while (pages.length < Number(process.env.PAGES ?? 4)) pages.push(await open());
await Promise.all(pages.map(work));
console.log(`${done} pictures, ${Math.round(bytes / 1024)} KB in all, ${heavy} over ${MOST / 1024} KB`);
await browser.close(); server.close(); rmSync(dist, { recursive: true });
