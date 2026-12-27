// Somebody behind a mower, on their way over a lawn. It is made of the parts of drawn/, whose own pictures have mowers only
// in the window of the last morning. A step is drawn once and then shown again: ten of them are a whole pace.
import { Figure } from "./drawn/body.js";
import { MOW, mowing } from "./drawn/cast.js";
import { paint } from "./drawn/index.js";
import { blank, walk } from "./drawn/pose.js";
import { Raster } from "./drawn/raster.js";
import { someone } from "./drawn/who.js";

/** Wider than the sheet of drawn/, for the mower before them. */
export const MOWS = { w: 176, h: 158, feet: 148 };
const STEPS = 10, STYLE = 0.55, COLOURS = ["#5a86a8", "#d8a63c", "#7a9a4c", "#a8605a", "#4f8f86", "#c0784a", "#8c6a9a"];
/** How long a pace takes them, s, and how far they come with it for one point of their height. */
export const PACE = { s: 0.72, far: 0.3 };

const pens = new Map(), drawn = new Map(), shown = new WeakMap();
function penOf(zoom) {
  const key = zoom.toFixed(3);
  if (!pens.has(key)) {
    if (pens.size > 2) (pens.clear(), drawn.clear());
    const w = Math.round(MOWS.w * zoom), h = Math.round(MOWS.h * zoom), r = new Raster(w, h, Math.round(MOWS.feet * zoom), { zoom });
    pens.set(key, { key, w, h, r, f: new Figure(r) });
  }
  return pens.get(key);
}
function step(who, seed, zoom, n) {
  const pen = penOf(zoom), key = `${who}/${seed}/${pen.key}/${n}`;
  if (!drawn.has(key)) {
    // Bryce brings his own.
    const c = blank(), p = who === "rival" ? someone(who) : mowing(() => someone(who), COLOURS[seed % COLOURS.length]);
    walk(c, n / STEPS, STYLE);
    MOW(c);
    c.yaw += 14;
    c.headYaw -= 26;
    const data = new Uint8ClampedArray(pen.w * pen.h * 4);
    pen.r.paint(data, pen.f.draw(p, c));
    drawn.set(key, { w: pen.w, h: pen.h, data });
  }
  return [key, drawn.get(key)];
}
/** `t`: seconds on the way. */
export function drawMower(canvas, who, { seed, t, zoom }) {
  const [key, picture] = step(who, seed, zoom, Math.floor((t / PACE.s) * STEPS + seed * 3) % STEPS);
  if (shown.get(canvas) === key) return;
  shown.set(canvas, key);
  paint(canvas, picture);
}
