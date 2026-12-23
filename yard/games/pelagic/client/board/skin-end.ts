// How a hunter's end looks in the water (end.ts says where its body is by then): the dark that stands while the blow is
// held, with the light of it, the water it shoves, the ink a squid lets go of, and the sand that goes up where it lies.
// In the hand of everything here: flat colour with the animals' ink round it.

import type { Act } from "../../skin/palette.ts";
import { p as C } from "../../skin/palette.ts";
import { FIG } from "../shape.tsx";
import type { End } from "./end.ts";
import { BEFORE, darkOf, lampOf } from "./end.ts";
import { TOUCHES, hard } from "../ends.ts";
import type { Measure, Pt } from "./measure.ts";
import { TAU, clamp, lerp, smooth } from "./measure.ts";
import type { Actor, Scene } from "./scene.ts";
import type { G } from "./skin-paint.ts";
import { WATER, inkCloud, late } from "./skin-paint.ts";

/** The sand of each act's bed, and what is in its shade. */
const SAND: Readonly<Record<Act, readonly [light: string, shade: string]>> = { blue: ["#dfe0a4", "#a9b277"], sparks: ["#b3a2d6", "#7c6aa6"], bottom: ["#e2d8e4", "#a79db2"] };

/** A number from 0 to 1 that is always the same for the same `i`. */
const dice = (i: number, k: number): number => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const ended = (s: Scene): { readonly a: Actor; readonly e: End; readonly t: number } | null => {
  const a = [FIG.hero, s.board.hunter?.fig].flatMap((id) => (id === undefined ? [] : (s.actor(id) ?? []))).find((x) => x.end !== null);
  return a === undefined || a.end === null || s.calm ? null : { a, e: a.end, t: s.clock - a.end.at };
};

/** Where the blow that felled it landed: its front, a little under its middle. */
const struck = (e: End): Pt => ({ x: e.from.x + (e.hers === true ? 0.36 : -0.3) * e.long, y: e.from.y + 8 });

/** A star of `n` points about (0, 0), the longest of them the way the blow went. */
function star(n: number, r: number, cut: number, seed: number): Path2D {
  const path = new Path2D();
  for (let i = 0; i < n * 2; i++) {
    const a = ((i + 0.5 * (dice(seed, i) - 0.5)) / (n * 2)) * TAU;
    const out = i % 2 === 0 ? r * (0.7 + 0.55 * dice(seed, i + 40)) : r * cut * (0.8 + 0.4 * dice(seed, i + 80));
    const x = Math.cos(a) * out * (Math.cos(a) > 0 ? 1.4 : 0.95);
    if (i === 0) path.moveTo(x, Math.sin(a) * out);
    else path.lineTo(x, Math.sin(a) * out);
  }
  path.closePath();
  return path;
}

/** Sand thrown up along the bed: heavy rolls that go out to both sides, sink into themselves and lie down again. `u` 0 to 1 of its time. */
function sand(g: G, x: number, y: number, wide: number, high: number, u: number, seed: number, [light, shade]: readonly [string, string], n = 9): void {
  if (u <= 0 || u >= 1) return;
  const up = late(u / 0.4) * (1 - 0.55 * smooth(0.35, 1, u));
  const rolls = Array.from({ length: n }, (_, i) => {
    const v = ((i + 0.5) / n) * 2 - 1;
    const die = dice(i, seed);
    const r = high * (0.5 + 0.4 * die) * (0.4 + 0.75 * up) * (1 - 0.5 * v * v) * (1 - 0.5 * smooth(0.5, 1, u));
    return { x: x + v * wide * (0.62 + 0.5 * late(u)) + (die - 0.5) * 22, y: y - r * 0.3 - high * up * (1 - v * v) * (0.1 + 0.6 * dice(i, seed + 3)), r };
  });
  const all = new Path2D();
  for (const q of rolls) {
    all.moveTo(q.x + q.r, q.y);
    all.ellipse(q.x, q.y, q.r, q.r * 0.8, 0, 0, TAU);
  }
  g.save();
  g.lineJoin = "round";
  // Its edge goes before it does: at the last it is only a haze.
  const alpha = g.globalAlpha;
  g.globalAlpha = alpha * (1 - smooth(0.35, 0.8, u));
  g.strokeStyle = C.ink;
  g.lineWidth = 4.4;
  g.stroke(all);
  g.globalAlpha = alpha * (1 - smooth(0.5, 1, u));
  g.fillStyle = light;
  for (const q of rolls) {
    g.beginPath();
    g.ellipse(q.x, q.y, q.r, q.r * 0.8, 0, 0, TAU);
    g.fill();
  }
  g.globalAlpha = alpha * (1 - smooth(0.35, 0.8, u));
  g.strokeStyle = shade;
  g.lineCap = "round";
  g.lineWidth = 3;
  for (const [i, q] of rolls.entries()) if (i % 2 === 0) {
    g.beginPath();
    g.ellipse(q.x, q.y + q.r * 0.06, q.r * 0.66, q.r * 0.5, 0, 0.35, 2.2);
    g.stroke();
  }
  g.restore();
}

