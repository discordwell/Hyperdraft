// How the hunts of the Bottom show their rules in the water (the owner, 2026-12-21: "I want to make the mechanic something
// that a human will infer, without text, simply from how the visual elements work"): the smell of the food that draws the
// Rattails, and the food in each of their strikes; the mud her strikes go into; the arm that holds the Sponge out before
// her biggest; the claws the Wavers hold up, at each of which her strike gets thinner; the shell it glances off; the arm
// with hooks that holds her guards; the slime that hangs on her strikers; and whom the Unfed will have in its mouth. Their
// bodies do the rest (skin/pool/hunt.ts, hunters_bottom.ts). What is where is the scene's (bottom.ts).

import type { Act } from "../../skin/palette.ts";
import { p as C } from "../../skin/palette.ts";
import { FIG } from "../shape.tsx";
import { clawAt, curled, heldBy, warded } from "./bottom.ts";
import { drawFlat } from "./cast.ts";
import type { Measure, Pt, Way } from "./measure.ts";
import { TAU, along, clamp, lerp, reachX, smooth, swimway } from "./measure.ts";
import type { Actor, RunNow, Scene } from "./scene.ts";
import { MUD } from "./scene.ts";
import type { G } from "./skin-paint.ts";
import { LOOKS, WATER, bowWave, current, dots, heapAt, noose, pearl, strand, tentacle } from "./skin-paint.ts";
import { buried, byHunter, carried, hunterTag, width } from "./stand.ts";

const EARTH = { mud: "#a2939d", dark: "#83747f", pale: "#c4b6bd" } as const;
const CRAB = { shell: "#d2453f", pale: "#f4ab8f" } as const;

/** A number from 0 to 1 that is always the same for the same `i`. */
const dice = (i: number, k: number): number => {
  const x = Math.sin(i * 127.1 + k * 311.7) * 43758.5453;
  return x - Math.floor(x);
};

const hunterOf = (s: Scene): Actor | undefined => (s.board.hunter === null ? undefined : s.actor(s.board.hunter.fig));

/** A cloud of mud that rolls where it stands: `full` 0 to 1 how far it has come up. */
function cloud(g: G, x: number, y: number, r: number, clock: number, seed: number, full: number, alpha: number): void {
  if (alpha < 0.02 || full < 0.02) return;
  const puffs = Array.from({ length: 9 }, (_, i) => {
    const a = (i / 9) * TAU + clock * 0.35 * (i % 2 === 0 ? 1 : -0.7) + dice(i, seed) * 0.8;
    const out = r * (i < 6 ? 0.62 : 0.26) * full;
    return { x: x + Math.cos(a) * out * 1.25, y: y + Math.sin(a) * out * 0.82, r: r * (0.3 + 0.2 * dice(i, seed + 1)) * full * (1 + 0.06 * Math.sin(clock * 2.6 + i)) };
  });
  const all = new Path2D();
  for (const q of puffs) {
    all.moveTo(q.x + q.r, q.y);
    all.arc(q.x, q.y, q.r, 0, TAU);
  }
  g.save();
  g.globalAlpha *= alpha;
  g.lineJoin = "round";
  // One ink round the whole of it, as round every animal.
  g.strokeStyle = C.ink;
  g.lineWidth = 5;
  g.stroke(all);
  g.fillStyle = EARTH.mud;
  for (const q of puffs) {
    g.beginPath();
    g.arc(q.x, q.y, q.r, 0, TAU);
    g.fill();
  }
  for (const [i, q] of puffs.entries()) {
    g.beginPath();
    g.arc(q.x, q.y + q.r * 0.1, q.r * 0.78, 0.5, 2.3);
    g.strokeStyle = EARTH.dark;
    g.lineWidth = q.r * 0.16;
    g.lineCap = "round";
    g.stroke();
    if (i % 2 === 0) {
      g.beginPath();
      g.arc(q.x, q.y, q.r * 0.68, 3.7, 4.9);
      g.strokeStyle = EARTH.pale;
      g.stroke();
    }
  }
  g.restore();
}

