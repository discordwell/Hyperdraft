// A thing to wear, shown on him: he is one flat shape and only the piece has its colours, so that one sees at once what it is
// and where it goes. By itself a strap or two sleeves say neither (a player by hand, 2026-12-27). Made of the parts of drawn/.
import { Figure } from "./drawn/body.js";
import { hexRgb, toLab } from "./drawn/colour.js";
import { GEAR } from "./drawn/gear.js";
import { hero } from "./drawn/hero.js";
import { blank } from "./drawn/pose.js";
import { Raster } from "./drawn/raster.js";

/** What tells one glove from another: its leather or rubber, how far the cuff goes, and whether there is one or two. */
const GLOVES = {
  dish: { ink: [226, 121, 154], cuff: 8, two: true, roll: true },
  golf: { ink: [238, 233, 220], cuff: 3, strap: [150, 160, 176] },
  driving: { ink: [150, 92, 54], cuff: 3, two: true, holes: true },
  mitts: { ink: [98, 74, 68], cuff: 6, two: true, bare: true },
  work: { ink: [214, 172, 92], cuff: 7, two: true, palm: [122, 86, 58] },
};
/** The Work Gloves came after the figure (2026-12-29), and are put on him from here. */
GEAR.work = { place: "gloves", spare: true, name: "Work Gloves", put(p) { p.colours.canvasG = toLab(hexRgb("#d6ac5c")); p.wear.gloves = { mat: "canvasG", cuff: 3.4, wide: 1 }; } };
const LINE = [30, 24, 30], SKIN = [[234, 162, 115], [205, 134, 96]];
/** A glove is drawn by itself with its fingers up: on his hand it is six dots, which are nothing (a player by hand, 2026-12-27). Null where there is none of that name. */
export function gloves(id) {
  const g = GLOVES[id];
  if (g === undefined) return null;
  const one = 18, h = 24 + g.cuff, w = g.two ? one * 2 + 1 : one, data = new Uint8ClampedArray(w * h * 4), at = new Map();
  const fill = (x0, x1, y0, y1, n) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) at.set(y * one + x, n(x, y)); };
  const tone = (n) => g.ink.map((c) => Math.round(Math.min(255, c * n)));
  // Four fingers, the palm, the thumb and the cuff; what lies to the left has the light.
  // Without fingers of its own it has his in it: that is how it is told from the other brown pair (a player by hand, 2026-12-28).
  for (const [x, top] of [[2, 4], [5, 2], [8, 1], [11, 3]]) {
    fill(x, x + 1, top, 11, (at) => tone(at === x ? 1.14 : 0.92));
    if (g.bare) fill(x, x + 1, top, 7, (at) => SKIN[at === x ? 0 : 1]);
  }
  fill(2, 12, 12, 20, (x, y) => tone(y === 12 || x < 4 ? 1.14 : x > 9 || y > 18 ? 0.8 : 1));
  for (const [x, y0, y1] of [[13, 14, 18], [14, 11, 16], [15, 10, 14]]) fill(x, x, y0, y1, (_, y) => (g.bare && y < 13 ? SKIN[1] : tone(x === 13 ? 1 : 0.88)));
  if (g.palm) fill(5, 10, 13, 19, (x) => g.palm.map((c) => Math.round(c * (x > 8 ? 0.85 : 1))));
  if (g.holes) for (const x of [3, 6, 9, 11]) fill(x, x, 13, 14, () => LINE);
  if (g.strap) fill(5, 12, 18, 20, () => g.strap), fill(4, 4, 7, 7, () => tone(0.7));
  fill(g.roll ? 1 : 3, g.roll ? 13 : 11, 22, 21 + g.cuff, (x, y) => tone(g.roll && y > 19 + g.cuff ? 1.25 : x > 9 ? 0.72 : 0.88));
  const put = (x, y, c, mirrored) => data.set([...c, 255], (y * w + (mirrored ? w - 1 - x : x)) * 4);
  for (const mirrored of g.two ? [false, true] : [false])
    for (let y = 0; y < h; y++)
      for (let x = 0; x < one; x++) {
        const has = (dx, dy) => x + dx >= 0 && x + dx < one && at.has((y + dy) * one + x + dx), ink = at.get(y * one + x);
        if (ink !== undefined) put(x, y, ink, mirrored);
        else if (has(1, 0) || has(-1, 0) || has(0, 1) || has(0, -1)) put(x, y, LINE, mirrored);
      }
  return { w, h, data };
}

const W = 132, H = 158, FEET = 148, SHAPE = [184, 178, 166], EDGE = [148, 142, 131];
/** Square, cut about the piece with some of him round it. `data`: rgba. */
export function wornOn(id) {
  const place = GEAR[id]?.place;
  if (place === undefined) return { side: 1, data: new Uint8ClampedArray(4) };
  const glove = gloves(id);
  if (glove !== null) {
    const side = 42, data = new Uint8ClampedArray(side * side * 4), left = (side - glove.w) >> 1, top = (side - glove.h) >> 1;
    for (let y = 0; y < glove.h; y++) data.set(glove.data.subarray(y * glove.w * 4, (y + 1) * glove.w * 4), ((y + top) * side + left) * 4);
    return { side, data };
  }
  const r = new Raster(W, H, FEET, { zoom: 1 }), f = new Figure(r), c = blank(), bare = hero(0.6, {}), him = hero(0.6, { [place]: id });
  c.noSign = true;
  c.yaw = place === "head" ? -22 : -12;
  for (const p of [bare, him]) (p.sign = p.aft), (p.after = null);
  f.draw(bare, c);
  const had = [...f.mats], full = new Uint8ClampedArray(W * H * 4);
  r.paint(full, f.draw(him, c));
  const mine = [];
  for (let i = 0; i < W * H; i++) {
    if (full[i * 4 + 3] === 0) continue;
    const v = r.idx[i], x = i % W, y = (i - x) / W;
    if (v !== 0 && !had.includes(f.mats[(v - 1) >> 3])) mine.push([x, y]);
    else full.set(full[i * 4] + full[i * 4 + 1] + full[i * 4 + 2] < 190 ? EDGE : SHAPE, i * 4);
  }
  const xs = mine.map(([x]) => x), ys = mine.map(([, y]) => y);
  const box = { x0: Math.min(W, ...xs), x1: Math.max(0, ...xs), y0: Math.min(H, ...ys), y1: Math.max(0, ...ys) };
  const side = Math.max(42, Math.round(Math.max(box.x1 - box.x0, box.y1 - box.y0) * 1.12) + 9), left = Math.round((box.x0 + box.x1 - side) / 2), top = Math.round((box.y0 + box.y1 - side) / 2), data = new Uint8ClampedArray(side * side * 4);
  for (let y = 0; y < side; y++) for (let x = 0; x < side; x++) if (x + left >= 0 && x + left < W && y + top >= 0 && y + top < H) data.set(full.subarray(((y + top) * W + x + left) * 4, ((y + top) * W + x + left) * 4 + 4), (y * side + x) * 4);
  return { side, data };
}
