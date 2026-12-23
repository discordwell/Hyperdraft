// The pictures of the parts and the arms, taken of the ship itself, nothing behind them: one small webp for each.
//   node bake.mjs                    all of them
//   node bake.mjs palm hullIron      only these
// They go to ../art/part/<card>.webp (and <card>-own.webp, <card>-metal.webp for the two ways of growing further), ../art/arm/<kind>.webp; and
// ../art/ship/start.webp is all of her as she sets out, with nothing behind her (`node bake.mjs start`).
//   node bake.mjs organ <folder> [ids]   what she took off their ships, each by itself on nothing with the flesh that holds it, as <folder>/organ/<card>.png:
//                                        `node client/art/bring.mjs <folder> organ` puts them where the paintings of parts are. The Tether, which is never on her, goes
//                                        to <folder>/craft/cable.webp: `node ship-painted/craft.mjs <folder> cable`
//   node bake.mjs box                one of her containers in each of the six paints they have, as ../client/art/box/<number of the paint>.webp: what a hand holds in a fight
//   node bake.mjs skin <folder>      a length of a limb of hers as <folder>/webp/hand/arm-pale.webp: the arms of the fight wear it (`node ship-painted/prep.mjs <folder> arm-pale`)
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
const jobs = only[0] === 'skin' ? [['skin', only[1], '']] : only[0] === 'box' ? [0, 1, 2, 3, 4, 5].map((n) => ['box', n, '']) : organs !== null ? names.taken.map((id) => ['organ', id, '']).filter(([, id]) => only.length === 0 || only.includes(id)) : [
  ...names.things.filter((id) => !names.taken.includes(id)).flatMap((id) => [['part', id, ''], ['part', id, 'own'], ['part', id, 'metal']]),
  ...names.arms.map((id) => ['arm', id, '']),
  ['ship', 'start', ''],
].filter(([, id]) => only.length === 0 || only.includes(id));
if (only[0] === 'skin') mkdirSync(join(only[1], 'webp/hand'), { recursive: true }); else if (only[0] === 'box') mkdirSync(join(here, '../client/art/box'), { recursive: true }); else if (organs !== null) mkdirSync(join(organs, 'organ'), { recursive: true }); else for (const d of ['part', 'arm', 'ship']) mkdirSync(join(art, d), { recursive: true });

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
    if (where === 'skin') {
      const data = await page.evaluate(async () => {
        // it lies the way the light falls, so that the light is the same on both its sides; the picture is turned level again. A line lies on the limb of 0.56, `up` above its skin.
        const lie = (a, n, q) => [a * 0.58 - q * 0.76 - n * 0.33, n * 0.8 + a * 0.52, a * 0.68 + q * 0.65 - n * 0.38];
        const line = (from, to, s, up, w, k, wave, at) => (t) => t.tube(Array.from({ length: 13 }, (_, i) => { const f = from + ((to - from) * i) / 12, q = s + Math.sin(f * 1.1 + at) * wave; return lie(f, 1 + Math.sqrt(0.3136 - q * q) + up, q); }), Array.from({ length: 13 }, (_, i) => w * (0.35 + 0.65 * Math.sin((i / 12) * 3.14) ** 0.5)), { is: 'skin', k, u0: 0.3, u1: 0.3 });
        window.THINGS.forearm = { metal: true, at: [0.47, 1.4], look: { c: [0, 1.4, 0], r: 2.6 }, draw: (t) => {
          t.tube([lie(-3.4, 1, 0), lie(0, 1, 0), lie(3.4, 1, 0)], [0.56, 0.56, 0.56], { is: 'skin', u0: 0.3, u1: 0.3 });
          for (const l of [line(-3.4, 1.4, -0.22, -0.125, 0.17, 0.16, 0.07, 0.3), line(-1.8, 3.4, 0.04, -0.120, 0.16, 0.16, 0.09, 1.9), line(-3.4, 2.4, 0.30, -0.115, 0.15, 0.16, 0.06, 3.7), line(0.0, 3.4, -0.34, -0.110, 0.14, 0.16, 0.05, 5.0),
            line(-2.9, 1.6, -0.10, 0.035, 0.040, 0.06, 0.13, 2.2), line(-0.8, 2.9, 0.12, 0.035, 0.036, 0.06, 0.12, 0.8), line(-2.2, 0.9, 0.22, 0.030, 0.034, 0.06, 0.10, 4.4), line(0.6, 3.2, -0.24, 0.032, 0.034, 0.06, 0.09, 1.2)]) l(t);
        } };
        const u = await window.ship.still([{ id: 'one', what: 'forearm', kind: 'gland', size: 1.6 }], { from: 'close', part: 'one', bare: true, alone: 'only', turn: -0.4, zoom: 1 }, 1800, 1800);
        const image = new Image(); image.src = u; await image.decode(); const c = document.createElement('canvas'); c.width = 1500; c.height = 900; const x = c.getContext('2d'); x.translate(750, 450); x.rotate(-0.96); x.drawImage(image, -900, -900); return c.toDataURL('image/webp', 0.96);
      });
      writeFileSync(join(id, 'webp/hand/arm-pale.webp'), Buffer.from(data.slice(data.indexOf(',') + 1), 'base64')); done++; continue;
    }
    if (where === 'box') { // the first six berths have the six paints, one each
      const data = await page.evaluate(async (n) => {
        const image = new Image(); image.src = await window.ship.still([{ id: 'one', kind: 'container', origin: 'cargo', at: 0.17 + (0.66 * (n + 0.5)) / 16, around: 0 }], { from: 'close', part: 'one', bare: true, alone: 'only', turn: -0.12 }, 960, 720); await image.decode();
        const c = document.createElement('canvas'), x = c.getContext('2d', { willReadFrequently: true }); c.width = 960; c.height = 720; x.drawImage(image, 0, 0); const px = x.getImageData(0, 0, 960, 720).data; let [l, t, r, b] = [960, 720, 0, 0];
        for (let v = 0; v < 720; v++) for (let u = 0; u < 960; u++) if (px[(v * 960 + u) * 4 + 3] > 127) { l = Math.min(l, u); r = Math.max(r, u + 1); t = Math.min(t, v); b = Math.max(b, v + 1); }
        c.width = 320; c.height = Math.round((320 * (b - t)) / (r - l)); x.imageSmoothingQuality = 'high'; x.drawImage(image, l, t, r - l, b - t, 0, 0, c.width, c.height); return c.toDataURL('image/webp', 0.86);
      }, id);
      const b = Buffer.from(data.slice(data.indexOf(',') + 1), 'base64'); writeFileSync(join(here, `../client/art/box/${id}.webp`), b); bytes += b.length; done++; continue;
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
