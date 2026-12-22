// How a hunter's own rule looks in the water (the owner, 2026-12-21: "I want to make the mechanic something that a human
// will infer, without text, simply from how the visual elements work"): the line from a tail to each it will hit, the ring of
// bubbles round her places and the foam in those it has closed, the line of air a bird falls down, and the bird on it. What
// is where is the scene's; what a rule comes to, own.ts's.

import type { Act } from "../../skin/palette.ts";
import { p as C } from "../../skin/palette.ts";
import { drawFlat } from "./cast.ts";
import type { Measure, Pt } from "./measure.ts";
import { TAU, along, clamp, lerp, smooth } from "./measure.ts";
import type { Actor, Scene } from "./scene.ts";
import { sizeOf } from "./size.ts";
import type { G } from "./skin-paint.ts";
import { WATER, sting } from "./skin-paint.ts";
import { atTheTop, byHunter, cellOf, falls } from "./stand.ts";

/** One ball of foam, cased in the animals' own ink. */
function ball(g: G, x: number, y: number, r: number, alpha: number, solid = true): void {
  if (r < 0.6 || alpha < 0.02) return;
  g.globalAlpha = alpha;
  g.beginPath();
  g.arc(x, y, r, 0, TAU);
  g.fillStyle = solid ? C.foam : "rgba(252,255,245,.3)";
  g.fill();
  g.strokeStyle = solid ? C.ink : C.foam;
  g.lineWidth = solid ? 2 : 1.8;
  g.stroke();
  if (r < 5) return;
  g.beginPath();
  g.arc(x - r * 0.1, y - r * 0.1, r * 0.6, 3.3, 4.5);
  g.strokeStyle = "rgba(110,170,160,.75)";
  g.lineWidth = 2;
  g.stroke();
}

/** A number from 0 to 1 that is always the same for the same `i`. */
const dice = (i: number, k: number): number => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

/** The foam in one of her places: `open` 1 full to the brim, less the bubbles that come up through one that is about to go. */
function froth(g: G, i: number, m: Measure, open: number, next: boolean, clock: number): void {
  const q = cellOf(i, m);
  g.save();
  if (next) {
    // It comes up through the floor of the place, faster and faster, and has not filled it yet.
    for (let j = 0; j < 22; j++) {
      const t = (clock * (0.34 + 0.3 * dice(j, 1)) + dice(j, 2)) % 1;
      const x = q.x + (dice(j, 3) * 2 - 1) * q.rx * 0.82 + 5 * Math.sin(clock * 2.4 + j);
      ball(g, x, q.y + q.ry * (0.92 - 1.75 * t), (3 + 6.5 * dice(j, 4)) * smooth(0, 0.2, t), 0.95 * (1 - smooth(0.72, 1, t)) * smooth(0, 0.3, open), j % 3 === 0);
    }
    for (let j = 0; j < 9; j++) ball(g, q.x + ((j + 0.5) / 4.5 - 1) * q.rx * 0.86, q.y + q.ry * 0.9 + 3 * Math.sin(clock * 2 + j * 1.7), 9 + 6 * dice(j, 5), smooth(0, 0.3, open));
  } else {
    const wide = 5;
    const rows = Math.max(5, Math.round((wide * q.ry) / q.rx));
    for (let r = rows; r >= 0; r--) for (let j = 0; j <= wide; j++) {
      const k = r * 11 + j + i * 97;
      // It fills from the floor of the place up.
      const full = smooth(0, 0.3, open * 1.35 - 1.05 * (1 - r / rows));
      const x = q.x + (((j + (r % 2) * 0.5) / (wide + 0.5)) * 2 - 1) * q.rx * 0.9;
      const y = q.y + ((r / rows) * 2 - 1) * q.ry * 0.88;
      ball(g, x + 2.4 * Math.sin(clock * 0.9 + k), y + 2 * Math.cos(clock * 1.1 + k * 1.3), (q.rx / wide) * (0.84 + 0.5 * dice(k, 6)) * full, 1);
    }
  }
  g.restore();
}

/** The ring of bubbles round her places, going round. */
function girdle(g: G, m: Measure, clock: number, alpha: number): void {
  const { x, y, rx, ry } = m.wait;
  const n = Math.round((2 * (rx + ry)) / 26);
  g.save();
  for (let i = 0; i < n; i++) {
    const t = ((i / n) * TAU + clock * 0.12) % TAU;
    const [c, s] = [Math.cos(t), Math.sin(t)];
    // Nearly a box, with round corners.
    const k = (Math.abs(c) ** 6 + Math.abs(s) ** 6) ** (-1 / 6);
    ball(g, x + (rx + 7) * c * k + 2 * Math.sin(clock * 1.7 + i), y + (ry + 2) * s * k + 2 * Math.cos(clock * 1.3 + i), 5 + 6 * dice(i, 7), alpha * 0.95, i % 4 !== 0);
  }
  g.restore();
}