/** The bed as it is ploughed: from where its head came down (`from`) to where that is now (`to`) the sand is turned over in one long ridge, highest where it is thrown up, and stays so. */
function ridge(g: G, from: number, to: number, y: number, high: number, [light, shade]: readonly [string, string], seed: number): void {
  const long = from - to;
  if (long < 8) return;
  const n = Math.ceil(long / 38);
  const clods = Array.from({ length: n + 1 }, (_, i) => {
    const x = Math.max(to, from - i * 38);
    const fresh = Math.exp(-(x - to) / 90) * smooth(0, 60, long);
    const r = high * (0.42 + 0.26 * dice(i, seed) + 0.7 * fresh) * smooth(-30, 90, from - x);
    return { x: x + 8 * (dice(i, seed + 5) - 0.5), y: y - r * 0.24, r };
  }).filter((q) => q.r > 3);
  const all = new Path2D();
  for (const q of clods) {
    all.moveTo(q.x + q.r * 1.3, q.y);
    all.ellipse(q.x, q.y, q.r * 1.3, q.r * 0.72, 0, 0, TAU);
  }
  g.save();
  g.lineJoin = "round";
  g.strokeStyle = C.ink;
  g.lineWidth = 4.4;
  g.stroke(all);
  g.fillStyle = light;
  g.fill(all);
  g.strokeStyle = shade;
  g.lineCap = "round";
  g.lineWidth = 3;
  for (const [i, q] of clods.entries()) if (i % 3 === 1) {
    g.beginPath();
    g.ellipse(q.x, q.y + q.r * 0.1, q.r * 0.9, q.r * 0.42, 0, 0.4, 2.1);
    g.stroke();
  }
  g.restore();
}

/** When its head came down, where, and where that is now: its nose, a little into the sand. */
function ploughed(a: Actor, e: End, t: number): { readonly on: number; readonly from: number; readonly to: number } | null {
  if (e.goes !== "ploughs") return null;
  const on = t - e.hold - (e.secs - e.hold) * TOUCHES;
  const nose = (x: number): number => x - 0.94 * e.nose;
  return on <= 0 ? null : { on, from: nose(e.from.x + BEFORE * (e.to.x - e.from.x)) + 30, to: nose(a.x) + 16 };
}

/** What birds leave in the water: feathers, that rock as they come down. */
function feathers(g: G, e: End, on: number, seed: number): void {
  if (on <= 0) return;
  for (let i = 0; i < 9; i++) {
    const t = on - 0.05 * i;
    if (t <= 0) continue;
    const [die, side] = [dice(i, seed), i % 2 === 0 ? 1 : -1];
    const turn = side * Math.sin(t * (2.6 + die) + die * 6);
    g.save();
    g.translate(e.from.x + (die - 0.5) * e.long * 1.1 * late(t * 2) + 26 * turn, e.from.y + 40 * late(t * 3) + (46 + 60 * dice(i, seed + 2)) * t);
    g.rotate(0.9 * turn + side * 0.5);
    g.beginPath();
    g.moveTo(-15, 0);
    g.quadraticCurveTo(-2, -9, 15, -2);
    g.quadraticCurveTo(2, 8, -15, 0);
    g.closePath();
    g.strokeStyle = C.ink;
    g.lineWidth = 3.6;
    g.stroke();
    g.fillStyle = i % 3 === 0 ? "#3b3550" : "#fbfaf0";
    g.fill();
    g.lineWidth = 1.4;
    g.beginPath();
    g.moveTo(-20, 1);
    g.lineTo(9, -1);
    g.stroke();
    g.restore();
  }
}

