// node client/art/city.mjs : takes the lights of Viviston out of the picture of it (sky/viviston-far.webp) and writes them to client/city-lights.ts,
// so that the city can be drawn at any size and stays the one that is on the chart. Each light hangs on another one nearer to the heart of the
// city: those are the branches it has grown. Wants ImageMagick's `convert`.
import { execFileSync } from "node:child_process";
import { writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const here = dirname(fileURLToPath(import.meta.url)), [W, H] = [527, 288], HEART = [318, 168], ACROSS = 8, DOWN = 5, MOST = 1290;
const rgb = execFileSync("convert", [join(here, "sky/viviston-far.webp"), "-depth", "8", "rgb:-"], { maxBuffer: 1e8 });
const lum = (x, y) => { const i = (y * W + x) * 3; return 0.3 * rgb[i] + 0.55 * rgb[i + 1] + 0.15 * rgb[i + 2]; };
// The planet and its rings are no part of the city, nor are the stars round it.
const city = (x, y) => y < (x > 235 ? 236 - (x - 235) * 0.09 : 268) && x > 18 && x < 470 && !(x < 150 && y > 228) && !(x < 165 && y < 100 + (165 - x) * 0.1) && !(x > 385 && y < 112) && !(y < 60 && x < 275);
const all = [];
for (let y = 1; y < H - 1; y++) for (let x = 1; x < W - 1; x++) {
  const l = lum(x, y);
  if (l < 58 || !city(x, y)) continue;
  let top = true;
  for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) if ((dx !== 0 || dy !== 0) && (lum(x + dx, y + dy) > l || (lum(x + dx, y + dy) === l && dy * 3 + dx < 0))) top = false;
  if (top) all.push({ x, y, l });
}
// One alone is a star.
const near = (p) => all.filter((q) => Math.hypot(p.x - q.x, p.y - q.y) < 15).length;
const lights = all.filter((p) => near(p) > 5).sort((a, b) => b.l - a.l).slice(0, MOST);
// Quarters of as many lights each, side by side.
lights.sort((a, b) => a.x - b.x);
const per = lights.length / ACROSS;
const quarters = Array.from({ length: ACROSS }, (_, i) => lights.slice(Math.round(i * per), Math.round((i + 1) * per)).sort((a, b) => a.y - b.y)).flatMap((c) => Array.from({ length: DOWN }, (_, j) => c.slice(Math.round((j * c.length) / DOWN), Math.round(((j + 1) * c.length) / DOWN))));
// The heart of the city is the last to go dark: quarter 0 is there.
const far = (q) => Math.hypot(...HEART.map((h, k) => q.reduce((sum, p) => sum + (k === 0 ? p.x : p.y), 0) / q.length - h));
quarters.sort((a, b) => far(a) - far(b)).forEach((q, i) => q.forEach((p) => (p.q = i)));
// It has grown from its heart: every light hangs on the one that is near and whose own way there is short.
const from = lights.reduce((a, b) => (Math.hypot(a.x - HEART[0], a.y - HEART[1]) < Math.hypot(b.x - HEART[0], b.y - HEART[1]) ? a : b));
const left = new Set(lights), tree = [];
for (const p of lights) Object.assign(p, { cost: Infinity, on: null, way: 0 });
from.cost = 0;
while (left.size > 0) {
  let next = null;
  for (const p of left) if (next === null || p.cost < next.cost) next = p;
  left.delete(next);
  next.i = tree.push(next) - 1;
  for (const p of left) { const d = Math.hypot(p.x - next.x, p.y - next.y), cost = d + next.way * 0.16; if (cost < p.cost) Object.assign(p, { cost, on: next, way: next.way + d }); }
}
const n = (v, long) => Math.round(v).toString(36).padStart(long, "0");
const [x0, x1, y0] = [Math.min(...tree.map((p) => p.x)), Math.max(...tree.map((p) => p.x)), Math.min(...tree.map((p) => p.y))], k = 1000 / (x1 - x0), high = Math.round((Math.max(...tree.map((p) => p.y)) - y0) * k);
const text = tree.map((p) => n((p.x - x0) * k, 2) + n((p.y - y0) * k, 2) + n(((p.l - 58) / 197) * 35, 1) + n(p.q, 2) + n(p.on?.i ?? 0, 2)).join("");
writeFileSync(join(here, "../city-lights.ts"), `// Made by art/city.mjs. Nine signs in base 36 for each light: where it is from the left (2) and from the top (2) in a city 1000 wide, how bright (1), its quarter, 0 the heart (2), and the light before it on its branch (2).\nexport const HIGH = ${high};\nexport const LIGHTS =\n  "${text}";\n`);
console.log(tree.length, "lights,", high, "high");
