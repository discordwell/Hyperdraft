// What her arms hold up: a card's empty place, dotted and shaded as every place in this water is, with the picture of
// what it is for: a cloud of ink, or, once a card is meant for it, what that card's colour would do. And the three
// choices of a card with no colour. Told where and how much; keeps nothing.

import type { Colour } from "../base/cards.ts";
import type { Pt } from "../../client/board/measure.ts";
import { TAU, clamp, lerp, smooth } from "../../client/board/measure.ts";
import type { Act } from "../../skin/palette.ts";
import { p as C } from "../../skin/palette.ts";
import { sign } from "../../client/board/skin-paint.ts";
import { IN_INK, emblem } from "./cloud.ts";

type G = CanvasRenderingContext2D;
type Box = Pt & { readonly w: number; readonly h: number; readonly rot: number };

/** The cloud of the game's own ink mark (skin/marks.ts `ink`), on 24 by 24. */
const CLOUD = new Path2D("M1 19Q6 19 6 14A5 5 0 0 1 8 5A6 6 0 0 1 19 8C26 10 22 20 16 18Q13 21 10 18Q6 22 1 19");

function card(w: number, h: number): Path2D {
  const path = new Path2D();
  path.roundRect(-w / 2, -h / 2, w, h, Math.min(w, h) * 0.11);
  return path;
}

/**
 * A card's empty place. `show`: 1 awake, less in her sleep. `lit`: a card is looked at or held that could go there. `on`:
 * what stands in it, and how much: none is her ink.
 */
export function place(g: G, act: Act, q: Box, o: { readonly show: number; readonly lit: number; readonly sleep: number; readonly deeds: readonly Colour[]; readonly told: number; readonly clock: number }): void {
  const { show, lit, clock } = o;
  if (show < 0.02) return;
  const awake = 1 - o.sleep;
  g.save();
  g.translate(q.x, q.y);
  g.rotate(q.rot);
  const path = card(q.w, q.h);
  const k = q.w / 86;
  g.globalAlpha = show * 0.8;
  g.fillStyle = `rgba(38,20,54,${lerp(0.42, 0.62, lit)})`;
  g.fill(path);
  if (lit > 0.02) {
    const f = g.createRadialGradient(0, 0, q.w * 0.1, 0, 0, q.h * 0.62);
    f.addColorStop(0, "rgba(252,255,245,0)");
    f.addColorStop(1, `rgba(252,255,245,${0.3 * lit})`);
    g.fillStyle = f;
    g.fill(path);
  }
  g.lineJoin = "round";
  g.lineCap = "round";
  g.globalAlpha = show * Math.max(0.34 * awake, 0.6 * lit);
  g.strokeStyle = C.ink;
  g.lineWidth = (5.5 + 2 * lit) * Math.max(0.6, k);
  g.stroke(path);
  g.globalAlpha = show * lerp(lerp(0.86, 0.6, o.sleep), 1, lit);
  g.strokeStyle = C.foam;
  g.lineWidth = (2.2 + 1 * lit) * Math.max(0.8, k);
  // As the other places: dots at rest, a whole line once a card may go there.
  if (lit < 0.5 && o.sleep < 0.5) g.setLineDash([2.4 * k, 8 * k]);
  g.stroke(path);
  g.setLineDash([]);
  // In her sleep it is shut, as whoever waits is.
  sign(g, "wait", 0, q.h * 0.02, q.w * 0.3, show * 0.75 * o.sleep, clock);
  // Her ink, breathing in it.
  const ink = awake * (1 - o.told);
  if (ink > 0.02) {
    const beat = 1 + 0.045 * Math.sin(clock * 2.1);
    const r = q.w * 0.37 * beat;
    g.save();
    g.globalAlpha = show * ink * 0.78;
    g.fillStyle = C.foam;
    g.translate(-r * 0.02, -q.h * 0.03 + 1.5 * Math.sin(clock * 1.3));
    g.scale(r / 12, r / 12);
    g.translate(-12, -12.5);
    g.fill(CLOUD);
    g.restore();
  }
  g.restore();
  if (o.told > 0.02 && o.deeds.length > 0 && o.deeds.length < 3) {
    const n = o.deeds.length;
    o.deeds.forEach((c, i) => {
      const y = n === 1 ? 0 : (i - 0.5) * q.h * 0.46;
      emblem(g, act, c, { x: q.x - Math.sin(q.rot) * y, y: q.y + Math.cos(q.rot) * y }, q.w * (n === 1 ? 0.4 : 0.3) * lerp(0.6, 1, o.told), clock, show * o.told);
    });
  }
}

/** Where the three choices wait in the place they come out of, each `r` round. */
export const inPlace = (q: Box, i: number): Pt & { readonly r: number } => ({ x: q.x + (i === 1 ? 0.21 : -0.21) * q.w, y: q.y + (i - 1) * q.h * 0.27, r: q.w * 0.25 });

/** One of the three things a card of no colour may do, on a drop of her ink. `on`: the one it is over. `out`: how far it has come out of the place. */
export function choice(g: G, act: Act, c: Colour, at: Pt, r: number, on: number, out: number, alpha: number, clock: number): void {
  if (alpha < 0.02) return;
  const k = r * lerp(0.88, 1.18, on);
  g.save();
  g.translate(at.x, at.y);
  if (on > 0.02) {
    const f = g.createRadialGradient(0, 0, k * 0.6, 0, 0, k * 1.8);
    f.addColorStop(0, IN_INK[c]);
    f.addColorStop(1, "rgba(255,255,255,0)");
    g.globalAlpha = alpha * on * 0.8;
    g.fillStyle = f;
    g.fillRect(-2 * k, -2 * k, 4 * k, 4 * k);
  }
  const drop = smooth(0.1, 0.7, out);
  if (drop > 0.02) {
    g.globalAlpha = alpha * drop;
    g.fillStyle = "#2b1a3f";
    g.strokeStyle = on > 0.5 ? "#fcfff5" : IN_INK[c];
    g.lineWidth = r * lerp(0.07, 0.13, on);
    // Round, with the run of a drop at its edge.
    g.beginPath();
    for (let i = 0; i <= 40; i++) {
      const a = (i / 40) * TAU;
      const q = k * (1 + 0.035 * Math.sin(a * 5 + clock * 1.7 + at.x));
      if (i === 0) g.moveTo(Math.cos(a) * q, Math.sin(a) * q);
      else g.lineTo(Math.cos(a) * q, Math.sin(a) * q);
    }
    g.closePath();
    g.fill();
    g.stroke();
  }
  g.restore();
  emblem(g, act, c, at, k * lerp(0.92, 0.7, drop), clock, alpha * lerp(0.9, 1, clamp(on + 0.4)));
}