/** The ground it comes down on, in the stage's units. */
export const groundAt = (m: Measure): number => m.food.y + 24;
/** How long the sand is in the water: longer than an ordinary body takes to lie still, and gone before the page turns from a boss. */
const settles = (e: End): number => Math.min(1.5 * e.rest, Math.max(0.6, 0.8 * e.rest));

/** Under the animals: the water dark about the blow, the ink it lets go of, its shadow on the bed and the sand behind it. */
export function paintEndUnder(g: G, s: Scene, act: Act): void {
  const q = ended(s);
  if (q === null) return;
  const { a, e, t } = q;
  const { m } = s;
  const held = 1 - smooth(e.hold, e.hold + 0.16, t);
  if (e.hers === true) {
    // It goes dark and stays so, but for the water she is in.
    const k = Math.max(0.7 * (t < e.hold ? 1 : 0), darkOf(e, s.clock));
    const f = g.createRadialGradient(a.x, a.y, 40, a.x, a.y, lerp(m.W * 0.8, m.W * 0.42, darkOf(e, s.clock)));
    f.addColorStop(0, WATER.dim(0.1 * k));
    f.addColorStop(0.45, WATER.dim(0.66 * k));
    f.addColorStop(1, WATER.dim(0.93 * k));
    g.fillStyle = f;
    g.fillRect(-20, -20, m.W + 40, m.H + 40);
    // Down to its foot, where the floor of the hand has gone into the same dark (fight.tsx).
    const down = darkOf(e, s.clock), foot = g.createLinearGradient(0, groundAt(m) - 60, 0, m.H);
    foot.addColorStop(0, WATER.dim(0));
    foot.addColorStop(1, WATER.dim(down));
    g.fillStyle = foot;
    g.fillRect(-20, groundAt(m) - 60, m.W + 40, m.H - groundAt(m) + 80);
  } else if (e.goes === "dims" && e.dark === undefined && t > e.hold) {
    // The water is as dark as it is without that light, but for what it gives as it catches.
    const { lamp, dark } = lampOf(e, s.clock);
    const f = g.createRadialGradient(a.x, a.y, 30, a.x, a.y, m.W * 0.6);
    f.addColorStop(0, WATER.dim(0.5 * dark * (1 - Math.min(1, lamp))));
    f.addColorStop(1, WATER.dim(0.62 * dark));
    g.fillStyle = f;
    g.fillRect(-20, -20, m.W + 40, m.H + 40);
  } else if (held > 0.01) {
    const p = struck(e);
    const f = g.createRadialGradient(p.x, p.y, 60, p.x, p.y, m.W * 0.8);
    f.addColorStop(0, WATER.dim(0.1 * held));
    f.addColorStop(0.3, WATER.dim(0.62 * held));
    f.addColorStop(1, WATER.dim(0.86 * held));
    g.fillStyle = f;
    g.fillRect(-20, -20, m.W + 40, m.H + 40);
  }
  if (e.goes === "slack" && t > e.hold) {
    const u = (t - e.hold) / (e.secs + e.rest - e.hold);
    inkCloud(g, e.from.x + e.long * 0.1, e.from.y + 30 * u, e.long * lerp(0.2, 0.62, late(u * 1.6)), s.clock, 0.95 * smooth(0, 0.06, u) * (1 - smooth(0.5, 1, u)), a.seed);
  }
  if (e.goes === "up") return;
  const y = groundAt(m);
  const near = clamp((a.y - e.from.y) / Math.max(1, e.to.y - e.from.y));
  if (near > 0.05) {
    g.save();
    g.globalAlpha *= 0.34 * near;
    g.fillStyle = C.ink;
    g.beginPath();
    g.ellipse(a.x, y, e.long * lerp(0.2, 0.46, near), 15 * near, 0, 0, TAU);
    g.fill();
    g.restore();
  }
  const ploughs = ploughed(a, e, t);
  if (ploughs !== null) {
    ridge(g, ploughs.from + 0.4 * e.nose, ploughs.to + 26, y - 16, 46, [SAND[act][1], SAND[act][1]], a.seed);
    sand(g, ploughs.from, y - 8, e.nose * 0.7, 80, ploughs.on / 0.9, a.seed, [SAND[act][1], SAND[act][1]], 7);
  } else if (e.goes !== "ploughs") sand(g, a.x + (e.middle ?? 0), y - 8, e.long * 0.6, hard(e.goes) ? 104 : 62, (t - e.secs) / settles(e), a.seed, [SAND[act][1], SAND[act][1]], 8);
}