/** The smell of what lies in the fall, one thread of it for each food, up to the noses. */
function scent(g: G, s: Scene, H: Actor, n: number): void {
  const { m, clock } = s;
  g.save();
  g.lineCap = "round";
  for (let i = 0; i < Math.ceil(n - 0.02); i++) {
    const a = clamp(n - i) * clamp(H.fade) * (1 - clamp(H.dead));
    const q = heapAt(i, Math.max(1, Math.ceil(n)), 11);
    const A = { x: m.food.x + q.x, y: m.food.y + q.y - 6 };
    const B = { x: H.x - H.w * (0.02 + 0.13 * (i % 3)), y: H.y + H.h * 0.4 };
    const lift = 10 * ((i % 5) - 2);
    const at = (u: number): Pt => {
      const v = 1 - u;
      const w = 9 * Math.sin(u * 13 - clock * 2.6 + i * 1.3) * Math.sin(Math.PI * u);
      return { x: v ** 3 * A.x + 3 * v * v * u * (A.x + 120) + 3 * v * u * u * (B.x - 210) + u ** 3 * B.x, y: v ** 3 * A.y + 3 * v * v * u * (A.y - 70 + lift) + 3 * v * u * u * (B.y + 165 + lift) + u ** 3 * B.y + w };
    };
    g.globalAlpha = 0.5 * a;
    g.strokeStyle = C.foam;
    g.lineWidth = 2.6;
    g.beginPath();
    for (let k = 0; k <= 40; k++) {
      const p = at(k / 40);
      if (k === 0) g.moveTo(p.x, p.y);
      else g.lineTo(p.x, p.y);
    }
    g.stroke();
    // What rises along it.
    for (let k = 0; k < 4; k++) {
      const u = (clock * 0.16 + k / 4 + dice(i, 3)) % 1;
      const p = at(u);
      g.globalAlpha = 0.9 * a * smooth(0, 0.1, u) * smooth(1, 0.9, u);
      g.fillStyle = C.pearl;
      g.beginPath();
      g.arc(p.x, p.y, 3.6, 0, TAU);
      g.fill();
    }
  }
  g.restore();
}

/** What a strike has of the fall in it: each food it is stronger by, on its way down the lane. */
function fed(g: G, s: Scene, n: number): void {
  const from = hunterTag(s.board, s.m) + 40;
  for (const l of s.lanes.values()) {
    if (!byHunter(l.way.lane.ref) || l.way.lane.hidden || l.open < 0.05) continue;
    const { way } = l.way;
    const stop = clamp(l.stop, 20, way.len) - 24;
    if (stop - from < 60) continue;
    const all = Math.ceil(n - 0.02);
    for (let i = 0; i < all; i++) {
      const u = (i / all + s.clock * 0.075) % 1;
      const p = along(way, lerp(from, stop, u));
      pearl(g, p.x, p.y + 2.4 * Math.sin(s.clock * 3 + i), 7.4, i, clamp(l.open) * clamp(n - i) * smooth(0, 0.06, u) * smooth(1, 0.94, u));
    }
  }
}

/** The crab's hooked leg, from its back to what it holds out: two joints, in its own ink. */
function limb(g: G, A: Pt, B: Pt, alpha: number): void {
  const d = Math.hypot(B.x - A.x, B.y - A.y);
  if (d < 90 || alpha < 0.02) return;
  const [K, L] = [{ x: lerp(A.x, B.x, 0.3), y: Math.min(A.y, B.y) - 36 }, { x: lerp(A.x, B.x, 0.72), y: lerp(A.y, B.y, 0.72) - 34 }];
  g.save();
  g.globalAlpha *= alpha;
  g.lineCap = "round";
  g.lineJoin = "round";
  for (const [col, more] of [[C.ink, 5], [CRAB.shell, 0], [CRAB.pale, -9]] as const) {
    g.strokeStyle = col;
    for (const [P, Q, w] of [[A, K, 17], [K, L, 14], [L, B, 11]] as const) {
      if (w + more < 1.5) continue;
      g.lineWidth = w + more;
      g.beginPath();
      const up = more < 0 ? 3 : 0;
      g.moveTo(P.x, P.y - up);
      g.lineTo(Q.x, Q.y - up);
      g.stroke();
    }
  }
  g.restore();
}

// ---- the Wavers' claws ------------------------------------------------------------------------------------------------------

const MOP = { gold: "#f3d978", pale: "#fff3c4", dark: "#c79a3c" } as const;

