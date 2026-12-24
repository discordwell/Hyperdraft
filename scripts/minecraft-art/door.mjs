/**
 * Paints what the game's door shows into frontend/public/minecraft/door: the empty land by day, at dusk and at night, in a wide window and on a
 * phone, and whoever leads a deck as they stand in that light, large and small. The land by day also stands on the table until the browser has
 * built and lit its own; ../land.webp is that one for a wide window in a smaller picture, which is there at once. The wide one
 * has more land beyond both bases. land-far*.webp, beside the game's code and part of it, are the land in large blocks, for the moment before.
 *   node scripts/minecraft-art/door.mjs [land|leaders] [desk|wide|phone]      (NODE_PATH: where `playwright` is found)
 */
import { createServer } from 'node:http';
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
const scene = join(root, 'frontend/src/table/games/minecraft/scene'), out = join(root, 'frontend/public/minecraft/door');
const { chromium } = createRequire(join(process.cwd(), 'x.js'))('playwright');
const { build } = createRequire(createRequire(join(root, 'frontend/package.json')).resolve('vite'))('esbuild');
const HOURS = ['day', 'dusk', 'night'], DECKS = ['builder', 'miner', 'raider', 'compleated', 'horrors'], only = process.argv[2], which1 = process.argv[3];
const LAND = { desk: 2, wide: 1.5, phone: 2 }, SIZES = { '': 400, '-large': 1100 }; // how fine, and how high

const bundle = async (o) => (await build({ bundle: true, format: 'esm', write: false, define: { 'import.meta.url': 'location.href' }, ...o })).outputFiles[0].text;
const page = await bundle({ stdin: { resolveDir: scene, loader: 'ts', contents: `
  import { Stage } from './stage'; import { PAINTED, placesOf } from './places';
  import { makePainter, camera } from './gl.js'; import { poseOf, lightsOf } from './folk.js'; import { hero } from './folk2.js'; import { SKY } from './sky.js'; import { mat } from './vox.js';
  const add = () => document.body.appendChild(document.createElement('canvas'));
  window.land = async (which, hour, dpr) => {
    const { w, h, block } = PAINTED[which], own = add(), stage = new Stage([document.createElement('canvas'), document.createElement('canvas')], own);
    own.style.cssText = 'position:fixed;left:0;top:0;width:' + w + 'px;height:' + h + 'px'; stage.dpr = dpr;
    stage.size(placesOf(w, h, block));
    await new Promise((whole) => { stage.onReady = whole; stage.show({ actors: [], hour, station: 1, fog: false, lamps: [], pools: [], eyes: [], caveLit: hour !== 'night', solid: [] }); });
    return { w, h };
  };
  let painter;
  window.leader = (deck, foe, hour, high) => {
    painter ??= makePainter(add());
    const fig = hero(deck, {}, foe), items = fig.items([0, 0, 0], foe ? -46 : 46, poseOf(fig, 'guard', 0), { rim: hour !== 'day' });
    const w = Math.round(high * 0.9), o = { target: [0, 0.8, 0], pitch: 20, dist: 14, px: high / 2.4, cx: 0, cy: 0, w, h: high }, foot = camera(o).project([0, 0, 0]);
    const cam = camera({ ...o, cx: w / 2 - foot[0], cy: high * 0.93 - foot[1] }), sky = { ...SKY[hour], hazeAmt: 0 }, rim = (high / 350) * sky.rimAmt;
    const picture = painter.portrait(items, cam, { sky, dpr: 1, shadowBox: { c: [0, 0.8, 0], r: 2.4 }, rim: rim ? { col: sky.rim, px: [Math.sign(sky.sunDir[0]) * rim, rim] } : undefined });
    const pen = picture.getContext('2d');
    if (sky.dark > 0.3) for (const { vox, M } of items) for (const eye of lightsOf(vox)) { // what shines by itself shines
      const at = mat.apply(M, eye.at.map((v) => v / 16)), [x, y] = cam.project(at), r = 0.13 * cam.scaleAt(at), hex = '#' + eye.hex.toString(16).padStart(6, '0');
      if (M[8] * (cam.eye[0] - at[0]) + M[9] * (cam.eye[1] - at[1]) + M[10] * (cam.eye[2] - at[2]) <= 0) continue;
      const g = pen.createRadialGradient(x, y, 0, x, y, r);
      g.addColorStop(0, hex + '88'); g.addColorStop(1, hex + '00');
      Object.assign(pen, { globalCompositeOperation: 'lighter', fillStyle: g, globalAlpha: sky.dark });
      pen.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    return picture.toDataURL('image/webp', 0.8);
  };` } });
const worker = await bundle({ entryPoints: [join(scene, 'light.worker.js')] });
const server = createServer((req, res) => {
  if (req.url === '/') return res.setHeader('content-type', 'text/html').end('<body style="margin:0"><script type="module" src="/page.js"></script>');
  res.setHeader('content-type', 'text/javascript').end(req.url === '/page.js' ? page : worker);
}).listen(0, '127.0.0.1');
await new Promise((ok) => server.once('listening', ok));
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const open = async (deviceScaleFactor) => {
  const tab = await (await browser.newContext({ deviceScaleFactor })).newPage();
  tab.setDefaultTimeout(300_000);
  tab.on('pageerror', (e) => console.error(String(e)));
  await tab.goto(`http://127.0.0.1:${server.address().port}/`);
  await tab.waitForFunction(() => window.leader);
  return tab;
};
const keep = (name, url, to = out) => {
  const bytes = Buffer.from(url.split(',')[1], 'base64');
  writeFileSync(join(to, `${name}.webp`), bytes);
  console.log(name, `${Math.round(bytes.length / 1000)} kB`);
};

if (only !== 'leaders') for (const [which, fine] of Object.entries(LAND)) for (const hour of HOURS) {
  if (which1 && which1 !== which) continue;
  const tab = await open(fine), { w, h } = await tab.evaluate((a) => window.land(...a), [which, hour, fine]);
  await tab.setViewportSize({ width: w, height: h });
  await tab.waitForTimeout(500);
  const png = (await tab.locator('canvas').screenshot({ omitBackground: true })).toString('base64');
  const taken = (wide, quality) => tab.evaluate(async ([png, wide, quality]) => {
    const picture = await createImageBitmap(await (await fetch(`data:image/png;base64,${png}`)).blob()), canvas = document.createElement('canvas'), pen = canvas.getContext('2d');
    [canvas.width, canvas.height] = [wide, Math.round((picture.height * wide) / picture.width)];
    pen.imageSmoothingQuality = 'high';
    pen.drawImage(picture, 0, 0, canvas.width, canvas.height);
    return canvas.toDataURL('image/webp', quality);
  }, [png, wide, quality]);
  keep(`land${which === 'desk' ? '' : `-${which}`}-${hour}`, await taken(w * fine, 0.35));
  if (which === 'desk' && hour === 'day') keep('../land', await taken(1575, 0.62));
  if (hour === 'day') keep(`land-far${which === 'desk' ? '' : `-${which}`}`, await taken({ desk: 105, wide: 110, phone: 64 }[which], 0.4), join(scene, '..')); // about 1 kB, it goes into the code
  await tab.close();
}
if (only !== 'land') {
  const tab = await open(1);
  for (const deck of DECKS) for (const foe of [false, true]) for (const hour of HOURS) for (const [size, high] of Object.entries(SIZES)) {
    keep(`${deck}${foe ? '-foe' : ''}-${hour}${size}`, await tab.evaluate((a) => window.leader(...a), [deck, foe, hour, high]));
  }
}
await browser.close();
server.close();