/** Over the animals: the light of the blow, the wave that goes out from it through all of the water, and the sand before the body. */
export function paintEndOver(g: G, s: Scene, act: Act): void {
  const q = ended(s);
  if (q === null) return;
  const { a, e, t } = q;
  const { m } = s;
  const p = struck(e);
  const on = t - e.hold;
  const flies = clamp(on / 0.16);
  g.save();
  g.translate(p.x, p.y);
  g.lineJoin = "round";
  if (flies < 1) {
    // It stands while the water does, drawn anew as a hand would, and then flies apart.
    const nth = Math.floor(t * 24) % 3;
    const R = 112 * lerp(0.7, 1, clamp(t / 0.03)) * (1 + 0.5 * late(flies));
    const body = star(11, R, 0.46, 9 + nth);
    if (on > 0) body.addPath(star(11, R * 1.05 * flies, 0.6, 14));
    g.strokeStyle = C.ink;
    g.lineWidth = 8;
    g.stroke(body);
    g.fillStyle = WATER.flash;
    g.fill(body, "evenodd");
    if (on <= 0) {
      g.fillStyle = e.hers === true ? WATER.hers : WATER.foeLoss;
      g.fill(star(10, R * 0.55, 0.5, 21 + nth));
      g.fillStyle = "#ffffff";
      g.fill(star(8, R * 0.3, 0.55, 31));
    }
  }
  // Two crests of it, the first across the whole of the water.
  for (const [wait, far, thick] of [[0, 1500, 34], [0.09, 900, 20]] as const) {
    const v = clamp((on - wait) / 0.62);
    if (v <= 0 || v >= 1) continue;
    const r = lerp(70, far, late(v));
    const w = thick * (1 - v);
    g.globalAlpha = 0.85 * (1 - v) ** 1.2;
    const crest = new Path2D();
    crest.ellipse(0, 0, r, r * 0.62, 0, 0, TAU);
    crest.ellipse(r * 0.012, 0, Math.max(1, r - w), Math.max(1, (r - w) * 0.62), 0, TAU, 0, true);
    crest.closePath();
    g.strokeStyle = C.ink;
    g.lineWidth = 3.4 * (1 - v);
    g.stroke(crest);
    g.fillStyle = e.hers === true ? WATER.onHer : WATER.onHunter;
    g.fill(crest);
  }
  g.restore();
  if (e.goes === "up") feathers(g, e, on, a.seed);
  else if (e.goes === "ploughs") {
    const ploughs = ploughed(a, e, t);
    if (ploughs === null) return;
    ridge(g, ploughs.from + 0.2 * e.nose, ploughs.to - 12, groundAt(m) + 8, 34, SAND[act], a.seed + 7);
    // It is thrown up before its head for as long as that goes on.
    sand(g, ploughs.to - 16, groundAt(m) + 6, 0.4 * e.nose + 40, 58, ploughs.on / (0.7 + (e.secs - e.hold) * (1 - TOUCHES)), a.seed + 7, SAND[act], 6);
  } else sand(g, a.x + (e.middle ?? 0) - 10, groundAt(m) + 10, e.long * 0.54, hard(e.goes) ? 62 : 38, (t - e.secs - 0.02) / settles(e), a.seed + 7, SAND[act]);
}
