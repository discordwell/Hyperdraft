// What a dock is made of, for `dock.mjs`: the station, its ports, the collars, five kinds of craft, and the blood that is sold
// there. One unit is the hundredth part of a page 1728 wide; x goes to the right, y up, z towards us.

import { Yard, cornered, rng, shot } from "./dock-yard.js";
import { OF_WRECKS } from "./wreck-things.js";

// ---- a craft: the slip it carries is 3.92 by 2.64 round the middle, its name stands on the pale plate above, its bay is open below it
const W = 1.96, H = 1.32, HEAD = 0.56;
/** The hold that every craft has: open to us, with ribs in it. `l` and `r`: where it ends on both sides. */
function bay(y, l, r, paint = "deep") {
  const t = H - HEAD - 0.04, b = -H + 0.1, d = 0.62;
  y.box((l + r) / 2, (t + b) / 2, -d - 0.05, r - l, t - b, 0.05, "deep", 0.01);
  for (const [a, c, w, h] of [[(l + r) / 2, t, r - l, 0.05], [(l + r) / 2, b, r - l, 0.05], [l, (t + b) / 2, 0.05, t - b], [r, (t + b) / 2, 0.05, t - b]]) y.box(a, c, -d, w, h, d, paint, 0.01);
  for (let x = l + 0.3; x < r - 0.1; x += 0.42) { y.box(x, (t + b) / 2, -d, 0.05, t - b, 0.14, "steel", 0.01); }
  for (const h of [t - 0.1, b + 0.1]) y.box((l + r) / 2, h, -0.12, r - l - 0.1, 0.018, 0.02, "cold", 0.004);
}
/** A hull's face: an outline with the bay cut out of it, and the plate for the name. */
function face(y, outline, paint, l, r, { thick = 0.3, z = -0.22, name = "name", nl = -W + 0.1, nr = W - 0.1 } = {}) {
  const t = H - HEAD - 0.02, b = -H + 0.1; const hole = cornered((l + r) / 2, (t + b) / 2, r - l, t - b, 0.1).reverse();
  y.plate(outline, z, thick, paint, 0.05, [hole]);
  y.plate(cornered((nl + nr) / 2, H - HEAD / 2 + 0.01, nr - nl, HEAD - 0.08, 0.09), z + thick - 0.01, 0.05, name, 0.02);
  // the edge of the bay, worn bright
  for (const [a, c, w, h] of [[(l + r) / 2, t + 0.012, r - l + 0.06, 0.045], [(l + r) / 2, b - 0.012, r - l + 0.06, 0.045], [l - 0.012, (t + b) / 2, 0.045, t - b], [r + 0.012, (t + b) / 2, 0.045, t - b]]) y.box(a, c, z + thick - 0.01, w, h, 0.045, "steel", 0.012);
}
const bell = (y, x, h, z, dir, r, paint = "steel") => { y.turned([x, h, z], dir, [[0, r * 0.45], [r * 0.3, r * 0.5], [r * 0.45, r * 0.42], [r * 0.8, r * 0.72], [r * 1.5, r], [r * 1.5, r * 0.93], [r * 0.7, r * 0.5], [r * 0.5, 0.01]], paint, 28); };