/** A shaggy arm along `pts`, `wide` across: a coat of blades that hang back along it, in one ink, as the Waver's own is. */
function shaggy(g: G, pts: readonly Pt[], wide: (u: number) => number, alpha: number, seed: number): void {
  if (alpha < 0.02 || pts.length < 3) return;
  const n = pts.length;
  const dir = (i: number): number => {
    const [a, b] = [pts[Math.max(0, i - 1)]!, pts[Math.min(n - 1, i + 1)]!];
    return Math.atan2(b.y - a.y, b.x - a.x);
  };
  g.save();
  g.globalAlpha *= alpha;
  g.lineCap = "round";
  g.lineJoin = "round";
  const core = new Path2D();
  pts.forEach((q, i) => (i > 0 ? core.lineTo(q.x, q.y) : core.moveTo(q.x, q.y)));
  const coats = [new Path2D(), new Path2D()] as const;
  for (let i = 0; i < n; i++) {
    const u = i / (n - 1);
    const [q, a, w] = [pts[i]!, dir(i), wide(u)];
    for (const [j, off] of [-1, 1, -0.45, 0.4].entries()) {
      const k = dice(i * 7 + j, seed);
      const [c, d] = [Math.cos(a), Math.sin(a)];
      const root = { x: q.x - d * off * w * 0.34, y: q.y + c * off * w * 0.34 };
      const long = w * (0.62 + 0.34 * k);
      const lean = a + Math.PI - off * (0.62 + 0.3 * k);
      const [e, f] = [Math.cos(lean), Math.sin(lean)];
      const fat = w * 0.15;
      const coat = coats[(i + j) % 3 === 0 ? 1 : 0]!;
      coat.moveTo(root.x - f * fat, root.y + e * fat);
      coat.quadraticCurveTo(root.x + e * long * 0.6 - f * fat, root.y + f * long * 0.6 + e * fat, root.x + e * long, root.y + f * long);
      coat.quadraticCurveTo(root.x + e * long * 0.6 + f * fat, root.y + f * long * 0.6 - e * fat, root.x + f * fat, root.y - e * fat);
      coat.closePath();
    }
  }
  g.strokeStyle = C.ink;
  g.lineWidth = wide(1) * 0.5 + 6;
  g.stroke(core);
  g.lineWidth = 5;
  for (const x of coats) g.stroke(x);
  g.strokeStyle = MOP.gold;
  g.lineWidth = wide(1) * 0.5;
  g.stroke(core);
  g.strokeStyle = MOP.dark;
  g.lineWidth = 1.2;
  for (const [x, col] of [[coats[0], MOP.gold], [coats[1], MOP.pale]] as const) {
    g.fillStyle = col;
    g.fill(x);
    g.stroke(x);
  }
  g.restore();
}

/** The two fingers at the end of it, open to what comes from the left; `shut` 1 nipped together. */
function pincer(g: G, x: number, y: number, rot: number, r: number, shut: number, alpha: number): void {
  g.save();
  g.translate(x, y);
  g.rotate(rot);
  g.globalAlpha *= alpha;
  g.lineJoin = "round";
  for (const s of [-1, 1]) {
    const open = s * (0.42 - 0.36 * shut);
    g.save();
    g.rotate(open);
    g.beginPath();
    g.moveTo(-r * 0.2, s * r * 0.02);
    g.quadraticCurveTo(r * 0.35, s * r * 0.72, r * 1.35, s * r * 0.06);
    g.quadraticCurveTo(r * 0.6, s * r * 0.14, -r * 0.2, -s * r * 0.16);
    g.closePath();
    g.strokeStyle = C.ink;
    g.lineWidth = 5;
    g.stroke();
    g.fillStyle = s < 0 ? "#ffffff" : C.pearl;
    g.fill();
    g.restore();
  }
  g.restore();
}

type Hedge = { readonly kin: number; readonly pts: readonly Pt[]; readonly from: number; readonly top: Pt; readonly rot: number; readonly open: number; readonly hit: number };
/**
 * The arm each Waver holds up before the crab: from where that one is, up under the lanes and across whatever strikes, so
 * that all of it goes through every one of them. `from`: how far along it the part that stands across them begins.
 */