/** A straight line of air down through the water, from the top of it: `to` its foot. */
function plumb(g: G, from: Pt, to: Pt, clock: number, alpha: number, seed: number): void {
  const d = Math.hypot(to.x - from.x, to.y - from.y);
  if (alpha < 0.02 || d < 12) return;
  const n = Math.floor(d / 17);
  g.save();
  for (let i = 0; i < n; i++) {
    const u = ((i + (clock * 0.8 + seed) % 1) / n) % 1;
    ball(g, lerp(to.x, from.x, u) + 2.6 * Math.sin(i * 2.1 + clock * 2.4), lerp(to.y, from.y, u), 2.4 + 3.4 * dice(i, 8 + Math.floor(seed)), alpha * (1 - 0.55 * u), false);
  }
  g.restore();
}

/** Under the animals: what the ring has closed, and the lines of air the birds came down. */
export function paintOwnUnder(g: G, s: Scene, act: Act): void {
  const { m, board: b, clock } = s;
  if (b.hunter?.own?.count?.what === "places") girdle(g, m, clock, 1);
  for (const [i, x] of s.foams) froth(g, i, m, clamp(x.open), x.next, clock);
  for (const k of b.kin) {
    const a = s.actor(k.fig);
    if (a !== undefined && falls(k) && !a.gone) plumb(g, { x: a.x, y: -8 }, { x: a.x, y: a.y - a.h * 0.5 }, clock, 0.85 * clamp(a.fade) * (1 - clamp(a.dead)), a.seed);
  }
  // A bird of the flock is what each of its strikes is: it goes down the strike's own line, and back up it.
  if (!atTheTop(b.hunter) || s.calm) return;
  const h = sizeOf("gannet", "kin").h;
  for (const l of s.lanes.values()) if (byHunter(l.way.lane.ref) && l.surge > 30) {
    const q = along(l.way.way, l.surge);
    drawFlat(g, { art: "gannet", x: q.x, y: q.y, h, rot: Math.atan2(-q.dy, -q.dx) - DOWN, f: -1, roll: 0 }, act, 1);
  }
  for (const x of s.backs) {
    const u = clamp((clock - x.at) / 0.6);
    const q = along(x.way, x.way.len * (1 - u * u));
    drawFlat(g, { art: "gannet", x: q.x, y: q.y, h, rot: Math.atan2(-q.dy, -q.dx) - DOWN, f: -1, roll: 0 }, act, 1 - smooth(0.75, 1, u));
  }
}
/** Its drawing hangs head down: how far that is from the way it goes. */
const DOWN = 1.25;

/** Where the hunter's tail ends; before it is first drawn, about there. */
export const tipOf = (s: Pick<Scene, "tip">, a: Pick<Actor, "x" | "y" | "w" | "h">): Pt => s.tip ?? { x: a.x + a.w * 0.1, y: a.y - a.h * 0.46 };

/** Over the animals: the tail's line to each of hers it will hit. */
export function paintOwnOver(g: G, s: Scene): void {
  const h = s.board.hunter;
  const H = h === null ? undefined : s.actor(h.fig);
  if (H === undefined || s.tails.size === 0) return;
  const A = tipOf(s, H);
  for (const [id, t] of s.tails) {
    const f = s.actor(`f${id}`);
    if (f === undefined || f.gone) continue;
    const to = { x: f.x + f.w * 0.12, y: f.y - f.h * 0.5 - 4 };
    const mid = { x: lerp(A.x, to.x, 0.46), y: Math.min(A.y, to.y) - 26 - 0.03 * Math.abs(A.x - to.x) };
    const u = clamp(t.open);
    const at = (v: number): Pt => ({ x: (1 - v) ** 2 * A.x + 2 * v * (1 - v) * mid.x + v * v * to.x, y: Math.max(7, (1 - v) ** 2 * A.y + 2 * v * (1 - v) * mid.y + v * v * to.y) });
    g.save();
    g.lineCap = "round";
    g.lineJoin = "round";
    for (const [w, ink] of [[6.4, C.ink], [2.8, WATER.hers]] as const) {
      g.strokeStyle = ink;
      g.lineWidth = w;
      g.beginPath();
      for (let i = 0; i <= 26; i++) {
        const q = at((i / 26) * u);
        if (i === 0) g.moveTo(q.x, q.y);
        else g.lineTo(q.x, q.y);
      }
      g.stroke();
    }
    g.restore();
    const end = at(u);
    const near = at(Math.max(0, u - 0.05));
    sting(g, end.x, end.y, Math.atan2(end.y - near.y, end.x - near.x), 13, WATER.onHer, s.clock + id, smooth(0.8, 1, u));
  }
}