const round = (w, h, c) => { const o = []; for (const [cx, cy, a0] of [[w - c, h - c, 0], [-w + c, h - c, 90], [-w + c, -h + c, 180], [w - c, -h + c, 270]]) for (let i = 0; i <= 8; i++) { const a = ((a0 + i * 11.25) * Math.PI) / 180; o.push([cx + c * Math.cos(a), cy + c * Math.sin(a)]); } return o; };
export const CRAFT = {
  /** Boxes and frames: she fetches and carries. */
  hauler(y) {
    const l = -1.62, r = 1.62, o = cornered(0, 0, 4.12, 2.86, 0.2); bay(y, l, r); face(y, o, "wall", l, r);
    y.box(0, 0, -0.75, 3.7, 2.5, 0.5, "deep", 0.05, 0.2);
    for (const s of [-1, 1]) { for (const h of [0.55, -0.1, -0.75]) y.box(s * 1.92, h, -0.1, 0.24, 0.5, 0.3, s < 0 ? "bone" : "steel", 0.03, 0.05); y.pipe([[s * 2.1, 0.9, -0.1], [s * 2.1, -1.1, -0.1]], 0.05, "steel"); y.pipe([[s * 1.76, 0.86, 0.12], [s * 1.76, -1.2, 0.12]], 0.022, "rust"); for (const h of [0.88, 0.22, -0.42, -1.1]) y.box(s * 2.1, h, -0.18, 0.16, 0.07, 0.2, "steel", 0.015); y.litter(s * 1.9, -0.1, 0.24, 1.8, 0.18, 12, 0.13, ["steel", "deep", "bone"]); }
    y.plate([[-2.46, 0.36], [-2.46, 0.78], [-2.3, 1.0], [-1.86, 1.0], [-1.86, 0.2], [-2.3, 0.2]], -0.2, 0.42, "bone", 0.05); y.plate([[-2.42, 0.5], [-2.42, 0.76], [-2.28, 0.93], [-2.08, 0.93], [-2.08, 0.5]], 0.2, 0.05, "glass", 0.02); y.box(-2.16, 0.34, 0.2, 0.44, 0.1, 0.04, "rust", 0.01);
    y.box(2.2, -0.86, -0.3, 0.26, 0.8, 0.46, "steel", 0.05, 0.06); for (const h of [-0.62, -1.08]) bell(y, 2.3, h, -0.08, [1, 0, 0], 0.17, "steel"); y.pipe([[1.2, 1.4, -0.1], [1.2, 1.74, -0.1]], 0.018, "steel"); y.turned([1.2, 1.7, -0.1], [-0.5, 0.6, 0.6], [[0, 0.01], [0.02, 0.09], [0.07, 0.15], [0.075, 0.14], [0.03, 0.02]], "bone", 24); y.pipe([[1.34, 1.4, -0.1], [1.34, 1.64, -0.1]], 0.01, "steel");
    y.truss([-1.7, -1.4, -0.2], [1.7, -1.4, -0.2], 0.16, 0.016, "steel", 22); for (const x of [-1.3, -0.45, 0.45, 1.3]) bell(y, x, -1.36, -0.42, [0, -1, 0], 0.11);
    y.truss([-1.5, 1.42, -0.3], [1.5, 1.42, -0.3], 0.13, 0.014, "steel", 22);
  },
  /** Long and thin, a point before and one behind. */
  needle(y) {
    const l = -1.6, r = 1.6; const o = [[-2.24, 0.05], [-1.86, -1.02], [-1.6, -1.38], [1.45, -1.38], [1.9, -1.0], [2.2, 0.2], [1.98, 1.1], [1.72, 1.4], [-1.7, 1.4], [-1.98, 1.0]]; bay(y, l, r); face(y, o, "bone", l, r);
    y.plate([[-2.05, 0.1], [-1.75, -0.9], [1.75, -0.9], [2.05, 0.2], [1.8, 1.1], [-1.8, 1.1]], -0.8, 0.6, "deep", 0.06);
    y.plate([[-2.22, 0.04], [-1.72, 0.72], [-1.72, -0.8]], 0.03, 0.12, "wine", 0.04); y.plate([[2.18, 0.2], [1.72, 0.72], [1.72, -0.7]], 0.03, 0.1, "steel", 0.04);
    for (let i = 0; i < 5; i++) y.box(1.86, 0.36 - i * 0.16, 0.12, 0.2, 0.05, 0.05, "deep", 0.01); y.box(-1.92, 0.06, 0.12, 0.16, 0.1, 0.05, "glass", 0.02, 0.02);
    for (const [x, h] of [[-1.2, 1.4], [0.6, 1.4]]) y.rod([x, h - 0.05, -0.2], [x + 0.16, h + 0.16, -0.24], 0.012, 0.004, "steel", 6);
    y.pipe([[-1.5, -1.36, -0.05], [1.4, -1.36, -0.05]], 0.05, "steel"); y.litter(0, -1.32, 2.8, 0.1, 0.08, 16, 0.1, ["steel", "deep", "wine"]);
  },
  /** White and round at every corner, with bottles along her sides. */
  clinic(y) {
    const l = -1.58, r = 1.58; const o = round(2.08, 1.4, 0.52);
    bay(y, l, r, "white"); face(y, o, "white", l, r); y.plate(o.map(([a, b]) => [a * 0.95, b * 0.94]), -0.72, 0.5, "steel", 0.1);
    for (const s of [-1, 1]) { for (const h of [0.42, -0.12, -0.66]) { y.turned([s * 1.83, h - 0.2, 0.08], [0, 1, 0], [[0, 0.01], [0.02, 0.07], [0.06, 0.09], [0.32, 0.09], [0.37, 0.06], [0.41, 0.03], [0.44, 0.03], [0.44, 0]], s < 0 ? "wine" : "steel", 22); y.box(s * 1.83, h - 0.05, 0.05, 0.24, 0.035, 0.13, "steel", 0.01); } y.pipe([[s * 1.68, 0.62, 0.09], [s * 1.68, -0.95, 0.09]], 0.018, "steel"); }
    y.box(0, -1.33, 0.06, 2.6, 0.07, 0.04, "wine", 0.015); for (let i = 0; i < 13; i++) y.box(-1.2 + i * 0.2, 1.36, -0.12, 0.1, 0.05, 0.1, "steel", 0.01);
  },
  /** Rows of windows, and rounded: people live in her. */
  passenger(y) {
    const l = -1.58, r = 1.58, o = [[-2.02, -1.12], [-1.72, -1.42], [1.5, -1.42], [2.0, -1.2], [2.2, -0.75], [2.2, 0.75], [2.02, 1.18], [1.55, 1.42], [-1.72, 1.42], [-2.02, 1.12]]; bay(y, l, r, "bone"); face(y, o, "blue", l, r); y.plate(o.map(([a, b]) => [a * 0.95, b * 0.94]), -0.8, 0.58, "wall", 0.08);
    const rnd = rng(5); for (const s of [-1, 1]) for (let i = 0; i < 14; i++) for (const k of [0, 1, 2]) { const x = s * (1.7 + k * 0.1) + (s > 0 ? 0.05 : 0); y.box(x, 0.6 - i * 0.125, 0.075, 0.052, 0.07, 0.015, rnd() < 0.5 ? "lit" : "glass", 0.006, 0); if (k === 0) y.box(s * 1.8 + (s > 0 ? 0.05 : 0), 0.6 - i * 0.125 - 0.062, 0.07, 0.32, 0.014, 0.03, "bone", 0.004); }
    for (let i = 0; i < 30; i++) y.box(-1.45 + i * 0.1, -1.33, 0.075, 0.056, 0.05, 0.015, rnd() < 0.5 ? "lit" : "glass", 0.006, 0);
    y.ball(-1.98, -0.02, -0.12, 0.5, "blue", 0.8); y.ball(-2.06, -0.02, -0.04, 0.38, "glass", 0.86); for (const k of [-0.26, -0.02, 0.22]) y.box(-2.26, k, 0.05, 0.4, 0.022, 0.24, "bone", 0.008); for (const a of [-2.34, -2.1]) y.box(a, -0.02, 0.05, 0.022, 0.62, 0.22, "bone", 0.008);
    y.turned([2.1, 0.1, -0.16], [1, 0, 0], [[0, 0.3], [0.12, 0.3], [0.14, 0.24], [0.26, 0.24], [0.28, 0.3], [0.36, 0.3], [0.36, 0.2], [0.2, 0.18], [0.2, 0.01]], "steel", 32); y.ball(-0.9, 1.42, -0.2, 0.2, "glass", 1); y.box(-0.9, 1.4, -0.4, 0.56, 0.08, 0.5, "bone", 0.02);
    y.box(0.3, 1.43, -0.3, 1.7, 0.16, 0.36, "bone", 0.05, 0.05); y.pipe([[2.12, 0.7, 0.08], [2.12, -0.72, 0.08]], 0.03, "bone");
  },
  /** Four round tanks on a frame. */
  tanker(y) {
    const l = -1.56, r = 1.56, o = cornered(0, 0, 3.72, 2.8, 0.3); bay(y, l, r); face(y, o, "rust", l, r); y.box(0, 0, -0.7, 3.4, 2.4, 0.45, "deep", 0.05, 0.2);
    for (const s of [-1, 1]) for (const h of [0.42, -0.42]) { y.ball(s * 1.9, h, -0.12, 0.37, "bone", 0.85); y.turned([s * 1.9, h, 0.17], [0, 0, 1], [[0, 0.1], [0.04, 0.1], [0.05, 0.05], [0.09, 0.05], [0.09, 0]], "steel", 18); y.pipe([[s * 1.9, h - 0.43, -0.1], [s * 1.9, h + 0.43, -0.1]], 0.03, "steel"); }
    for (const s of [-1, 1]) { y.pipe([[s * 1.9, 0.9, -0.1], [s * 1.6, 1.05, 0.08], [s * 1.2, 1.38, 0.08]], 0.035, "steel"); y.pipe([[s * 1.9, -0.9, -0.1], [s * 1.6, -1.15, 0.08], [s * 1.2, -1.34, 0.08]], 0.035, "steel"); }
    y.pipe([[-1.2, -1.34, 0.08], [1.2, -1.34, 0.08]], 0.035, "steel"); y.litter(0, -1.32, 2.3, 0.12, 0.09, 12, 0.1, ["steel", "deep", "bone"]);
  },
};
/** Two bags of blood hanging from a rail: the skin of each is clear above what is in it. */
export function bags(y) {
  y.rod([-1.6, 1.42, 0], [1.6, 1.42, 0], 0.045, 0.045, "steel", 18); y.box(-0.98, 1.42, -0.14, 0.12, 0.26, 0.28, "white", 0.03, 0.03);
  const pillow = (x, h0, h1, w, z, thick, paint, soft) => { const o = round(w / 2, (h1 - h0) / 2, Math.min(0.2, (h1 - h0) / 2)).map(([a, b]) => [x + a, (h0 + h1) / 2 + b]); y.plate(o, z, thick, paint, soft, [], 10); };
  for (const [x, drop, full, turn] of [[-0.42, 0.02, 0.8, 1], [0.5, -0.1, 0.62, -1]]) { const t = 1.16 + drop, b = t - 1.62, level = b + (t - b) * full;
    y.pipe([[x, 1.42, 0.05], [x, t - 0.02, 0.05]], 0.02, "steel"); y.turned([x, 1.42, 0.0], [1, 0, 0], [[-0.05, 0.07], [0.05, 0.07], [0.05, 0.05], [-0.05, 0.05]], "white", 20);
    pillow(x, b - 0.05, t + 0.06, 0.94, -0.03, 0.05, "film", 0.02); pillow(x, b + 0.03, t - 0.05, 0.8, -0.14, 0.34, "film", 0.15); pillow(x, b + 0.02, level, 0.83, -0.17, 0.4, "blood", 0.18);
    for (const k of [-0.2, 0, 0.2]) y.rod([x + k, b, 0], [x + k, b - 0.16, 0], 0.045, 0.035, k === 0 ? "wine" : "film", 14);
    y.pipe([[x, b - 0.14, 0], [x + 0.02 * turn, b - 0.4, 0.04], [x + 0.12 * turn, b - 0.62, 0.08], [x + 0.3 * turn, b - 0.8, 0.06], [x + 0.62 * turn, b - 0.92, 0]], 0.028, "blood", 12); y.box(x + 0.02 * turn, b - 0.34, 0, 0.13, 0.09, 0.1, "white", 0.015); }
}
/** A port of the station: a deep hole with a frame, wider than the craft that lies in it. */
export function port(y) {
  const w = 4.3, h = 2.94, hole = cornered(0, 0, w - 0.42, h - 0.42, 0.3);
  y.plate(cornered(0, 0, w, h, 0.42), -0.25, 0.3, "wall", 0.06, [hole.slice().reverse()]);
  y.box(0, 0, -2.6, w, h, 0.1, "deep", 0.02); for (const s of [-1, 1]) { y.box(s * (w / 2 - 0.2), 0, -2.6, 0.1, h - 0.4, 2.5, "deep", 0.02); y.box(0, s * (h / 2 - 0.2), -2.6, w - 0.4, 0.1, 2.5, "deep", 0.02); }
  for (const z of [-0.7, -1.3, -1.9]) { for (const s of [-1, 1]) { y.box(s * (w / 2 - 0.3), 0, z, 0.12, h - 0.5, 0.12, "steel", 0.02); y.box(0, s * (h / 2 - 0.3), z, w - 0.5, 0.12, 0.12, "steel", 0.02); } }
  y.litter(0, 0, w - 1, h - 1, -2.5, 40, 0.42, ["deep", "wall", "steel"]); for (const x of [-1.2, 0, 1.2]) y.pipe([[x, -1.3, -2.1], [x, 1.3, -2.1]], 0.06, "steel");
  for (const s of [-1, 1]) for (const v of [-1, 1]) { y.box(s * (w / 2 - 0.3), v * 0.62, -0.1, 0.3, 0.34, 0.3, "steel", 0.04, 0.06); y.box(s * (w / 2 - 0.42), v * 0.62, 0.0, 0.2, 0.16, 0.12, "rust", 0.02); }
}
/** The light along the edge of a port. */
export function edge(y) { const w = 4.3, h = 2.94, a = cornered(0, 0, w - 0.36, h - 0.36, 0.32), b = cornered(0, 0, w - 0.43, h - 0.43, 0.3); y.plate(a, 0.05, 0.02, "cold", 0.004, [b.reverse()]); }
/** What is left of a craft round its bay where there is no room for one: a phone's slips. */
const SLIM = { hauler: ["wall", "steel", 0.16], needle: ["bone", "wine", 0.5], clinic: ["white", "wine", 0.4], passenger: ["blue", "bone", 0.26], tanker: ["rust", "bone", 0.3] };
function slim(y, name) {
  const [paint, mark, c] = SLIM[name], w = 4.08, h = 2.62, head = 0.47, l = -1.86, r = 1.86, t = 1.23 - head - 0.02, b = -1.17;
  const o = name === "clinic" ? round(w / 2, h / 2, c) : name === "needle" ? [[-2.1, 0.1], [-1.94, -1.3], [1.94, -1.3], [2.1, 0.1], [1.96, 1.31], [-1.96, 1.31]] : cornered(0, 0, w, h, c);
  y.box(0, (t + b) / 2, -0.5, r - l, t - b, 0.05, "deep", 0.01); for (const s of [-1, 1]) { y.box(s * 1.84, (t + b) / 2, -0.45, 0.05, t - b, 0.4, "deep", 0.01); y.box(0, s > 0 ? t : b, -0.45, r - l, 0.05, 0.4, "deep", 0.01); }
  y.plate(o, -0.25, 0.28, paint, 0.04, [cornered(0, (t + b) / 2, r - l, t - b, 0.08).reverse()]); y.plate(cornered(0, 1.23 - head / 2 + 0.01, 3.78, head - 0.05, 0.07), 0.02, 0.04, "name", 0.015);
  for (const s of [-1, 1]) for (const k of [0.3, -0.3, -0.9]) y.box(s * 1.95, k, 0.02, 0.1, 0.24, 0.07, k === 0.3 ? mark : "steel", 0.015, 0.02);
}
/** Half a collar round her, and the struts that carry it: `half` 1 is before her, -1 behind. */
export function collar(y, half, R = 0.62) {
  const r = 0.05, n = 30, at = (i) => { const a = Math.PI / 2 + half * (i / n) * -Math.PI; return [0.0 + 0.12 * Math.cos(a) * 0, R * Math.sin(a) * 1.0, R * Math.abs(Math.cos(a)) * half]; };
  for (let i = 0; i < n; i++) { const a = at(i), b = at(i + 1); for (const x of [-0.065, 0.065]) y.rod([x, a[1], a[2]], [x, b[1], b[2]], r * 0.62, r * 0.62, "steel", 12); y.rod([-0.065, a[1], a[2]], [0.065, a[1], a[2]], 0.022, 0.022, "steel", 8); if (i % 5 === 2) { const m = [(a[1] + b[1]) / 2, (a[2] + b[2]) / 2], k = 1.06; y.box(0, m[0] * k, m[1] * k, 0.19, 0.1, 0.09, i % 10 === 2 ? "bone" : "wall", 0.02, 0.02); } }
}
/** What holds a collar: a leg from the station below, an arm out of the picture above. */
export function legs(y) { for (const s of [-1, 1]) { y.truss([0, s * 0.72, 0], [0, s * 2.6, 0], 0.15, 0.016, "steel", 13); y.box(0, s * 0.72, -0.12, 0.3, 0.12, 0.24, "wall", 0.025, 0.04); y.box(0, s * 0.84, -0.1, 0.2, 0.12, 0.2, "bone", 0.02, 0.02); y.pipe([[0.1, s * 0.8, 0.07], [0.1, s * 2.6, 0.07]], 0.016, "rust"); } }