function hedge(s: Scene): readonly Hedge[] {
  const H = hunterOf(s);
  if (H === undefined || !warded(s.board.hunter)) return [];
  const ways = [...s.runs.values()].flatMap((r) => (r.way !== null && r.steps.length > 0 && r.open > 0.2 ? [r.way] : []));
  return [...s.bottom.claws].flatMap(([kin, c]): Hedge[] => {
    const a = s.actor(FIG.foe(kin));
    if (a === undefined || c.open < 0.03) return [];
    const at = clawAt(s, H.size.w, c.place);
    const ys = ways.map((w) => along(w, reachX(w, at.x)).y);
    const t = s.calm ? 0 : s.clock * 1.7 + c.place * 0.9;
    const [lo, hi] = [Math.max(at.y, ...ys) + 40, Math.min(at.y, ...ys) - 46];
    const up = clamp(c.open);
    const push = 13 * clamp(c.hit);
    // It sways as weed does, more at its top; struck, it gives.
    const post = (v: number): Pt => ({ x: at.x + 5 * v * Math.sin(t + v) + push * (0.5 + 0.5 * v), y: lerp(lo, lerp(lo, hi, up), v) });
    const A = { x: a.x + a.w * 0.12, y: a.y - a.h * 0.16 };
    const foot = post(0);
    // From one that stands level with the strikes it comes up from under them; from the rest, straight up.
    const level = A.y < lo + 40;
    const [P, Q] = level ? [{ x: A.x + 30, y: lo + 34 }, { x: at.x - 6, y: lo + 44 }] : [{ x: lerp(A.x, at.x, 0.25) + (A.x > at.x + 90 ? -60 : 0), y: lerp(A.y, lo, A.x > at.x + 90 ? 0.12 : 0.4) }, { x: at.x - 4, y: lerp(A.y, lo, 0.66) }];
    const reach = Math.max(6, Math.round(Math.hypot(foot.x - A.x, foot.y - A.y) / 15));
    const pts: Pt[] = [];
    for (let i = 0; i < reach; i++) {
      const u = i / reach;
      const v = 1 - u;
      pts.push({ x: v ** 3 * A.x + 3 * v * v * u * P.x + 3 * v * u * u * Q.x + u ** 3 * foot.x, y: v ** 3 * A.y + 3 * v * v * u * P.y + 3 * v * u * u * Q.y + u ** 3 * foot.y });
    }
    const from = pts.length;
    const tall = Math.max(3, Math.round(((lo - hi) * up) / 12));
    for (let i = 0; i <= tall; i++) pts.push(post(i / tall));
    return [{ kin, pts, from, top: pts.at(-1)!, rot: -Math.PI / 2 + 0.12 * Math.sin(t + 1) - 0.25 * clamp(c.hit), open: up, hit: clamp(c.hit) }];
  });
}
const armWide = (u: number): number => 11 + 13 * smooth(0, 0.75, u);

/** How broad her strike at the crab is so far along: less past each claw. */
export function thins(r: Pick<RunNow, "cut" | "steps">): (s: number) => number {
  const [first, ...rest] = [r.cut ?? 0, ...r.steps.map((x) => x.left)].map((n) => (n <= 0 ? 12 : width(n, 1) * 0.94));
  return (s) => r.steps.reduce((w, x, i) => lerp(w, rest[i]!, smooth(x.s - 13, x.s + 9, s)), lerp(first! * 0.6, first!, smooth(0, (r.steps[0]?.s ?? 1) * 0.7, s)));
}

/** What a claw keeps of a strike: shreds of the current that curl up and away from it. */
function shreds(g: G, way: Way, at: number, w: number, act: Act, clock: number, seed: number, alpha: number): void {
  const q = along(way, at);
  g.save();
  g.strokeStyle = LOOKS[act].run.edge;
  g.lineCap = "round";
  for (let i = 0; i < 6; i++) {
    const t = (clock * 0.8 + i / 6 + dice(i, seed)) % 1;
    const side = i % 2 === 0 ? -1 : 1;
    const x = q.x - 10 - 26 * t;
    const y = q.y + side * (w * 0.5 + 22 * t);
    g.globalAlpha = alpha * 0.95 * Math.sin(Math.PI * t);
    g.lineWidth = 3.6 - 2 * t;
    g.beginPath();
    g.arc(x, y, 7 + 5 * t, side < 0 ? 0.2 : -0.2, side < 0 ? -2.4 : 2.4, side < 0);
    g.stroke();
  }
  g.restore();
}

// ---- the Isopod's shell -------------------------------------------------------------------------------------------------------

/** Her strike on a shell with no way in: it splits on it, and runs off over it and under it in two thin streams. */
function glances(g: G, r: RunNow, act: Act, clock: number, alpha: number): void {
  if (r.way === null || r.stop === null || alpha < 0.02) return;
  const q = along(r.way, r.stop);
  const w = width(r.cut ?? 1, 1);
  for (const up of [-1, 1]) {
    const E = { x: q.x - 74, y: q.y + up * (w * 0.5 + 62) };
    const off = swimway({ x: q.x - 4, y: q.y + up * w * 0.18 }, { x: q.x + 16, y: q.y + up * (w * 0.5 + 18) }, { x: q.x - 18, y: E.y - up * 6 }, E);
    current(g, off, 0, off.len, w * 0.34, 5, LOOKS[act].run, clock + up, { alpha: 0.85 * alpha });
  }
  bowWave(g, r.way, r.stop + 4, w, LOOKS[act].run, clock, alpha);
}

// ---- hooks -------------------------------------------------------------------------------------------------------------------

