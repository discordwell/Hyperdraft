// A quick look: `node sheet.mjs out.png Name Name ...` (no names: everything)
import { render } from './trace.mjs';
import { MODELS, NODES, STUFF, FIGURES, figure } from './models.mjs';
import { DAY } from './light.mjs';
import { png } from './png.mjs';
import { writeFileSync } from 'node:fs';
const [, , out, ...names] = process.argv;
const all = { ...MODELS, ...NODES, ...STUFF };
for (const f of FIGURES) for (const [w, a, p] of [['', false, false], ['diamond', true, true]]) all[`${f} ${w}`] = () => figure(f, w, a, p);
const list = names.length ? names : Object.keys(all);
const CELL = 190, cols = Math.min(10, list.length), rows = Math.ceil(list.length / cols);
const sheet = new Uint8ClampedArray(CELL * cols * CELL * rows * 4);
for (let i = 0; i < sheet.length; i += 4) { sheet[i] = 150; sheet[i + 1] = 178; sheet[i + 2] = 176; sheet[i + 3] = 255; }
const t = Date.now();
list.forEach((name, k) => {
  const r = render(all[name](), { yaw: -32, pitch: 20, px: 4, light: DAY, spp: 2, rays: 24 });
  const ox = (k % cols) * CELL + Math.round((CELL - r.width) / 2), oy = Math.floor(k / cols) * CELL + CELL - 8 - r.height;
  for (let y = 0; y < r.height; y++) for (let x = 0; x < r.width; x++) {
    const a = (y * r.width + x) * 4, X = ox + x, Y = oy + y;
    if (X < 0 || Y < 0 || X >= CELL * cols) continue;
    const b = (Y * CELL * cols + X) * 4, q = r.data[a + 3] / 255;
    for (let c = 0; c < 3; c++) sheet[b + c] = sheet[b + c] * (1 - q) + r.data[a + c] * q;
  }
});
writeFileSync(out, png(CELL * cols, CELL * rows, sheet));
console.log(list.length, 'drawn in', Date.now() - t, 'ms');
