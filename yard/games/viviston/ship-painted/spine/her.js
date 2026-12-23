// She, put together: as many bays as she has parts, each with what sits in it, racks above and below, flat plates that give off her heat, a dock in front and engines behind.
import { U } from './units.js';
export const P = 508, H = 414;
const hash = (i) => { const x = Math.sin(i * 127.1 + 3.7) * 43758.5453; return x - Math.floor(x); };
const DEEP = [0.050, 0.034, 0.058], PAINTS = ['red', 'yellow', 'blue', 'red', 'olive', 'yellow', 'blue', 'olive'];
const far = (page, x, y, z) => page.see([x, y, z])[3];
/** How much a place far off sinks into the dark, reckoned from the nearest one. */
const mist = (page, x, y = 0, z = 0, more = 0) => [...DEEP, Math.min(0.62, Math.max(0, (far(page, x, y, z) / page.cam.near - 1) * 0.085) + more)];
export function box(page, paint, x, y, z, w, h, deep, o = {}) {
  const u = `box-${paint}`, c = page.cam.at, m = mist(page, x + w / 2, y, z);
  if (c[1] < y) page.card(u, [[x, y, z - deep], [x + w, y, z - deep], [x, y, z], [x + w, y, z]], { uv: [0.03, 0.12, 0.97, 0.5], tint: [1.12, 1.10, 1.06], haze: m, ...o }); else page.card(u, [[x, y + h, z], [x + w, y + h, z], [x, y + h, z - deep], [x + w, y + h, z - deep]], { uv: [0.03, 0.2, 0.97, 0.6], tint: [0.34, 0.32, 0.38], haze: m, ...o });
  if (c[0] < x) page.card(u, [[x, y, z - deep], [x, y, z], [x, y + h, z - deep], [x, y + h, z]], { uv: [0.02, 0.01, 0.6, 0.99], tint: [0.80, 0.78, 0.80], haze: m, ...o }); else if (c[0] > x + w) page.card(u, [[x + w, y, z], [x + w, y, z - deep], [x + w, y + h, z], [x + w, y + h, z - deep]], { uv: [0.4, 0.01, 0.98, 0.99], tint: [0.50, 0.46, 0.54], haze: m, ...o });
  page.card(u, [[x, y, z], [x + w, y, z], [x, y + h, z], [x + w, y + h, z]], { haze: m, ...o });
}
/** A beam of bone from one place in space to another, standing in her plane. */
function beam(page, a, b, w, o = {}) { const dx = b[0] - a[0], dy = b[1] - a[1], l = Math.hypot(dx, dy) || 1, nx = (-dy / l) * w / 2, ny = (dx / l) * w / 2; page.card('rail', [[a[0] - nx, a[1] - ny, a[2]], [b[0] - nx, b[1] - ny, b[2]], [a[0] + nx, a[1] + ny, a[2]], [b[0] + nx, b[1] + ny, b[2]]], { haze: mist(page, (a[0] + b[0]) / 2, a[1], a[2]), ...o }); }
const ORGANS = [
  (page, x, m) => { page.flat('sac', x + 92, 118, -80, 1.22, { haze: m }); page.flat('tubes2', x + 446, 150, -70, 1.15, { haze: m }); },
  (page, x, m) => { page.flat('tubes3', x + 74, 122, -80, 1.35, { haze: m }); page.flat('cells', x + 176, 92, -90, 1.5, { haze: m }); page.flat('tubes2', x + 392, 176, -70, 1.3, { haze: m }); },
  (page, x, m) => { page.flat('cells', x + 60, 180, -70, 1.15, { haze: m, flip: true }); page.flat('sac', x + 214, 76, -90, 0.92, { haze: m, flip: true }); page.flat('tubes3', x + 440, 200, -70, 1.1, { haze: m }); },
  (page, x, m) => { page.flat('sac', x + 150, 96, -86, 1.05, { haze: m, flip: true }); page.flat('cells', x + 40, 216, -66, 0.95, { haze: m }); page.flat('cells', x + 408, 236, -66, 0.8, { haze: m, flip: true }); },
];
/** What can sit in a bay. Every part of the deck has a bay or half of one of its own. */
const SEATS = {
  organs: (page, i, x, m, seed) => ORGANS[seed % ORGANS.length](page, x, m),
  green: (page, i, x, m) => { page.flat('green', x, 22, -50, 1, { haze: m }); },
};
const HAMMER = (page, x, m, o, from) => { const u = U.hammer, k = 0.37, w = u.w * k, h = u.h * k, X = x - 20 + (o.strike ?? 0) * 60, Y = 104, z = 4; page.card('hammer', [[X + w * from, Y, z], [X + w, Y, z], [X + w * from, Y + h, z], [X + w, Y + h, z]], { uv: [from, 0, 1, 1], haze: m }); };
SEATS.hammer = (page, i, x, m, seed, o) => HAMMER(page, x, m, o, 0);
/** What stands out of its bay before the frame; its muscles go in behind the struts. */
const BEFORE = { hammer: (page, i, x, m, seed, o) => HAMMER(page, x, m, o, 0.21) };
/** `bays`: what sits in each: [{ is: 'organs' | 'green' | 'hammer' | 'open' }]. `racks`: containers above and below. */
export function her(page, { bays, boxes = 40, dock = true, engines = true, warm = 0.35 }) {
  const n = bays.length, order = [...bays.keys()].sort((a, b) => far(page, (b + 0.5) * P, 0, 0) - far(page, (a + 0.5) * P, 0, 0));
  if (engines) { const x = n * P, k = 2.0; page.flat('engines', x - 40, H / 2 - 236 * k / 2, -90, k, { haze: mist(page, x, 0, 0) }); }
  for (const i of order) { // the far side of her
    const x = i * P, w = mist(page, x + P / 2, H / 2, -190); page.card('muscle', [[x, -6, -190], [x + P, -6, -190], [x, H + 6, -190], [x + P, H + 6, -190]], { haze: w, tint: [0.92, 0.86, 0.92], uv: i % 2 ? [1, 0, 0, 1] : [0, 0, 1, 1] }); page.card('muscle', [[x, H - 66, -110], [x + P, H - 66, -110], [x, H - 6, -110], [x + P, H - 6, -110]], { uv: i % 2 ? [1, 0.81, 0, 0.945] : [0, 0.81, 1, 0.945], haze: mist(page, x + P / 2) });
    page.card('muscle', [[x, 14, -120], [x + P, 14, -120], [x, 64, -120], [x + P, 64, -120]], { uv: [0, 0.81, 1, 0.945], tint: [0.74, 0.70, 0.76], haze: w });
  }
  // four plates to a bay on the lower rail, flat on the frame, brighter the more she has done
  const plates = (i) => { const w = P / 4, m = mist(page, i * P + P / 2); for (let c = 0; c < 4; c++) { const X = i * P + c * w + 5, t = 0.62 + 0.75 * warm * (0.7 + 0.3 * hash(i * 4 + c)); page.flat('heat', X - 2, H + 32, -4, 0.66, { wide: (w - 6) / 264, tint: [0.16, 0.12, 0.15] }); page.card('heat', [[X, H + 36, -2], [X + w - 10, H + 36, -2], [X, H + 80, -2], [X + w - 10, H + 80, -2]], { uv: [c * 0.2, 0.05, c * 0.2 + 0.32, 0.6], tint: [t, t * 0.94, t * 0.92], haze: m }); page.card('rail', [[X, H + 34, 0], [X + w - 10, H + 34, 0], [X, H + 38, 0], [X + w - 10, H + 38, 0]], { uv: [0, 0.2, 1, 0.5], haze: m }); } };
  for (const i of order) page.flat('frame', i * P + 210, -80, -176, 1, { haze: mist(page, i * P + P / 2, H / 2, -176, 0.2), tint: [0.44, 0.36, 0.42] });
  let left = boxes; const slots = []; for (let r = 0; r < 4; r++) for (let i = 0; i < n; i++) for (let c = 0; c < 2; c++) slots.push([i, c, r]);
  const taken = new Set(slots.filter(([i, c, r]) => hash(i * 7 + c * 3 + r * 17) > 0.06).slice(0, left).map((s) => s.join())), BW = 214, BH = 92, D = 170;
  const rack = (i, up) => { const x0 = i * P + 58, y = up ? -44 : H + 96, xs = page.cam.at[0] < x0 ? [1, 0] : [0, 1]; // two wide, two high, on rails
    for (const z of [-220, -34]) beam(page, [x0 - 20, up ? y + 6 : y + 2 * BH + 18, z], [x0 + 2 * BW + 26, up ? y + 6 : y + 2 * BH + 18, z], 13, z < -100 ? { tint: [0.6, 0.55, 0.6] } : {});
    if (!up) for (const c of [2, 0]) beam(page, [x0 - 8 + c * (BW + 8), H + 14, -220], [x0 - 8 + c * (BW + 8), y + 2 * BH + 18, -220], 12, { tint: [0.6, 0.55, 0.6] });
    for (const r of up && page.cam.at[1] < -200 ? [0, 1] : [1, 0]) for (const c of xs) { const key = [i, c, r + (up ? 0 : 2)]; if (!taken.has(key.join())) continue; const s = i * 5 + c * 3 + r * 7 + (up ? 0 : 11); box(page, PAINTS[(i * 3 + c * 2 + r * 5 + (up ? 0 : 3) + (hash(s) > 0.6 ? 1 : 0)) % 8], x0 + c * (BW + 8), up ? y - (r + 1) * (BH + 3) : y + r * (BH + 3) + 8, -46, BW, BH, D); }
    for (const c of up ? [0, 2] : [0, 1, 2]) { const X = x0 - 8 + c * (BW + 8); beam(page, [X, up ? y - (up ? 46 : 0) : H + 14, -34], [X, up ? -14 : y + 2 * BH + 24, -34], 13); } };
  for (const i of order) rack(i, false);
  for (const i of order) { const x = i * P, m = mist(page, x + P / 2), b = bays[i]; SEATS[b.is]?.(page, i, x, m, b.seed ?? i, b); }
  for (const i of order) rack(i, true);
  for (const i of order) { const x = i * P, m = mist(page, x + P / 2); page.flat('frame', x, -80, -26, 1, { haze: m, tint: [0.50, 0.40, 0.46] }); page.flat('frame', x, -80, 0, 1, { haze: m }); }
  for (const i of order) plates(i);
  for (const i of order) BEFORE[bays[i].is]?.(page, i, i * P, mist(page, i * P + P / 2), i, bays[i]);
  { const m = mist(page, 0); page.flat('cap', n * P - 84, -84, 2, 1, { haze: mist(page, n * P) }); }
  if (dock) { const k = 2.15; for (const [y, b] of [[0, -190], [H, H + 120]]) beam(page, [6, y, 0], [-210, (y + b * 0.4) / 1.4, 0], 50); page.flat('ring', -208 * k + 10, H / 2 - 290 * k / 2, 6, k, { haze: mist(page, -200) }); }
}
/** The disc and the flare of bone over the root of an arm. */
export const shoulder = (page, i, k = 1.12) => page.flat('cap', i * P - 84 * k, -84 * k, 6, k, { haze: mist(page, i * P) });
export const node = (page, i) => page.see([i * P, 0, 4]);
/** Somebody stands on the upper rail: `on` bays from the dock, no taller beside a container than they are. */
export const stands = (page, who, on, k = 0.27) => { const u = U[`person-${who}`]; if (u) page.flat(`person-${who}`, on * P, -14 - u.h * k, 2, k, { haze: mist(page, on * P) }); };
/** A wound sits on a strut: `on` 0 to 1 down the strut that falls from top node i. */
export function wound(page, i, on = 0.62, size = 1) { const x = i * P + 279 * on, y = H * on; page.flat('wound', x - 34 * size, y - 24 * size, 8, size, {}); for (let d = 0; d < 4; d++) { const s = size * (0.9 - d * 0.14); page.flat('drop', x - 26 * size + d * 5, y + (120 + d * d * 26 + d * 34) * size, 8, s, {}); } }