/** The arm with hooks from the hunter to each of hers it holds, or will: over the lane it struck down, or, once that one is home, along the top of the water. */
function hooked(g: G, s: Scene, H: Actor): void {
  const { m, board: b, clock } = s;
  const root = { x: H.x - H.w * 0.36, y: H.y + H.h * 0.12 };
  let row = 0;
  for (const [id, t] of s.tails) {
    const a = s.actor(FIG.follower(id));
    const open = clamp(t.open);
    if (a === undefined || a.gone || open < 0.03) continue;
    const q = s.collar(a);
    const kept = b.fish.find((f) => f.id === id)?.view.kept === true && a.tired > 0.2;
    const sway = s.calm ? 0 : Math.sin(clock * 1.5 + id);
    let pts: readonly Pt[];
    if (kept) {
      // Behind everyone and clear of the attack zone, down into the water behind Maren.
      const top = 13 + 13 * row++;
      const knots: readonly Pt[] = [root, { x: root.x - 70, y: top + 34 }, { x: root.x - 190, y: top + 3 * sway }, { x: lerp(root.x, q.x, 0.5), y: top - 3 * sway }, { x: q.x + 170, y: top + 3 * sway }, { x: q.x + 42, y: lerp(top, q.y, 0.24) + 6 }, { x: q.x + 4, y: q.y }];
      pts = curve(knots, 14);
    } else pts = strand(root, { x: q.x, y: q.y }, { sag: -0.09 * Math.abs(root.x - q.x) + 3 * sway, wave: 5 + 12 * (1 - open), phase: clock * 1.4, loops: 2 }, 60);
    const n = Math.max(2, Math.ceil(pts.length * open));
    noose(g, q.x, q.y, q.rx, q.ry * (1 + 0.6 * (1 - open)), a.rot, 9.6, false, "hooks", open);
    tentacle(g, pts.slice(0, n), 19, 9, "hooks", 1);
  }
}
/** One soft line through points. */
function curve(knots: readonly Pt[], each: number): Pt[] {
  const out: Pt[] = [];
  const at = (i: number): Pt => knots[Math.max(0, Math.min(knots.length - 1, i))]!;
  for (let i = 0; i + 1 < knots.length; i++) for (let j = 0; j < each; j++) {
    const t = j / each;
    const [a, b, c, d] = [at(i - 1), at(i), at(i + 1), at(i + 2)];
    const of = (k: "x" | "y"): number => 0.5 * (2 * b[k] + (c[k] - a[k]) * t + (2 * a[k] - 5 * b[k] + 4 * c[k] - d[k]) * t * t + (3 * b[k] - a[k] - 3 * c[k] + d[k]) * t ** 3);
    out.push({ x: of("x"), y: of("y") });
  }
  return [...out, knots.at(-1)!];
}

// ---- slime -------------------------------------------------------------------------------------------------------------------

const SLIME = { body: "rgba(226,243,214,.93)", shade: "rgba(150,186,150,.95)", light: "#ffffff" } as const;

