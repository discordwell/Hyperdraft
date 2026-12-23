// How a hunter's own rule looks in the water (the owner, 2026-12-21: "I want to make the mechanic something that a human
// will infer, without text, simply from how the visual elements work"): the line from a tail to each it will hit, the ring of
// bubbles round her places and the foam in those it has closed, the line of air a bird falls down, and the bird on it; the
// breath a whale leaves behind it, whom a belly holds and will hold, who will stand on the other side as a skin with red
// eyes, how long a seal still sleeps, and the round holes the small sharks leave. What is where is the scene's; what a rule
// comes to, own.ts's.

import type { Act } from "../../skin/palette.ts";
import { p as C } from "../../skin/palette.ts";
import { FIG } from "../shape.tsx";
import { drawFlat } from "./cast.ts";
import type { Tip } from "./cast.ts";
import type { Measure, Pt } from "./measure.ts";
import { TAU, along, clamp, lerp, smooth } from "./measure.ts";
import type { Actor, Scene } from "./scene.ts";
import { sizeOf } from "./size.ts";
import { rests } from "./sparks.ts";
import type { G } from "./skin-paint.ts";
import { LOSS, DOOM, WATER, dots, sting } from "./skin-paint.ts";
import { atTheTop, byHunter, cellOf, falls, fishSize, kinSize, landsAt, trails } from "./stand.ts";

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

/** How many bubbles a fresh whale trails. */
const BREATH = 19;
/**
 * The breath a whale has left, as the line of bubbles behind it: as much of it as of the strength of its strikes. Where
 * there was more, the water still shows it.
 */
function wake(g: G, a: Actor, m: Measure, clock: number, gets: boolean): void {
  const n = a.count?.n ?? 0;
  const far = clamp(-n);
  const from = { x: a.x + a.w * lerp(0.4, -0.18, far), y: a.y + a.h * 0.1 };
  const long = m.W + 6 - from.x;
  if (long < 40) return;
  const left = BREATH * clamp(1 - n / 2);
  g.save();
  g.globalCompositeOperation = "source-over";
  for (let i = BREATH - 1; i >= 0; i--) {
    const u = (i + 0.6) / BREATH;
    const x = from.x + long * u;
    const y = from.y + (i % 2 === 0 ? -1 : 1) * (5 + 5 * dice(i, 11)) + 2.4 * Math.sin(clock * 2.1 + i * 1.3);
    const has = clamp(left - i);
    // Before the turn it runs again its breath comes back to it, from the last bubble to the first, and has not come yet.
    const comes = gets ? clamp(Math.sin(clock * 2.6 + u * 5.2)) * (1 - has) : 0;
    if (has < 0.98) ball(g, x, y, 2.2 + (7.6 - 5 * u) * comes, lerp(0.42, 0.85, comes) * (1 - has), comes > 0.5);
    // What it still has stands close behind it, the biggest first.
    ball(g, x, y, (10.5 - 5.5 * u) * smooth(0, 0.8, has) * lerp(1, 0.8, far), 0.96 * has, i % 3 !== 2);
  }
  g.restore();
}

/** The eyes of whoever lives in a skin: they look out of the dark of it. `at`: its body's middle. */
export function redEyes(g: G, a: { readonly x: number; readonly y: number; readonly rot: number; readonly f: number; readonly w: number; readonly h: number }, clock: number, alpha: number): void {
  if (alpha < 0.03) return;
  const r = clamp(Math.min(a.w, a.h) * 0.12, 5.5, 11);
  g.save();
  g.translate(a.x, a.y);
  g.rotate(a.rot);
  g.scale(a.f < 0 ? -1 : 1, Math.sin(clock * 0.9) > 0.992 ? 0.15 : 1);
  g.globalAlpha *= alpha;
  for (const [x, k] of [[a.w * 0.12 + r * 1.15, 1.06], [a.w * 0.12 - r * 1.25, 0.94]] as const) {
    for (const [col, by, dx] of [[C.ink, 1.26, 0], [WATER.redEye, 1, 0], [C.ink, 0.36, 0.22], [C.foam, 0.16, -0.3]] as const) {
      g.fillStyle = col;
      g.beginPath();
      g.arc(x + dx * r * k, dx < 0 ? -0.4 * r : 0, r * k * by, 0, TAU);
      g.fill();
    }
    // The lid, that makes it stare.
    g.strokeStyle = C.ink;
    g.lineWidth = r * 0.42;
    g.lineCap = "round";
    g.beginPath();
    g.moveTo(x - r * 1.1, -r * 1.02);
    g.lineTo(x + r * 1.1, -r * 0.46);
    g.stroke();
  }
  g.restore();
}

