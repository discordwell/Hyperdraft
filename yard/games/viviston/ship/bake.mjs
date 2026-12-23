// The pictures of the parts and the arms, taken of the ship itself, nothing behind them: one small webp for each.
//   node bake.mjs                    all of them
//   node bake.mjs palm hullIron      only these
// They go to ../art/part/<card>.webp (and <card>-own.webp, <card>-metal.webp for the two ways of growing further), ../art/arm/<kind>.webp; and
// ../art/ship/start.webp is all of her as she sets out, with nothing behind her (`node bake.mjs start`).
//   node bake.mjs organ <folder> [ids]   what she took off their ships, each by itself on nothing with the flesh that holds it, as <folder>/organ/<card>.png:
//                                        `node client/art/bring.mjs <folder> organ` puts them where the paintings of parts are. The Tether, which is never on her, goes
//                                        to <folder>/craft/cable.webp: `node ship-painted/craft.mjs <folder> cable`
// CHROME names the browser, PAGES how many pages work at once. Needs no graphics card.
import { execFileSync } from 'node:child_process';
import { mkdirSync, mkdtempSync, readFileSync, readdirSync, rmSync, writeFileSync, existsSync } from 'node:fs';
import { createServer } from 'node:http';
import { createRequire } from 'node:module';
import { tmpdir } from 'node:os';
import { dirname, extname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const here = dirname(fileURLToPath(import.meta.url)), art = resolve(here, '../art'), store = resolve(here, '../../../node_modules/.pnpm');
const W = 640, H = 520, MOST = 40 * 1024, organs = process.argv[2] === 'organ' ? process.argv[3] : null, only = process.argv.slice(organs === null ? 2 : 4);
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
const first = await open(), names = await first.evaluate(() => ({ things: Object.keys(window.THINGS), taken: Object.keys(window.THINGS).filter((id) => window.THINGS[id].metal), arms: window.ARMS_OF_HER }));
/** Turned a little towards the eye, what is long and thin: from straight beside it, it would be a line. */
const TURN = { longNose: 0.8, looseOne: 0.55, goodSilver: 0.25, somebodysAnchor: 0.15, bigLoudOne: -0.5, hatStand: -0.4 };
const jobs = organs !== null ? names.taken.map((id) => ['organ', id, '']).filter(([, id]) => only.length === 0 || only.includes(id)) : [
  ...names.things.filter((id) => !names.taken.includes(id)).flatMap((id) => [['part', id, ''], ['part', id, 'own'], ['part', id, 'metal']]),
  ...names.arms.map((id) => ['arm', id, '']),
  ['ship', 'start', ''],
].filter(([, id]) => only.length === 0 || only.includes(id));
if (organs !== null) mkdirSync(join(organs, 'organ'), { recursive: true }); else for (const d of ['part', 'arm', 'ship']) mkdirSync(join(art, d), { recursive: true });

let bytes = 0, done = 0, heavy = 0;
const work = async (page) => {
  for (let j = jobs.shift(); j; j = jobs.shift()) {
    const [where, id, way] = j;
    if (where === 'organ') {
      const data = await page.evaluate(async ([id, turn, theirs]) => {
        const u = await window.ship.still([{ id: 'one', what: id, kind: 'gland', size: 1.6, ...(theirs ? {} : { at: 0.47 }) }], { from: 'close', part: 'one', bare: true, alone: theirs ? 'only' : true, zoom: 0.84, turn }, 1800, 1560); if (!theirs) return u;
        const image = new Image(); image.src = u; await image.decode(); const c = document.createElement('canvas'); c.width = 1800; c.height = 1560; c.getContext('2d').drawImage(image, 0, 0); return c.toDataURL('image/webp', 0.96);
      }, [id, TURN[id] ?? 0, id === 'tether']);
      if (id === 'tether') { mkdirSync(join(organs, 'craft'), { recursive: true }); writeFileSync(join(organs, 'craft/cable.webp'), Buffer.from(data.slice(data.indexOf(',') + 1), 'base64')); done++; continue; }
      writeFileSync(join(organs, 'organ', `${id}.png`), Buffer.from(data.slice(data.indexOf(',') + 1), 'base64')); done++; continue;
    }
    const data = await page.evaluate(async ([where, id, way, W, H, MOST, turn]) => {
      if (where === 'ship') {
        const image = new Image(); image.src = await window.ship.still(window.start, { from: 'side' }, 2800, 1040); await image.decode();
        const c = document.createElement('canvas'); c.width = 1400; c.height = 520; const x = c.getContext('2d'); x.imageSmoothingQuality = 'high'; x.drawImage(image, 0, 0, 1400, 520); return c.toDataURL('image/webp', 0.86);
      }
      const part = { id: where === 'arm' ? 'arm:0' : 'one', what: id, kind: 'gland', ...(where === 'arm' ? { size: 1.3, at: 0.45, around: 1.45 } : { size: 1.6, ...(id === 'seam' || id === 'pouch' ? {} : { at: 0.47 }) }), ...(way ? { way, level: 1 } : {}) };
      // a part stands on nothing, as large as its picture lets it be: what is empty round it is cut away
      const image = new Image(); image.src = await window.ship.still([part], { from: 'close', part: part.id, bare: true, ...(where === 'part' ? { alone: true, zoom: 0.84, turn } : {}) }, W * 2, H * 2); await image.decode();
      const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }), fit = [0, 0, W * 2, H * 2];
      if (where === 'part') {
        c.width = W * 2; c.height = H * 2; x.drawImage(image, 0, 0); const px = x.getImageData(0, 0, W * 2, H * 2).data; let [l, t, r, b] = [W * 2, H * 2, 0, 0];
        for (let v = 0; v < H * 2; v++) for (let u = 0; u < W * 2; u++) if (px[(v * W * 2 + u) * 4 + 3] > 127) { l = Math.min(l, u); r = Math.max(r, u + 1); t = Math.min(t, v); b = Math.max(b, v + 1); }
        fit.splice(0, 4, l, t, r - l, b - t);
      }
      const k = Math.min(W / fit[2], H / fit[3], 1); c.width = Math.round(fit[2] * k); c.height = Math.round(fit[3] * k);
      x.imageSmoothingQuality = 'high'; x.drawImage(image, ...fit, 0, 0, c.width, c.height);
      for (let q = 0.86; ; q -= 0.05) { const u = c.toDataURL('image/webp', q); if ((u.length - 23) * 0.75 < MOST || q < 0.4) return u; }
    }, [where, id, way, W, H, MOST, TURN[id] ?? 0]);
    const b = Buffer.from(data.slice(data.indexOf(',') + 1), 'base64'); writeFileSync(join(art, where, `${id}${way ? `-${way}` : ''}.webp`), b);
    bytes += b.length; done++; if (b.length > MOST && where !== 'ship') { heavy++; console.log(`over the limit: ${where}/${id} ${way} ${b.length}`); }
  }
};
const pages = [first]; while (pages.length < Number(process.env.PAGES ?? 4)) pages.push(await open());
await Promise.all(pages.map(work));
console.log(`${done} pictures, ${Math.round(bytes / 1024)} KB in all, ${heavy} over ${MOST / 1024} KB`);
await browser.close(); server.close(); rmSync(dist, { recursive: true });
