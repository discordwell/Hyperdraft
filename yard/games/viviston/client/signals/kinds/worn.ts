// What use leaves on smooth metal: a fine grain, long scratches, and a cool light from above along its upper edge (asked
// for by the lead, 2026-12-23). A skin is made once for each part, in the part's own place, and lies over its colours, so it goes with it.

import type { G } from "../scene.ts";

const SIDE = 256;
let tile: HTMLCanvasElement | null = null, row = 0;
/** The same number for the same place, from 0 to 1; the field meets itself at its ends. */
const some = (x: number, y: number, seed: number): number => { const n = Math.sin(x * 127.1 + y * 311.7 + seed * 74.7) * 43758.5453; return n - Math.floor(n); };
function field(x: number, y: number, wide: number, high: number, seed: number): number {
  const u = (x / SIDE) * wide, v = (y / SIDE) * high, i = Math.floor(u), j = Math.floor(v), p = u - i, q = v - j, a = p * p * (3 - 2 * p), b = q * q * (3 - 2 * q), at = (k: number, l: number): number => some((i + k) % wide, (j + l) % high, seed);
  return (at(0, 0) * (1 - a) + at(1, 0) * a) * (1 - b) + (at(0, 1) * (1 - a) + at(1, 1) * a) * b;
}
/** Makes some rows more of the grain; true: it is there. */
function grained(): boolean {
  if (tile === null) { tile = document.createElement("canvas"); tile.width = tile.height = SIDE; }
  if (row >= SIDE) return true;
  const g = tile.getContext("2d") as G, rows = 16, im = g.createImageData(SIDE, rows);
  for (let y = 0; y < rows; y++) for (let x = 0; x < SIDE; x++) {
    // Broad stains, streaks along it, and dust.
    const Y = row + y, n = 0.44 * field(x, Y, 5, 7, 1) + 0.34 * field(x, Y, 9, 46, 2) + 0.22 * some(x, Y, 3) - 0.5, at = (y * SIDE + x) * 4, light = n > 0;
    im.data[at] = light ? 206 : 9; im.data[at + 1] = light ? 214 : 13; im.data[at + 2] = light ? 206 : 15; im.data[at + 3] = Math.min(120, Math.abs(n) * (light ? 190 : 330));
  }
  g.putImageData(im, 0, row); row += rows;
  return row >= SIDE;
}

type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
/** Dots of a skin to a unit of its part. */
const FINE = 1.6;
const skins = new Map<string, { readonly w: number; readonly skin: HTMLCanvasElement }>();
/** Until when skins may be made in this picture (one always may), how many were, and whether one was not. */
let until = Infinity, made = 0, lacks = false;
/** A scratch: thin at both ends, light, with its dark side below it. */
function scratch(c: G, x: number, y: number, long: number, way: number, bends: number, much: number, wide: number): void {
  const to = { x: x + Math.cos(way) * long, y: y + Math.sin(way) * long };
  for (const [off, rgb, a, w] of [[wide, "6,9,11", 0.5 * much, wide * 1.3], [0, "208,220,216", much, wide]] as const) {
    const f = c.createLinearGradient(x, y, to.x, to.y);
    for (const [at, k] of [[0, 0], [0.18, 1], [0.55, 0.45], [0.8, 0.8], [1, 0]] as const) f.addColorStop(at, `rgba(${rgb},${a * k})`);
    c.lineWidth = w; c.strokeStyle = f; c.beginPath(); c.moveTo(x, y + off); c.quadraticCurveTo((x + to.x) / 2, (y + to.y) / 2 + bends + off, to.x, to.y + off); c.stroke();
  }
}
/** Lays the skin of the part `name` over it. `shape`: its outline; `edge`: the line of its upper edge, where the light from above lies; `long`: how much longer than wide the grain is. */
export function worn(g: G, name: string, box: Box, shape: (g: G) => void, edge: (g: G) => void, { long = 1.6, scratches = 1, nicks = 4 }: { readonly long?: number; readonly scratches?: number; readonly nicks?: number } = {}): void {
  const had = skins.get(name);
  let skin = had !== undefined && Math.abs(had.w - box.w) < 1 ? had.skin : null;
  if (skin === null) {
    if (tile === null || (made > 0 && performance.now() > until)) { lacks = true; return; }
    made++;
    skin = document.createElement("canvas"); skin.width = Math.ceil(box.w * FINE); skin.height = Math.ceil(box.h * FINE);
    const c = skin.getContext("2d") as G, seed = [...name].reduce((n, v) => n * 1.7 + v.charCodeAt(0) * 0.013, 0), r = (i: number, k: number): number => some(i + 1, k, seed), X = (i: number): number => box.x + box.w * r(i, 5), Y = (i: number): number => box.y + box.h * (0.1 + 0.76 * r(i, 6));
    c.scale(FINE, FINE); c.translate(-box.x, -box.y);
    const grain = c.createPattern(tile, "repeat")!; grain.setTransform(new DOMMatrix([long * 0.7, 0, 0, 0.7, 180 * r(1, 1), 180 * r(2, 1)]));
    c.fillStyle = grain; c.fillRect(box.x, box.y, box.w, box.h);
    // A few long ones, one with a finer one beside it; and short nicks, each its own way.
    for (let i = 0; i < scratches; i++) {
      const way = 0.7 * (r(i, 8) - 0.5), l = Math.min(box.w * 0.7, 50 + 90 * r(i, 7)), x = X(i) - l * 0.3, y = Y(i), bends = 9 * (r(i, 10) - 0.5);
      scratch(c, x, y, l, way, bends, 0.6, 0.75); if (i % 2 === 0) scratch(c, x + l * 0.2, y + 2.6, l * 0.55, way + 0.03, bends * 0.5, 0.34, 0.5);
    }
    for (let i = 20; i < 20 + nicks; i++) scratch(c, X(i), Y(i), 5 + 15 * r(i, 7) ** 2, 3 * (r(i, 8) - 0.5), 0, 0.2 + 0.4 * r(i, 9), 0.6);
    // Broken, where the metal is dull.
    for (const [wide, much] of [[5, 0.16], [1.5, 0.74]] as const) { c.lineWidth = wide; c.strokeStyle = `rgba(190,216,228,${much})`; c.setLineDash(wide < 2 ? [46, 3, 18, 7, 74, 2] : []); c.beginPath(); edge(c); c.stroke(); }
    c.globalCompositeOperation = "destination-in"; c.fillStyle = "#000"; c.beginPath(); shape(c); c.fill();
    skins.set(name, { w: box.w, skin });
  }
  g.drawImage(skin, box.x, box.y, box.w, box.h);
}
let scrap: G | null = null;
/** Its making takes so long of every picture, ms: none is late for it, and it still begins soon. */
const SPENDS = 2.5;
/** Makes the skins of what `draw` draws, some in every picture; true: they are all there. */
export function skinned(draw: (g: G) => void): boolean {
  until = performance.now() + SPENDS; made = 0; lacks = false;
  while (!grained()) if (performance.now() > until) { until = Infinity; return false; }
  scrap ??= document.createElement("canvas").getContext("2d") as G;
  draw(scrap); until = Infinity;
  return !lacks;
}