/**
 * Who of hers the plan has stand on the hunt's side: a way across to where it will, and there its own outline as a skin,
 * with somebody in it. Its numbers there are the page's (water.tsx `Crossed`).
 */
function crossing(g: G, s: Scene, act: Act): void {
  if (s.board.playing) return;
  const at = landsAt(s.board, s.m);
  for (const f of s.board.fish) {
    const a = s.actor(f.fig);
    const to = at.get(f.id);
    if (a === undefined || to === undefined || a.glass < 0.05) continue;
    const { w, h } = kinSize(f);
    const on = clamp(a.glass);
    dots(g, { x: a.x + a.w * 0.3, y: a.y }, { x: to.x - w * 0.52, y: to.y }, 46, s.clock, WATER.clear, on);
    const shape = { art: f.art, x: to.x, y: to.y + (s.calm ? 0 : 3 * Math.sin(s.clock * 1.3 + f.id)), h, rot: 0, f: -1, roll: 0 };
    drawFlat(g, { ...shape, h: h * 1.08 }, act, 0.8 * on, WATER.clear);
    drawFlat(g, shape, act, 0.78 * on, WATER.gloom);
    redEyes(g, { x: shape.x, y: shape.y, rot: 0, f: -1, w, h }, s.clock, 0.95 * on);
  }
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
  const H = b.hunter === null ? undefined : s.actor(b.hunter.fig);
  if (H !== undefined && !H.gone && trails(b.hunter)) wake(g, H, m, clock, rests(b.hunter));
  crossing(g, s, act);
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

/** Where each one in a belly sits, of its middle and how big it is: as many as it can hold before it has had enough. */
const SEATS: readonly (readonly [number, number])[] = [[-0.3, -0.16], [0.36, 0.12], [-0.22, 0.46], [0.24, -0.48], [0, 0.12]];

/** Where the Swallower's belly is; before it is first drawn, about there. */
export const bellyOf = (s: Pick<Scene, "tip">, a: Pick<Actor, "x" | "y" | "w" | "h">): Tip => (s.tip !== null && s.tip.r > 0 ? s.tip : { x: a.x + a.w * 0.12, y: a.y + a.h * 0.16, r: a.h * 0.3 });

/** Whom it has swallowed sits in its belly and looks out; whom the plan has it swallow is pale there, and a way runs to its mouth from where that one still is. */
function belly(g: G, s: Scene, H: Actor, act: Act): void {
  const own = s.board.hunter!.own!;
  const at = bellyOf(s, H);
  const inside = [...own.holds, ...own.adds.slice(0, s.gulped)];
  const soon = s.board.playing ? [] : own.adds.slice(s.gulped);
  const alpha = clamp(H.fade);
  const seat = (art: string, i: number, will: boolean): void => {
    const [x, y] = SEATS[i % SEATS.length]!;
    const t = s.calm ? 0 : s.clock * 0.8 + i * 2;
    const size = fishSize({ art });
    const k = Math.min(at.r / 118, (1.15 * at.r) / size.w, (1.1 * at.r) / size.h);
    // Too full, it lies belly up, and all in it are the right way up still.
    const shape = { art, x: at.x + x * at.r + 1.6 * Math.sin(t), y: at.y + y * at.r + 1.6 * Math.cos(t * 0.8), h: size.h * k, rot: 0.1 * Math.sin(t * 0.7), f: -1, roll: 0 };
    if (will) {
      drawFlat(g, { ...shape, h: shape.h * 1.12 }, act, alpha * (0.6 + 0.25 * Math.sin(s.clock * 3)), C.foam);
      drawFlat(g, shape, act, alpha * 0.62);
    } else {
      drawFlat(g, shape, act, alpha);
      drawFlat(g, shape, act, 0.22 * alpha, WATER.gloom);
    }
  };
  inside.forEach((art, i) => seat(art, i, false));
  soon.forEach((art, i) => seat(art, inside.length + i, true));
  // Its wall is before them.
  g.save();
  g.globalAlpha = 0.13 * alpha;
  g.fillStyle = WATER.clear;
  g.beginPath();
  g.arc(at.x, at.y, at.r * 0.98, 0, TAU);
  g.fill();
  g.restore();
}

/** What the mouth of a Swallower draws at: one of hers, in the same clear skin as its belly, and the way it will go. */
function drawnIn(g: G, s: Scene, H: Actor): void {
  if (s.board.playing) return;
  for (const f of s.board.fish) {
    const a = s.actor(f.fig);
    if (f.goes !== "in" || a === undefined || a.gone) continue;
    const r = Math.max(a.w, a.h) * 0.6;
    dots(g, { x: a.x + r, y: a.y }, { x: H.x - H.w * 0.44, y: H.y - H.h * 0.14 }, 34, s.clock * 2, WATER.clear);
    g.save();
    g.translate(a.x, a.y);
    g.scale(1, 0.78);
    for (const [w, ink] of [[6, C.ink], [3, WATER.clear]] as const) {
      g.strokeStyle = ink;
      g.lineWidth = w;
      g.beginPath();
      g.arc(0, 0, r * (1 + (s.calm ? 0 : 0.03 * Math.sin(s.clock * 5))), 0, TAU);
      g.stroke();
    }
    g.globalAlpha = 0.16;
    g.fillStyle = WATER.clear;
    g.fill();
    g.restore();
  }
}

/** The turns a sleeper has still to sleep if nobody hurts it: so many bubbles hang at its nose, the next to go the biggest. */
function sleeps(g: G, s: Scene, H: Actor): void {
  const own = s.board.hunter!.own!;
  if (own.until === null || own.wakes !== null) return;
  const n = own.until - s.board.turn;
  const at = s.tip ?? { x: H.x - H.w * 0.2, y: H.y + H.h * 0.4 };
  g.save();
  for (let i = 0; i < n; i++) {
    const t = s.calm ? 0 : s.clock * 1.2 - i * 0.7;
    ball(g, at.x - 34 - 13 * i + 3 * Math.sin(t), at.y - 4 - 25 * i + 3 * Math.cos(t * 0.8), 7 + 2.6 * i, clamp(H.fade), false);
  }
  g.restore();
}

/** Where Maren is bitten, of her size: all over the round of her mantle, none in the row of another or by her eyes, so that no two of them are a face. */
const BITTEN = [[-0.21, -0.35], [-0.07, -0.25], [-0.25, -0.18], [-0.11, -0.43], [-0.14, -0.15], [-0.03, -0.36], [-0.28, -0.28], [-0.15, -0.27]] as const;

/** Where the `i`th hole in one of hers is, from the middle of it. */
const holeIn = (a: Actor, i: number): Pt => ({ x: (((i * 0.618 + 0.3) % 1) * 2 - 1) * 0.24 * a.w, y: (((i * 0.382 + 0.55) % 1) * 2 - 1) * 0.17 * a.h });

/** The holes the plan has them bite in `a`, over the `had` it wears: a pale round each, not cut yet. */
function toBite(g: G, a: Actor, had: number, n: number, open: number): void {
  g.save();
  g.globalAlpha = clamp(a.fade) * open;
  g.translate(a.x, a.y);
  g.rotate(a.rot);
  g.scale(a.f, 1);
  for (let i = had; i < Math.min(8, had + n); i++) {
    const { x, y } = holeIn(a, i);
    for (const [col, w] of [[C.ink, 5.5], [LOSS, 2.6]] as const) {
      g.strokeStyle = col;
      g.lineWidth = w;
      g.setLineDash([5, 3.6]);
      g.beginPath();
      g.arc(x, y, 9, 0, TAU);
      g.stroke();
    }
  }
  g.restore();
}

/** The clean round holes the small sharks have left in somebody. */
function holed(g: G, a: Actor, n: number): void {
  g.save();
  g.globalAlpha = clamp(a.fade);
  g.translate(a.x, a.y);
  g.rotate(a.rot);
  g.scale(a.f, 1);
  for (let i = 0; i < Math.min(8, n); i++) {
    const [x, y] = a.id === "hero" ? [BITTEN[i]![0] * a.w, BITTEN[i]![1] * a.h] : [holeIn(a, i).x, holeIn(a, i).y];
    const r = a.id === "hero" ? 6.5 + 3 * dice(i, 5) : 7;
    for (const [col, by, dy] of [[C.ink, 1.3, 0], [LOSS, 1, 0], [DOOM, 0.78, -0.14 * r]] as const) {
      g.fillStyle = col;
      g.beginPath();
      g.arc(x, y + dy, r * by, 0, TAU);
      g.fill();
    }
  }
  g.restore();
}

/** Slime on somebody who has struck the Hagfish Knot, until it eats: it hangs off the whole of its underside in strings. */
function slimed(g: G, a: Actor, t: number): void {
  g.save();
  g.globalAlpha = 0.8 * clamp(a.fade);
  g.translate(a.x, a.y);
  g.fillStyle = "rgba(206,222,196,.85)";
  g.strokeStyle = C.ink;
  g.lineWidth = 1.6;
  const w = a.w * 0.36;
  g.beginPath();
  g.moveTo(-w, -a.h * 0.06);
  g.quadraticCurveTo(0, -a.h * 0.2, w, -a.h * 0.06);
  for (let i = 5; i >= 0; i--) {
    const x = -w + (2 * w * i) / 6;
    const drop = a.h * (0.2 + 0.22 * dice(i, 3)) + 3 * Math.sin(t * 1.4 + i * 1.9);
    g.bezierCurveTo(x + w / 4, a.h * 0.02, x + w / 5, drop, x + w / 6, drop);
    g.bezierCurveTo(x + w / 9, drop, x + w / 12, a.h * 0.02, x, 0);
  }
  g.closePath();
  g.fill();
  g.stroke();
  g.restore();
}

/** Over the animals: the tail's line to each of hers it will hit, who sits in a belly, who looks out of a skin, and who has been bitten. */
export function paintOwnOver(g: G, s: Scene, act: Act): void {
  const h = s.board.hunter;
  const H = h === null ? undefined : s.actor(h.fig);
  for (const [id, n] of s.holes) {
    const a = s.actor(id);
    if (a !== undefined && !a.gone && a.fade > 0.1) holed(g, a, n);
  }
  for (const f of s.board.fish) {
    const a = f.view.slimed ? s.actor(f.fig) : undefined;
    if (a !== undefined && !a.gone && a.fade > 0.1) slimed(g, a, s.clock);
  }
  const due = new Map<number, number>();
  for (const l of s.lanes.values()) {
    const a = l.prey === null || l.nip < 0.03 || !l.live ? undefined : s.actor(FIG.follower(l.prey));
    if (a === undefined || a.gone) continue;
    const had = (s.holes.get(a.id) ?? 0) + (due.get(l.prey!) ?? 0);
    toBite(g, a, had, l.way.lane.lands, clamp(l.nip));
    due.set(l.prey!, (due.get(l.prey!) ?? 0) + l.way.lane.lands);
  }
  for (const a of s.actors.values()) if (a.haunt > 0.03 && !a.gone) redEyes(g, a, s.clock + a.seed, clamp(a.haunt) * clamp(a.fade) * (1 - 0.8 * clamp(a.dead)));
  if (H === undefined || h === null || H.gone) return;
  if (h.own?.count?.what === "toughness") {
    drawnIn(g, s, H);
    belly(g, s, H, act);
  }
  if (h.own?.until != null) sleeps(g, s, H);
  if (s.tails.size === 0) return;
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
