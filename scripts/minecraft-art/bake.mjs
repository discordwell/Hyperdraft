/**
 * Draws every picture of the Minecraft board into frontend/public/minecraft/ and its list, frontend/src/table/games/minecraft/art.json.
 *
 *   node scripts/minecraft-art/bake.mjs            everything (about two minutes on eight threads)
 *   node scripts/minecraft-art/bake.mjs Zombie     only the names that hold this word ("world" for the three grounds)
 *
 * Needs node and a python3 with Pillow (it writes the WebP files). Nothing else: the models are models.mjs and world.mjs.
 */
import { spawnSync } from 'node:child_process';
import { existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { availableParallelism, tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { Worker, isMainThread, parentPort, workerData } from 'node:worker_threads';
import { DAY, DAYLIGHT, NIGHT, TORCH } from './light.mjs';
import { FIGURES, MODELS, NODES, PLOTS, STUFF, figure } from './models.mjs';
import { png } from './png.mjs';
import { render } from './trace.mjs';
import { ABOVE, BELOW, PITCH, STRIP, VIEW, WIDE, torches, world } from './world.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '../..');
const OUT = join(ROOT, 'frontend/public/minecraft');
const LIST = join(ROOT, 'frontend/src/table/games/minecraft/art.json');
export const slug = (name) => name.toLowerCase().replace(/['’]/g, '').replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '');

const jobs = new Map();
const thing = (name, model, yaw = -32) => jobs.set(slug(name), () => render(model(), { yaw, pitch: PITCH, px: 8, light: DAY, spp: 3, rays: 64 }));
for (const [name, model] of Object.entries(MODELS)) thing(name, model);
for (const [name, model] of Object.entries(NODES)) thing(name, model, -24);
for (const [name, model] of Object.entries(STUFF)) thing(`stuff ${name}`, model);
for (const [name, model] of Object.entries(PLOTS)) thing(name, model, 0);
for (const deck of FIGURES) for (const weapon of ['', 'iron', 'diamond']) for (const armor of [false, true]) for (const pick of [false, true]) {
  thing(['figure', deck, weapon, armor && 'armor', pick && 'pick'].filter(Boolean).join(' '), () => figure(deck, weapon, armor, pick));
}
for (const [name, light] of Object.entries({ day: DAYLIGHT, night: NIGHT, torch: TORCH })) {
  jobs.set(`world-${name}`, () => render(name === 'torch' ? torches(world()) : world(), { pitch: PITCH, px: 4.5, view: VIEW, light, spp: 2, rays: 40 }));
}

if (!isMainThread) {
  for (const id of workerData.ids) {
    const { width, height, data, units } = jobs.get(id)();
    const file = join(workerData.dir, `${id}.png`);
    writeFileSync(file, png(width, height, data));
    parentPort.postMessage({ id, units: [units.w, units.h, units.x, units.y].map((n) => Math.round(n * 100) / 100) });
  }
} else {
  const word = process.argv[2]?.toLowerCase();
  const ids = [...jobs.keys()].filter((id) => !word || id.includes(slug(word))).sort((a, b) => b.startsWith('world') - a.startsWith('world'));
  const dir = join(tmpdir(), `minecraft-art-${process.pid}`);
  mkdirSync(dir, { recursive: true });
  mkdirSync(OUT, { recursive: true });
  const threads = Math.min(availableParallelism(), ids.length);
  const list = existsSync(LIST) ? JSON.parse(readFileSync(LIST, 'utf8')).things : {};
  await Promise.all(Array.from({ length: threads }, (_, i) => new Promise((done, fail) => {
    const worker = new Worker(fileURLToPath(import.meta.url), { workerData: { dir, ids: ids.filter((_id, k) => k % threads === i) } });
    worker.on('message', ({ id, units }) => { if (!id.startsWith('world')) list[id] = units; });
    worker.on('error', fail);
    worker.on('exit', done);
  })));
  const code = 'import sys,glob,os\nfrom PIL import Image\nfor f in glob.glob(sys.argv[1]+"/*.png"):\n n=os.path.basename(f)[:-4]\n Image.open(f).save(f"{sys.argv[2]}/{n}.webp",quality=80 if n.startswith("world") else 84,method=6,alpha_quality=90)';
  const made = spawnSync('python3', ['-c', code, dir, OUT], { stdio: 'inherit' });
  rmSync(dir, { recursive: true });
  const known = Object.fromEntries(Object.entries(list).filter(([id]) => jobs.has(id)).sort(([a], [b]) => (a < b ? -1 : 1)));
  const about = { '//': 'Written by scripts/minecraft-art/bake.mjs. Each: width, height, and where its foot is from the left and from the bottom, in units.' };
  writeFileSync(LIST, `${JSON.stringify({ ...about, world: { wide: WIDE, strip: Math.round(STRIP * 100) / 100, below: BELOW, above: ABOVE }, things: known }, null, 1).replace(/\[\s+([^\]]+?)\s+\]/g, (_, x) => `[${x.replace(/\s+/g, ' ')}]`)}\n`);
  console.log(`${ids.length} drawn`);
  process.exit(made.status ?? 1);
}
