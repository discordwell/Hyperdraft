/**
 * Takes the pictures the cards, the door and the wiki show, of the very models the board is made of
 * (frontend/src/table/games/minecraft/scene): one webp a card, a material and a player, in frontend/public/minecraft.
 *   node scripts/minecraft-art/bake.mjs [part of a name] [--sheet out.png]
 */
import { createServer } from 'node:http';
import { mkdirSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { createRequire } from 'node:module';

const root = join(dirname(fileURLToPath(import.meta.url)), '../..');
const scene = join(root, 'frontend/src/table/games/minecraft/scene');
const out = join(root, 'frontend/public/minecraft');
const only = process.argv[2]?.startsWith('--') ? '' : process.argv[2] ?? '';
const sheet = process.argv.includes('--sheet') ? process.argv[process.argv.indexOf('--sheet') + 1] : null;

// the `playwright` package where node finds it (NODE_PATH), and its Chromium
const { chromium } = createRequire(join(process.cwd(), 'x.js'))('playwright');

const server = createServer((req, res) => {
  if (req.url === '/') return res.setHeader('content-type', 'text/html').end('<canvas id="c"></canvas>');
  try { res.setHeader('content-type', 'text/javascript').end(readFileSync(join(scene, req.url.slice(1)))); } catch { res.statusCode = 404; res.end(); }
}).listen(0, '127.0.0.1');
await new Promise((ok) => server.once('listening', ok));
const browser = await chromium.launch({ args: ['--use-angle=swiftshader', '--enable-unsafe-swiftshader'] });
const page = await browser.newPage();
page.on('pageerror', (e) => console.error(String(e)));
page.on('console', (m) => m.type() === 'error' && console.error(m.text()));
await page.goto(`http://127.0.0.1:${server.address().port}/`);
const pictures = await page.evaluate(async (part) => {
  const [{ makePainter, camera }, { FIGS, poseOf, lightsOf }, { hero }, { MAKE, cube, thing }, , { SKY }, { mat }] = await Promise.all(['gl', 'folk', 'folk2', 'things', 'things2', 'sky', 'vox'].map((f) => import(`/${f}.js`)));
  const painter = makePainter(document.getElementById('c'));
  const sky = { ...SKY.day, sunDir: [-0.42, 0.72, 0.56], sunCol: [2.5, 2.2, 1.75], hazeAmt: 0, dark: 0.35, gain: 1.05 };
  /** Who is as dark as the night they come in: they get a rim of moonlight, and their eyes burn. */
  const dark = (items) => {
    let sum = 0, n = 0;
    for (const { vox: { c } } of items) for (const q of c) if (q) { sum += (0.3 * ((q >> 16) & 255) + 0.59 * ((q >> 8) & 255) + 0.11 * (q & 255)) / 255; n++; }
    return sum / n < 0.38;
  };
  /** A picture that a thing fills: measured first, then taken. Of who is `near`, times as large, the feet are cut off. */
  const take = (items, px, pitch, near = 1, night = dark(items)) => {
    const points = items.flatMap(({ vox, M }) => { const c = []; for (const x of [0, vox.w]) for (const y of [0, vox.h]) for (const z of [0, vox.d]) c.push([x / 16, y / 16, z / 16]); return filled(vox).map((p) => mat.apply(M, p)); });
    const base = { target: [0, 0.6, 0], pitch, dist: 14, px: 100, cx: 200, cy: 200, w: 400, h: 400 };
    const box = (cam) => { const q = points.map((p) => cam.project(p)); return [Math.min(...q.map((p) => p[0])), Math.min(...q.map((p) => p[1])), Math.max(...q.map((p) => p[0])), Math.max(...q.map((p) => p[1]))]; };
    const a = box(camera(base));
    const k = (px * 0.94 * near) / Math.max(a[2] - a[0], a[3] - a[1]);
    const b = box(camera({ ...base, px: 100 * k }));
    const cam = camera({ ...base, px: 100 * k, cx: 200 - (b[0] + b[2]) / 2 + px / 2, cy: near > 1 ? 200 - b[1] + px * 0.03 : 200 - (b[1] + b[3]) / 2 + px / 2, w: px, h: px });
    if (night) for (const it of items) it.rim = true;
    const picture = painter.portrait(items, cam, { sky, dpr: 2, shadowBox: { c: [0, 0.6, 0], r: 2.4 }, rim: night ? { col: [0.68, 0.84, 1], px: [-1.1, 1.2] } : undefined });
    const pen = picture.getContext('2d');
    if (night) for (const { vox, M } of items) for (const eye of lightsOf(vox)) {
      const at = mat.apply(M, eye.at.map((v) => v / 16));
      if (M[8] * (cam.eye[0] - at[0]) + M[9] * (cam.eye[1] - at[1]) + M[10] * (cam.eye[2] - at[2]) <= 0) continue; // it looks away
      const [x, y] = cam.project(at).map((v) => v * 2), r = (0.12 + Math.min(6, eye.n) * 0.012) * cam.scaleAt(at) * 2, glow = pen.createRadialGradient(x, y, 0, x, y, r);
      const hex = eye.hex.toString(16).padStart(6, '0');
      glow.addColorStop(0, `#${hex}cc`); glow.addColorStop(0.4, `#${hex}55`); glow.addColorStop(1, `#${hex}00`);
      pen.globalCompositeOperation = 'lighter'; pen.fillStyle = glow; pen.fillRect(x - r, y - r, 2 * r, 2 * r);
    }
    return picture.toDataURL('image/webp', 0.9);
  };
  const corners = new WeakMap();
  function filled(v) {
    if (corners.has(v)) return corners.get(v);
    const list = [];
    for (let y = 0, i = 0; y < v.h; y++) for (let z = 0; z < v.d; z++) for (let x = 0; x < v.w; x++, i++) if (v.c[i] && (x === 0 || y === 0 || z === 0 || x === v.w - 1 || y === v.h - 1 || z === v.d - 1 || !v.c[i - 1] || !v.c[i + 1])) list.push([(x + 0.5) / 16, (y + 0.5) / 16, (z + 0.5) / 16]);
    corners.set(v, list);
    return list;
  }
  const made = {};
  const add = (name, make) => { if (name.toLowerCase().includes(part.toLowerCase())) try { made[name] = make(); } catch (e) { console.error(name, String(e)); } };
  for (const name of Object.keys(FIGS)) if (name !== 'You' && name !== 'Raider') add(name, () => take(FIGS[name].items([0, 0, 0], 32, poseOf(FIGS[name], 'guard', 0)), 160, 16, name === 'Enderman' ? 1.4 : 1)); // all height, it would be the smallest in its picture
  const flat = new Set(['Iron Sword', 'Diamond Sword', 'Iron Pickaxe', 'Diamond Armor', 'Explore Map', 'Blood Moon']);
  for (const name of Object.keys(MAKE)) if (name !== 'Lamp') add(name, () => take(thing(name).items([0, 0, 0], flat.has(name) ? -18 : 28), 160, flat.has(name) ? 8 : 24));
  add('Bed foe', () => take(thing('Bed', 1).items([0, 0, 0], 28), 160, 24));
  const guard = FIGS['Village Guard'];
  add('Village Reinforcements', () => take([...guard.items([-0.34, 0, -0.22], 36, poseOf(guard, 'guard', 0)), ...guard.items([0.36, 0, 0.16], 28, poseOf(guard, 'guard', 0.4))], 160, 16));
  for (const s of ['wood', 'stone', 'iron', 'redstone', 'diamond']) add(`stuff ${s}`, () => take(cube(s, 9).items([0, 0, 0], -28), 40, 24));
  for (const d of ['builder', 'miner', 'raider', 'compleated', 'horrors']) {
    add(`figure ${d}`, () => take(hero(d, { weapon: 'Iron Sword' }).items([0, 0, 0], 28, poseOf(hero(d, { weapon: 'Iron Sword' }), 'guard', 0)), 200, 14, 1, false));
    add(`figure ${d} foe`, () => take(hero(d, { weapon: 'Iron Sword' }, true).items([0, 0, 0], -28, poseOf(hero(d, { weapon: 'Iron Sword' }, true), 'guard', 0)), 200, 14, 1, false));
  }
  return made;
}, only);
const slug = (name) => name.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');
mkdirSync(out, { recursive: true });
for (const [name, url] of Object.entries(pictures)) writeFileSync(join(out, `${slug(name)}.webp`), Buffer.from(url.split(',')[1], 'base64'));
console.log(`${Object.keys(pictures).length} pictures`);
if (sheet) {
  await page.setViewportSize({ width: 1500, height: 1000 });
  await page.setContent(`<body style="margin:0;background:#7f93a8;display:grid;grid-template-columns:repeat(11,1fr);font:11px sans-serif;color:#fff">${Object.entries(pictures).map(([n, u]) => `<div style="text-align:center"><img src="${u}" style="width:112px;height:112px;object-fit:contain"><br>${n}</div>`).join('')}`);
  await page.waitForTimeout(500);
  await page.screenshot({ path: sheet, fullPage: true });
}
await browser.close();
server.close();