/** Slime on one of hers: a sheet of it over the back that hangs down all round in ropes with a drop at the end of each. `u`: how much of it; `loose` 1 as good as off. */
function slimed(g: G, a: Actor, t: number, u: number, loose: number, alpha: number): void {
  if (u < 0.03 || alpha < 0.02) return;
  const wide = Math.min(a.w, a.h * 1.7) * 0.46;
  const top = -a.h * 0.3;
  const down = 26 * loose;
  // Each rope: where it leaves the body, across; how long it is; how thick.
  const ropes = [[-0.98, 0.5, 5.4], [-0.62, 0.86, 7], [-0.2, 0.6, 5.6], [0.22, 0.94, 7.4], [0.64, 0.56, 5.2], [0.98, 0.78, 6.4]] as const;
  g.save();
  g.translate(a.x, a.y + down);
  g.rotate(clamp(a.rot, -0.3, 0.3) * 0.5);
  g.globalAlpha *= alpha * (1 - 0.45 * loose);
  const body = new Path2D();
  body.moveTo(-wide, top * 0.2);
  body.quadraticCurveTo(-wide * 0.8, top * 1.3, -wide * 0.1, top * 1.35);
  body.quadraticCurveTo(wide * 0.8, top * 1.3, wide, top * 0.2);
  const ends: { readonly x: number; readonly y: number; readonly r: number }[] = [];
  for (let i = ropes.length - 1; i >= 0; i--) {
    const [at, long, r] = ropes[i]!;
    const x = at * wide;
    const swing = 5 * Math.sin(t * 1.5 + i * 1.7);
    const foot = a.h * (0.12 + long * 0.62 * u) + 16 * u * long + 3 * Math.sin(t * 2.1 + i);
    const root = a.h * (0.1 + 0.1 * dice(i, 4));
    body.lineTo(x + r, root);
    body.bezierCurveTo(x + r * 0.55, lerp(root, foot, 0.4), x + swing * 0.5 + r * 0.45, lerp(root, foot, 0.7), x + swing + r * 0.8, foot - r * 0.4);
    body.arc(x + swing, foot, r * 0.9, -0.4, Math.PI + 0.4);
    body.bezierCurveTo(x + swing * 0.5 - r * 0.45, lerp(root, foot, 0.7), x - r * 0.55, lerp(root, foot, 0.4), x - r, root);
    ends.push({ x: x + swing, y: foot, r });
    // Between two it hangs in a bow.
    if (i > 0) {
      const next = ropes[i - 1]!;
      body.quadraticCurveTo((x + next[0] * wide) / 2, root - a.h * 0.13, next[0] * wide + next[2], a.h * (0.1 + 0.1 * dice(i - 1, 4)));
    }
  }
  body.closePath();
  g.lineJoin = "round";
  g.strokeStyle = C.ink;
  g.lineWidth = 4.6;
  const round = new Path2D();
  round.rect(-a.w * 2, -a.h * 2, a.w * 4, a.h * 5);
  round.addPath(body);
  g.save();
  g.clip(round, "evenodd");
  g.stroke(body);
  g.restore();
  // As clear as glass over the body, so it is seen who is under it, and thick where it hangs.
  const clear = g.createLinearGradient(0, top * 1.35, 0, a.h * 0.42);
  clear.addColorStop(0, "rgba(226,243,214,.5)");
  clear.addColorStop(0.55, "rgba(226,243,214,.3)");
  clear.addColorStop(1, SLIME.body);
  g.fillStyle = clear;
  g.fill(body);
  g.strokeStyle = SLIME.shade;
  g.lineWidth = 2;
  g.beginPath();
  for (const q of ends) {
    g.moveTo(q.x + q.r * 0.6, q.y + q.r * 0.2);
    g.arc(q.x, q.y, q.r * 0.62, 0.3, 1.7);
  }
  g.stroke();
  g.strokeStyle = SLIME.light;
  g.lineWidth = 3;
  g.lineCap = "round";
  g.beginPath();
  g.moveTo(-wide * 0.62, top * 0.72);
  g.quadraticCurveTo(-wide * 0.3, top * 1.08, wide * 0.1, top * 1.06);
  for (const q of ends) {
    g.moveTo(q.x - q.r * 0.3, q.y - q.r * 0.35);
    g.lineTo(q.x - q.r * 0.28, q.y - q.r * 0.1);
  }
  g.stroke();
  g.restore();
}

/** Gobs of it on their way from the knot back along a strike to whoever makes it. */
function gobs(g: G, way: Way, clock: number, seed: number, alpha: number): void {
  g.save();
  for (let i = 0; i < 5; i++) {
    const u = 1 - ((clock * 0.22 + i / 5) % 1);
    const q = along(way, way.len * lerp(0.03, 0.94, u));
    const r = (4.6 + 3.4 * dice(i, seed)) * smooth(0, 0.08, u) * smooth(1, 0.92, u);
    if (r < 0.8) continue;
    const y = q.y + 5 * Math.sin(u * 15 + i * 2 + seed);
    g.globalAlpha = 0.95 * alpha;
    g.beginPath();
    g.ellipse(q.x, y, r * 1.5, r, 0, 0, TAU);
    // It draws a tail out behind it.
    g.moveTo(q.x + r * 1.2, y - r * 0.5);
    g.quadraticCurveTo(q.x + r * 2.6, y, q.x + r * 4.2, y + 2 * Math.sin(clock * 4 + i));
    g.quadraticCurveTo(q.x + r * 2.6, y + r * 0.4, q.x + r * 1.2, y + r * 0.6);
    g.strokeStyle = C.ink;
    g.lineWidth = 4;
    g.stroke();
    g.fillStyle = SLIME.body;
    g.fill();
  }
  g.restore();
}

// ---- the Sponge ---------------------------------------------------------------------------------------------------------------