/** The station: its plated side under her, its two towers, and what leads out of the picture. 26 wide; her middle is at 0, 3. */
export function station(y) {
  const r = y.r, top = 1.92;
  // the wall, in great plates of different depth
  for (let row = 0, h = top; h > -7; row++) { const dh = [0.9, 2.2, 1.2, 2.4, 2][row % 5]; let x = -14 - r(); while (x < 14) { const w = 1.6 + r() * 2.8, z = -0.9 + 0.32 * r(); y.box(x + w / 2, h - dh / 2, z - 0.8, w - 0.05, dh - 0.05, 0.8, r() < 0.14 ? "steel" : r() < 0.1 ? "deep" : "wall", 0.05, r() < 0.4 ? 0.14 : 0); if (r() < (h > 1 ? 0.55 : 0.2)) y.litter(x + w / 2, h - dh / 2, w * 0.86, dh * 0.8, z, 2 + Math.floor(r() * 4), 0.34, ["wall", "steel", "deep"]); x += w; } h -= dh; }
  y.box(0, -2.5, -2.6, 30, 9, 0.8, "deep", 0.02);
  // the deck she lies over: a heavy lip with rails
  y.box(0, top + 0.02, -1.2, 30, 0.34, 1.7, "wall", 0.06); y.box(0, top + 0.2, 0.3, 30, 0.06, 0.12, "steel", 0.02); y.box(0, top + 0.2, -0.9, 30, 0.06, 0.12, "steel", 0.02); for (let x = -13; x < 13; x += 0.55) y.box(x, top - 0.02, 0.42, 0.1, 0.3, 0.12, "steel", 0.02);
  for (let x = -12.6; x < 13; x += 1.7) y.litter(x, top - 0.02, 1.3, 0.24, 0.5, 5, 0.16, ["steel", "deep", "bone"]);
  // pillars and pipes down the wall
  for (const x of [-10.6, -6.4, -2.15, 2.15, 6.4, 10.6]) { y.box(x, -2.4, -0.7, 0.34, 8.4, 0.62, "wall", 0.06); for (let h = 1.3; h > -6.6; h -= 1.05) y.box(x, h, -0.12, 0.46, 0.16, 0.12, "steel", 0.03, 0.04); y.pipe([[x + 0.28, 1.7, -0.45], [x + 0.28, -6.6, -0.45]], 0.055, "steel"); y.pipe([[x - 0.27, 1.7, -0.45], [x - 0.27, -6.6, -0.45]], 0.04, "rust"); }
  // the towers on both sides of her berth, and what they carry out of the picture
  for (const s of [-1, 1]) { const x = s * 6.2; y.box(x, 4.4, -1.1, 1.3, 5.2, 1.3, "wall", 0.08, 0.2); y.box(x - s * 0.1, 4.2, 0.18, 0.72, 4.6, 0.16, "steel", 0.05, 0.1); y.litter(x, 4, 1.1, 4.4, 0.2, 46, 0.3, ["wall", "steel", "deep", "bone"]); for (let i = 0; i < 26; i++) if (r() < 0.5) y.box(x - s * 0.52 + (i % 2) * 0.1, 2.5 + i * 0.13, 0.2, 0.05, 0.05, 0.03, "lit", 0.006);
    y.truss([x + s * 0.6, 3.6, -0.8], [x + s * 8, 3.6, -0.8], 0.72, 0.045, "steel", 11); y.truss([x + s * 0.6, 5.4, -1.0], [x + s * 8, 5.4, -1.0], 0.5, 0.035, "steel", 15);
    for (const k of [1.9, 3.9]) y.turned([x + s * k, 2.35, -0.7], [s, 0, 0], [[0, 0.01], [0.05, 0.3], [0.2, 0.42], [1.4, 0.42], [1.55, 0.3], [1.6, 0.01]], k < 2 ? "bone" : "wall", 36);
    y.pipe([[x, 6.6, -0.6], [x - s * 2, 6.2, -0.6], [x - s * 12, 6.2, -0.6]], 0.09, "steel"); }
  y.truss([-6, 5.7, -1.4], [6, 5.7, -1.4], 0.6, 0.04, "steel", 20);
  // behind her, far down in the berth
  y.truss([-6, 2.5, -3.4], [6, 2.5, -3.4], 0.5, 0.03, "deep", 24);
}
export const OF = {
  ...OF_WRECKS,
  station: () => { const y = new Yard(11); station(y); return [y.group(), { W: 2600, H: 1200, wide: 26, at: [0, 0], from: [0, 0], far: 46, reach: 15 }]; },
  bags: () => { const y = new Yard(8); bags(y); return [y.group(), { W: 440, H: 600, wide: 2.3, at: [0.2, 0.32], far: 12, reach: 2.4, ground: true }]; },
  "port-lit": () => { const y = new Yard(4); edge(y); return [y.group(), { W: 960, H: 664, wide: 4.8, far: 14, reach: 3.4, glow: true }]; },
  ...Object.fromEntries(Object.keys(SLIM).map((k, i) => [`${k}-slim`, () => { const y = new Yard(40 + i); slim(y, k); return [y.group(), { W: 660, H: 432, wide: 4.4, far: 18, reach: 2.8 }]; }])),
  port: () => { const y = new Yard(3); port(y); return [y.group(), { W: 960, H: 664, wide: 4.8, far: 14, reach: 3.4 }]; },
  "collar-back": () => { const y = new Yard(5); collar(y, -1); legs(y); return [y.group(), { W: 200, H: 1000, wide: 1, far: 16, from: [2.6, 0], reach: 3 }]; },
  "collar-front": () => { const y = new Yard(6); collar(y, 1); return [y.group(), { W: 200, H: 1000, wide: 1, far: 16, from: [2.6, 0], reach: 3 }]; },
  ...Object.fromEntries(Object.keys(CRAFT).map((k, i) => [k, () => { const y = new Yard(20 + i); CRAFT[k](y); return [y.group(), { W: 1060, H: 700, wide: 5.3, far: 18, reach: 3.2 }]; }])),
};
/** On the same dark ground as the pictures of her parts. */
const grounded = (c) => { const W = c.width, H = c.height, o = document.createElement("canvas"); o.width = W; o.height = H; const x = o.getContext("2d"), g = x.createRadialGradient(W * 0.5, H * 0.46, 0, W * 0.5, H * 0.5, W * 0.95); g.addColorStop(0, "#4d7078"); g.addColorStop(0.45, "#2c4650"); g.addColorStop(1, "#101b22"); x.fillStyle = g; x.fillRect(0, 0, W, H); x.drawImage(c, 0, 0); return o; };
const lit = (c) => { const o = document.createElement("canvas"); o.width = c.width; o.height = c.height; const g = o.getContext("2d"); for (const [b, a] of [[c.width / 34, 0.9], [c.width / 90, 0.8]]) { g.filter = `blur(${b}px)`; g.globalAlpha = a; g.drawImage(c, 0, 0); } g.filter = "none"; g.globalAlpha = 1; g.drawImage(c, 0, 0); return o; };
window.take = async (name, over = {}) => { const [g, how] = OF[name](); const k = over.k ?? 1; let c = await shot(g, { ...how, ...over, W: Math.round(how.W * k), H: Math.round(how.H * k) }); if (how.glow) c = lit(c); if (how.ground) c = grounded(c); return c.toDataURL(over.png ? "image/png" : "image/webp", over.q ?? 0.86); };
window.ready = true;
