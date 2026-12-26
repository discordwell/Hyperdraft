// What a wreck field has that is no part, torn out of the ships it was in: built with the dock's plates and pipes, and seen a little from the side.
import { Yard, cornered } from "./dock-yard.js";

const FINDS = {
  /** Two racks in one frame, cut out whole. */
  keel(y) {
    const X = [-1.7, 0, 1.7], Y = [-0.72, 0.72], Z = [-0.72, 0.72];
    for (const b of Y) for (const c of Z) y.rod([X[0], b, c], [X[2], b, c], 0.085, 0.085, "steel", 16);
    for (const a of X) { for (const b of Y) y.rod([a, b, Z[0]], [a, b, Z[1]], 0.075, 0.075, "steel", 16); for (const c of Z) y.rod([a, Y[0], c], [a, Y[1], c], 0.085, 0.085, "steel", 16); }
    for (const a of X) for (const b of Y) for (const c of Z) y.box(a, b, c - 0.15, 0.3, 0.3, 0.3, "bone", 0.04, 0.05);
    for (const [a, b] of [[X[0], X[1]], [X[1], X[2]]]) { y.rod([a, Y[0], Z[0]], [b, Y[1], Z[0]], 0.035, 0.035, "steel", 10); y.rod([b, Y[0], Z[0]], [a, Y[1], Z[0]], 0.035, 0.035, "steel", 10); }
    for (const a of [-0.85, 0.85]) for (const c of [-0.36, 0, 0.36]) y.box(a, Y[0] - 0.02, c - 0.09, 1.42, 0.07, 0.18, "wall", 0.015);
    for (const [b, c] of [[Y[1], Z[1]], [Y[0], Z[0]]]) { y.rod([1.8, b, c], [2.16, b + 0.05, c], 0.085, 0.07, "rust", 14); y.box(2.2, b + 0.06, c - 0.06, 0.12, 0.2, 0.1, "rust", 0.02, 0.03); }
    return [0.38, -0.55, 0.1];
  },
  /** Two long tanks in a cradle, a glass on each that shows how full it is. */
  tank(y) {
    for (const [b, c] of [[0.56, 0], [-0.56, 0.12]]) {
      y.turned([-1.55, b, c], [1, 0, 0], [[0, 0.01], [0.05, 0.24], [0.16, 0.4], [0.34, 0.5], [2.76, 0.5], [2.94, 0.4], [3.05, 0.24], [3.1, 0.01]], "bone", 48);
      for (const a of [-1, 0.02, 1.04]) y.turned([a - 0.06, b, c], [1, 0, 0], [[0, 0.5], [0, 0.55], [0.12, 0.55], [0.12, 0.5]], "rust", 48);
      y.box(-0.48, b, c + 0.44, 0.72, 0.24, 0.12, "deep", 0.03, 0.07); y.box(-0.48, b, c + 0.52, 0.6, 0.14, 0.07, "blood", 0.03, 0.05); y.box(0.54, b, c + 0.44, 0.72, 0.24, 0.12, "deep", 0.03, 0.07); y.box(0.46, b, c + 0.52, 0.44, 0.14, 0.07, "blood", 0.03, 0.05);
      y.turned([1.52, b, c], [1, 0, 0], [[0, 0.16], [0.14, 0.16], [0.16, 0.09], [0.3, 0.09], [0.3, 0.02]], "steel", 24);
    }
    y.pipe([[1.78, 0.56, 0], [2.0, 0.56, 0], [2.0, -0.56, 0.12], [1.78, -0.56, 0.12]], 0.06, "steel"); y.pipe([[2.0, 0, 0.06], [2.3, 0.02, 0.1], [2.42, -0.16, 0.2]], 0.05, "steel"); y.turned([2.0, 0.24, 0.06], [0, 0, 1], [[0, 0.05], [0.14, 0.05], [0.14, 0.17], [0.19, 0.17], [0.19, 0.01]], "wine", 28);
    for (const a of [-1.02, 1.04]) { y.box(a, 0, -0.62, 0.16, 2.5, 0.16, "rust", 0.03); y.box(a, 1.2, -0.62, 0.16, 0.14, 0.7, "rust", 0.03); y.box(a, -1.2, -0.62, 0.16, 0.14, 0.8, "rust", 0.03); }
    y.box(0, 1.16, -0.6, 2.2, 0.12, 0.12, "rust", 0.02); y.box(0, -1.16, -0.6, 2.2, 0.12, 0.12, "rust", 0.02);
    return [0.3, -0.5, -0.12];
  },
  /** A cold room with its door off: what hangs in it is still good. */
  larder(y) {
    y.box(0, 0, -1.1, 3.5, 2.5, 0.12, "white", 0.03, 0.1); for (const s of [-1, 1]) { y.box(s * 1.66, 0, -1.1, 0.18, 2.5, 1.9, "white", 0.04); y.box(0, s * 1.16, -1.1, 3.5, 0.18, 1.9, "white", 0.04); }
    y.plate(cornered(0, 0, 3.6, 2.6, 0.12), 0.74, 0.12, "steel", 0.03, [cornered(0, 0, 2.96, 1.96, 0.1).reverse()]);
    y.box(0, 0.98, -0.2, 2.6, 0.05, 0.05, "cold", 0.01); y.box(0, -1.02, 0.4, 2.8, 0.05, 0.05, "cold", 0.01); y.rod([-1.55, 0.86, 0.1], [1.55, 0.86, 0.1], 0.04, 0.04, "steel", 14);
    const pillow = (x, h0, h1, w, z, thick, paint, soft) => y.plate(cornered(x, (h0 + h1) / 2, w, h1 - h0, Math.min(0.14, (h1 - h0) / 3)), z, thick, paint, soft, [], 8);
    for (const [i, x] of [-1.14, -0.38, 0.38, 1.14].entries()) { const t = 0.74 - 0.04 * (i % 2), full = [0.86, 0.7, 0.9, 0.62][i], b = t - 1.34; y.rod([x, 0.86, 0.1], [x, t, 0.1], 0.02, 0.02, "steel", 8); pillow(x, b, t, 0.64, -0.06, 0.32, "film", 0.12); pillow(x, b + 0.02, b + (t - b) * full, 0.66, -0.09, 0.38, "blood", 0.14); y.rod([x, b, 0.1], [x, b - 0.14, 0.1], 0.04, 0.03, "wine", 12); }
    y.box(-1.92, 0.7, 0.62, 0.2, 0.3, 0.2, "rust", 0.03); y.box(-1.92, -0.7, 0.62, 0.2, 0.3, 0.2, "rust", 0.03); y.litter(0, 1.34, 2.8, 0.1, 0.2, 9, 0.16, ["steel", "deep", "wall"]);
    y.pipe([[1.75, 0.8, -0.3], [2.05, 0.8, -0.3], [2.05, 0.3, -0.3], [2.2, 0.16, -0.24]], 0.05, "steel"); y.pipe([[1.75, 0.55, -0.6], [1.98, 0.5, -0.6], [2.14, 0.62, -0.5]], 0.04, "rust");
    return [0.22, 0.46, -0.08];
  },
  /** A room with one wall gone: the table, and the arms that worked at it. */
  surgery(y) {
    y.box(0, 0.1, -1.2, 3.7, 2.4, 0.14, "white", 0.03, 0.05); y.box(-1.8, 0.1, -1.2, 0.14, 2.4, 2.1, "white", 0.03); y.box(0, -1.16, -1.2, 3.7, 0.16, 2.3, "wall", 0.03); y.plate([[-1.86, 0], [1.86, 0], [1.86, 0.14], [-1.86, 0.14]].map(([a, b]) => [a, b + 1.26]), -1.2, 1.3, "white", 0.03);
    for (const h of [0.5, 0.1]) y.box(0.7, h, -1.05, 1.5, 0.05, 0.05, "cold", 0.01); y.box(-0.9, 0.4, -1.05, 1.1, 0.9, 0.14, "steel", 0.03, 0.04); for (const a of [-1.22, -0.9, -0.58]) y.box(a, 0.4, -0.92, 0.26, 0.74, 0.05, "glass", 0.02);
    y.turned([0.15, -1.08, 0.05], [0, 1, 0], [[0, 0.42], [0.08, 0.42], [0.12, 0.16], [0.56, 0.16], [0.6, 0.3], [0.6, 0.01]], "steel", 32); y.box(0.15, -0.42, -0.3, 2.3, 0.12, 0.74, "steel", 0.03, 0.03); y.box(0.15, -0.32, -0.26, 2.16, 0.14, 0.66, "wine", 0.06, 0.05); y.box(-0.84, -0.22, -0.2, 0.36, 0.16, 0.54, "bone", 0.06, 0.05);
    for (const [x, bend, to] of [[-0.35, -0.1, -0.25], [0.62, 0.3, 0.45]]) { y.turned([x, 1.26, -0.2], [0, -1, 0], [[0, 0.2], [0.1, 0.2], [0.12, 0.1], [0.24, 0.1], [0.24, 0.01]], "steel", 24); y.pipe([[x, 1.1, -0.2], [x + bend, 0.62, 0.1], [to, 0.28, 0.02]], 0.055, "bone", 16); y.ball(x + bend, 0.62, 0.1, 0.1, "steel"); y.rod([to, 0.28, 0.02], [to + 0.02, 0.06, 0.02], 0.05, 0.012, "steel", 12); y.rod([to + 0.05, 0.28, 0.04], [to + 0.12, 0.1, 0.06], 0.025, 0.008, "steel", 8); }
    y.box(1.45, -0.72, -0.9, 0.7, 0.74, 0.6, "white", 0.04, 0.04); y.litter(1.45, -0.72, 0.6, 0.6, -0.3, 6, 0.16, ["steel", "cold", "wine"]); y.pipe([[1.7, 0.9, -1.0], [2.1, 0.92, -0.9], [2.26, 0.7, -0.8]], 0.05, "steel"); y.pipe([[1.7, -0.95, 0.4], [2.06, -1.0, 0.5], [2.2, -1.16, 0.6]], 0.05, "rust");
    return [0.24, -0.42, 0.07];
  },
  /** A book in a case of plate, open at today's page. */
  logbook(y) {
    const leaf = (s) => {
      const at = (u) => s * (0.1 + u); y.box(at(0.86), 0, -0.14, 1.78, 2.5, 0.12, "blue", 0.03, 0.12); for (let i = 0; i < 5; i++) y.box(at(0.8 - 0.012 * i), 0, -0.02 + 0.035 * i, 1.58 - 0.02 * i, 2.26 - 0.02 * i, 0.03, "name", 0.006);
      for (let r = 0; r < 9; r++) { let q = 0.18; while (q < 1.4) { const n = 0.06 + 0.2 * y.r(); if (q + n > 1.45) break; if (y.r() < 0.86) y.box(at(q + n / 2), 0.86 - r * 0.215, 0.15, n, 0.07, 0.012, y.r() < 0.12 ? "wine" : "deep", 0.002); q += n + 0.07; } }
      for (const h of [1.12, -1.12]) y.box(at(1.6), h, -0.18, 0.3, 0.3, 0.2, "steel", 0.03, 0.08);
    };
    leaf(-1); leaf(1); y.rod([0, -1.3, -0.04], [0, 1.3, -0.04], 0.09, 0.09, "steel", 18); for (const h of [-0.9, -0.3, 0.3, 0.9]) y.turned([0, h - 0.05, 0.02], [0, 1, 0], [[0, 0.13], [0.1, 0.13]], "bone", 24);
    y.plate([[-0.1, 0], [0.1, 0], [0.13, -1.9], [0, -1.78], [-0.13, -1.9]].map(([a, b]) => [a + 0.62, b + 0.5]), 0.17, 0.02, "wine", 0.004);
    return [-0.34, 0.42, 0.16];
  },
  /** Six-sided mirrors on a frame that has come loose; one of them hangs. */
  beacon(y) {
    const hex = (x, h, r) => Array.from({ length: 6 }, (_, i) => [x + r * Math.cos((i + 0.5) * 1.0472), h + r * Math.sin((i + 0.5) * 1.0472)]), step = 0.98;
    for (const [a, b] of [[0, 0], [1, 0], [-1, 0], [0.5, 0.866], [-0.5, 0.866], [0.5, -0.866]]) { const [x, h] = [a * step, b * step]; y.plate(hex(x, h, 0.55), 0, 0.09, "steel", 0.02); y.plate(hex(x, h, 0.49), 0.07, 0.05, "mirror", 0.02); y.rod([x, h, 0], [x * 0.35, h * 0.35, -0.9], 0.035, 0.035, "bone", 10); }
    y.plate(hex(0, 0, 0.55).map(([a, b]) => [a * 0.92 - 0.72, b - 1.12]), 0.24, 0.09, "steel", 0.02); y.plate(hex(0, 0, 0.49).map(([a, b]) => [a * 0.92 - 0.72, b - 1.12]), 0.31, 0.05, "mirror", 0.02); y.pipe([[-0.5, -0.66, 0.02], [-0.6, -0.8, 0.16], [-0.66, -0.9, 0.26]], 0.03, "rust");
    y.truss([0, 0, -0.85], [0.1, 0.1, -2.6], 0.42, 0.035, "steel", 5); y.turned([0, 0, -0.95], [0, 0, 1], [[0, 0.32], [0.16, 0.32], [0.2, 0.22], [0.2, 0.01]], "wall", 32);
    return [0.3, -0.62, 0.08];
  },
};
export const OF_WRECKS = Object.fromEntries(Object.entries(FINDS).map(([k, make], i) => [k, () => { const y = new Yard(60 + i), turn = make(y), g = y.group(); g.rotation.set(...turn); return [g, { W: 760, H: 560, wide: 5, far: 14, reach: 3.6 }]; }]));