/** A flash that reaches one with no eyes: each ray of it runs round the body, over it or under it, and on past. `u`: how far on, from 0 to 1. */
export function slidesOff(g: G, a: Actor, u: number): void {
  if (u <= 0 || u >= 1) return;
  g.save();
  g.lineCap = "round";
  g.lineJoin = "round";
  for (const [i, y] of [-0.34, -0.12, 0.14, 0.36].entries()) {
    const up = y < 0 ? -1 : 1;
    const R = { x: a.w * 0.56, y: a.h * (0.54 + 0.12 * Math.abs(y)) };
    const from = Math.asin(clamp(Math.abs(y) * 1.4));
    const knots: Pt[] = [{ x: a.x - a.w * 1.7, y: a.y + a.h * y }];
    for (let k = 0; k <= 5; k++) {
      const t = lerp(from, Math.PI * 0.72, k / 5);
      knots.push({ x: a.x - R.x * Math.cos(t), y: a.y + up * R.y * Math.sin(t) });
    }
    knots.push({ x: a.x + a.w * 1.5, y: a.y + up * a.h * (0.9 + 0.3 * Math.abs(y)) });
    const pts = curve(knots, 8);
    const head = clamp((u - i * 0.05) / 0.85) * 1.4;
    const seen = pts.slice(Math.floor(clamp(head - 0.4) * pts.length), Math.ceil(clamp(head) * pts.length));
    if (seen.length < 2) continue;
    for (const [style, wide] of [[C.ink, 9], ["#fff2b3", 5.4], ["#ffffff", 2]] as const) {
      g.strokeStyle = style;
      g.lineWidth = wide;
      g.beginPath();
      seen.forEach((q, k) => (k === 0 ? g.moveTo(q.x, q.y) : g.lineTo(q.x, q.y)));
      g.stroke();
    }
  }
  g.restore();
}

// ---- the Unfed's mouth --------------------------------------------------------------------------------------------------------

/** Whom it will sink and eat: a way to its mouth, and that one's own shape, that goes down it again and again and is less and less. */
function swallows(g: G, s: Scene, H: Actor, act: Act): void {
  if (s.board.playing) return;
  const maw = s.tip ?? { x: H.x - H.w * 0.36, y: H.y };
  for (const f of s.board.fish) {
    const a = s.actor(f.fig);
    if (!f.feeds || a === undefined || a.gone) continue;
    const A = { x: a.x + a.w * 0.55, y: a.y - a.h * 0.2 };
    const lift = 58;
    dots(g, A, maw, lift, s.clock * 2, WATER.theirs, clamp(a.dead));
    if (s.calm) continue;
    for (const k of [0, 0.5]) {
      const u = (s.clock * 0.36 + k + f.id * 0.17) % 1;
      const v = 1 - u;
      const c = { x: (A.x + maw.x) / 2, y: Math.min(A.y, maw.y) - lift };
      drawFlat(g, { art: f.art, x: v * v * A.x + 2 * u * v * c.x + u * u * maw.x, y: v * v * A.y + 2 * u * v * c.y + u * u * maw.y, h: a.size.h * lerp(0.86, 0.26, u), rot: -0.2 + 0.4 * u, f: 1, roll: 0 }, act, 0.72 * clamp(a.dead) * smooth(0, 0.14, u) * smooth(1, 0.9, u), WATER.theirs);
    }
  }
}

/** The mud where the one that lies in it lay, while it is out of it. */
const bedOf = (s: Scene, m: Measure): Pt => ({ x: m.hunter.x, y: m.hunter.y + (hunterOf(s)?.size.h ?? 160) * 0.3 });

/** Under the lanes too: the arms the Wavers reach up with. */
export function paintBottomWater(g: G, s: Scene): void {
  for (const x of hedge(s)) shaggy(g, x.pts.slice(0, x.from + 2), (u) => armWide((u * (x.from + 2)) / x.pts.length), smooth(0, 0.3, x.open), x.kin);
}

/** Under the animals, over the lanes. */
export function paintBottomUnder(g: G, s: Scene, act: Act): void {
  const H = hunterOf(s);
  const own = s.board.hunter?.own;
  if (H === undefined) return;
  for (const [id, r] of s.runs) if (r.way !== null) for (const [i, x] of r.steps.entries()) shreds(g, r.way, x.s, thins(r)(x.s - 14), act, s.clock, id + i * 3, clamp(r.open));
  for (const x of hedge(s)) {
    shaggy(g, x.pts.slice(x.from), (u) => armWide(lerp(x.from / x.pts.length, 1, u)), smooth(0, 0.3, x.open), x.kin);
    pincer(g, x.top.x, x.top.y - 2, x.rot, 21, x.hit, smooth(0.2, 0.6, x.open));
  }
  if (curled(s.board.hunter)) for (const [id, r] of s.runs) if (r.cut !== null) glances(g, r, act, s.clock + id, clamp(r.open * 1.2));
  if (s.board.hunter?.tail?.by === "hooks") hooked(g, s, H);
  if (own?.word === "slimes") for (const f of s.board.fish) {
    const r = s.runs.get(f.id);
    const q = s.bottom.slime.get(f.id);
    if (r?.way != null && q !== undefined && f.slimes !== null) gobs(g, r.way, s.clock, f.id, clamp(q.soon) * clamp(r.open));
  }
  if (own?.word === "feeds") swallows(g, s, H, act);
  if (own?.word === "smells") {
    const n = Math.max(0, H.count?.n ?? 0);
    scent(g, s, H, n);
    fed(g, s, n);
  }
  if (buried(s.board.hunter)) {
    const out = clamp(H.count?.n ?? 0);
    const q = bedOf(s, s.m);
    cloud(g, q.x, q.y, H.size.w * 0.34, s.clock, 5, out, 0.92 * out);
  }
  // Beaten, it lets go of what it held out.
  const holds = H.end === null ? 1 : 1 - smooth(H.end.hold, H.end.hold + 0.2, s.clock - H.end.at);
  for (const k of s.board.kin) {
    const a = s.actor(k.fig);
    if (!carried(k) || a === undefined || a.gone) continue;
    const back = { x: H.x - H.w * 0.06, y: H.y - H.h * 0.24 };
    limb(g, back, { x: a.x + a.w * 0.3, y: a.y - a.h * 0.1 }, clamp(a.fade) * (1 - clamp(a.dead)) * clamp(H.fade) * holds);
  }
}

/** Over them: where her strikes go into the mud, and the mud that something has thrown up. */
export function paintBottomOver(g: G, s: Scene): void {
  for (const id of heldBy(s.board)) {
    const a = s.actor(FIG.follower(id));
    const t = s.tails.get(id);
    if (a === undefined || t === undefined || a.gone) continue;
    const q = s.collar(a);
    noose(g, q.x, q.y, q.rx, q.ry * (1 + 0.6 * (1 - clamp(t.open))), a.rot, 9.6, true, "hooks", clamp(t.open));
  }
  for (const [id, q] of s.bottom.slime) {
    const a = s.actor(FIG.follower(id));
    if (a === undefined || a.gone || a.fade < 0.1) continue;
    const t = s.calm ? 0 : s.clock + a.seed;
    slimed(g, a, t, clamp(q.hangs), clamp(Math.max(q.loose, s.bottom.told.get(id) === false ? 1 - q.hangs : 0)), clamp(a.fade) * smooth(0, 0.3, q.hangs));
    // What the plan will have on it: as pale as anything that is not so yet.
    if (q.soon > 0.03) slimed(g, a, t, 0.5 + 0.06 * Math.sin(t * 2.6), 0, clamp(a.fade) * 0.5 * clamp(q.soon));
  }
  for (const q of s.globs) {
    const [A, B] = [s.actor(q.from), s.actor(q.to)];
    if (A === undefined || B === undefined) continue;
    const u = clamp((s.clock - q.at) / q.secs);
    const from = { x: A.x - A.w * 0.34, y: A.y + A.h * 0.1 };
    const tip = { x: lerp(from.x, B.x, u), y: lerp(from.y, B.y, u) };
    const fades = 1 - smooth(q.secs, q.secs + 0.3, s.clock - q.at);
    g.save();
    g.lineCap = "round";
    for (const [col, w] of [[C.ink, 15], [SLIME.body, 10]] as const) {
      g.globalAlpha = fades;
      g.strokeStyle = col;
      g.lineWidth = w * (1 - 0.6 * smooth(q.secs, q.secs + 0.3, s.clock - q.at));
      g.beginPath();
      g.moveTo(from.x, from.y);
      g.quadraticCurveTo((from.x + tip.x) / 2, (from.y + tip.y) / 2 + 34, tip.x, tip.y);
      g.stroke();
    }
    g.restore();
  }
  if (buried(s.board.hunter)) for (const [id, r] of s.runs) if (r.lost && r.end !== null) cloud(g, r.end.x + 8, r.end.y, 50, s.clock + id, id, smooth(0.5, 1, r.open), smooth(0.4, 0.9, r.open));
  for (const q of s.muds) {
    const u = clamp((s.clock - q.at) / MUD);
    cloud(g, q.x, q.y - 16 * u, 62 * q.big * (0.6 + 0.6 * u), s.clock, q.seed, smooth(0, 0.16, u), 1 - smooth(0.5, 1, u));
  }
}
