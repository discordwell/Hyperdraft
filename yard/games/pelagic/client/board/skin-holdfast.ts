// How Mother Holdfast's rule and its turning point look in the water (the owner, 2026-12-21: "I want to make the mechanic
// something that a human will infer, without text, simply from how the visual elements work"). Each strike of hers is one
// thick arm in its lane; rings of cups stand open round Maren's arms, and each arm that reaches her shuts one and stays.
// Every striker, on both sides, wears a sleeve of the same skin, a coil for each arm. Before she turns, the jelly in her
// lap is the one warm light there is; after, it is gone, and the cold draws in from the edges with the ring round Maren.
// What is where is holdfast.ts's, and the animals are cast.ts's.

import { HOLD } from "../../skin/pool/holdfast.ts";
import type { Act } from "../../skin/palette.ts";
import { p as C, hers, outline } from "../../skin/palette.ts";
import { FIG } from "../shape.tsx";
import type { Figure } from "./cast.ts";
import { stillHis } from "./end.ts";
import type { Reach, RingAt } from "./holdfast.ts";
import { ARMS, FREED, HELD, MIDDLE, driftAt, lapOf, ringAt, rootAt, slipAt } from "./holdfast.ts";
import type { Pt } from "./measure.ts";
import { TAU, clamp, lerp, smooth } from "./measure.ts";
import { gripOn } from "./parting.ts";
import type { Actor, Scene } from "./scene.ts";
import type { G } from "./skin-paint.ts";

const LIGHT = {
  /** The canyon's dusk, the jelly's own light in it, and what is left when that has gone: cold, and darker toward the edges. */
  dusk: (a: number): string => `rgba(58,30,86,${a})`,
  yolk: (a: number): string => `rgba(255,206,92,${a})`,
  cold: (a: number): string => `rgba(16,10,44,${a})`,
  edge: (a: number): string => `rgba(9,4,26,${a})`,
  sheen: "rgba(255,214,214,.62)",
  /** A ring nobody has shut yet, and the line round it. */
  open: "rgba(74,30,78,.36)",
  ink: "#3c1a44",
  /** An arm that has let go. */
  limp: { hide: "#8d6473", warm: "#c7a49b", cup: "#dccabf", rim: "#8d6473" },
} as const;
/** Maren's own skin, for the arm she leaves (skin/cephalopods.ts `maren`). */
const MAREN = { hide: hers.back, warm: hers.pale, cup: hers.ring, rim: hers.deep } as const;
type Tone = { readonly hide: string; readonly warm: string; readonly cup: string; readonly rim: string };

const hunterOf = (s: Scene): Actor | undefined => (s.board.hunter === null ? undefined : s.actor(s.board.hunter.fig));
const mix = (a: string, b: string, k: number): string => {
  const [x, y] = [a, b].map((c) => [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16)));
  return `rgb(${x!.map((v, i) => Math.round(lerp(v, y![i]!, k))).join(",")})`;
};
const toneOf = (limp: number): Tone => (limp < 0.03 ? HOLD : { hide: mix(HOLD.hide, LIGHT.limp.hide, limp), warm: mix(HOLD.warm, LIGHT.limp.warm, limp), cup: mix(HOLD.cup, LIGHT.limp.cup, limp), rim: mix(HOLD.rim, LIGHT.limp.rim, limp) });

// ---- an arm of hers ------------------------------------------------------------------------------------------------------------

/** Her arm along a line of points: soft and round, lit from above, pale under, with a row of cups that grow small toward its end. */
function limb(g: G, pts: readonly Pt[], wide: (u: number) => number, tone: Tone, ink: string, alpha = 1): void {
  if (alpha < 0.02 || pts.length < 3) return;
  const n = pts.length;
  const way = pts.map((q, i) => {
    const a = pts[Math.max(0, i - 1)]!;
    const b = pts[Math.min(n - 1, i + 1)]!;
    const d = Math.hypot(b.x - a.x, b.y - a.y) || 1;
    // The side that is up on the page, all along it.
    return { q, nx: (b.y - a.y) / d, ny: -(b.x - a.x) / d, w: wide(i / (n - 1)) / 2 };
  });
  const side = (at: number): (readonly [number, number])[] => way.map(({ q, nx, ny, w }) => [q.x + nx * w * at, q.y + ny * w * at]);
  const shape = (a: number, b: number): Path2D => {
    const p = new Path2D();
    side(a).forEach(([x, y], i) => (i === 0 ? p.moveTo(x, y) : p.lineTo(x, y)));
    for (const [x, y] of side(b).reverse()) p.lineTo(x, y);
    p.closePath();
    return p;
  };
  const body = shape(1, -1);
  const end = way[n - 1]!;
  body.moveTo(end.q.x + end.w, end.q.y);
  body.arc(end.q.x, end.q.y, end.w, 0, TAU);
  // Which side is under: she comes from the right, so its own left is up; asked once for the whole of it.
  const up = way.reduce((sum, x) => sum + x.ny, 0) < 0 ? 1 : -1;
  g.save();
  g.globalAlpha *= alpha;
  g.lineJoin = "round";
  g.lineCap = "round";
  g.strokeStyle = ink;
  g.lineWidth = 6.4;
  g.stroke(body);
  g.fillStyle = tone.hide;
  g.fill(body);
  g.fillStyle = tone.warm;
  g.fill(shape(-0.3 * up, -1 * up));
  // Its lit side: one soft line of light along the top.
  g.strokeStyle = LIGHT.sheen;
  g.lineWidth = 2.6;
  g.beginPath();
  side(0.62 * up).forEach(([x, y], i) => (i < 2 || i > n - 4 ? undefined : i === 2 ? g.moveTo(x, y) : g.lineTo(x, y)));
  g.stroke();
  // Its cups, one row, each about as far from the next as it is wide.
  let gone = 0;
  for (let i = 1; i < n; i++) {
    const a = way[i - 1]!;
    const b = way[i]!;
    gone += Math.hypot(b.q.x - a.q.x, b.q.y - a.q.y);
    const r = b.w * 0.42;
    if (r < 1.3 || gone < r * 2.7) continue;
    gone = 0;
    const [x, y] = [b.q.x - b.nx * b.w * 0.56 * up, b.q.y - b.ny * b.w * 0.56 * up];
    for (const [k, ink] of [[1, tone.cup], [0.46, tone.rim]] as const) {
      g.fillStyle = ink;
      g.beginPath();
      g.arc(x, y, r * k, 0, TAU);
      g.fill();
    }
  }
  g.restore();
}

/** One turn of an arm about something: the half that passes behind it, or the half before it. `off`: how far along what it is round. */
function turnRound(g: G, at: RingAt, w: number, before: boolean, tone: Tone, ink: string, alpha: number, off = 0, open = 1): void {
  if (alpha < 0.02 || open < 0.02) return;
  const [ux, uy] = [Math.cos(at.rot), Math.sin(at.rot)];
  const point = (a: number, k: number): Pt => {
    const across = Math.cos(a) * (at.r + k);
    const down = Math.sin(a) * (at.r * at.deep + k) + off;
    return { x: at.x - uy * across + ux * down, y: at.y + ux * across + uy * down };
  };
  const [from, to] = before ? [0, Math.PI * open] : [Math.PI, Math.PI + Math.PI * open];
  const line = (k: number): void => {
    g.beginPath();
    for (let i = 0; i <= 18; i++) {
      const q = point(lerp(from, to, i / 18), k);
      if (i === 0) g.moveTo(q.x, q.y);
      else g.lineTo(q.x, q.y);
    }
    g.stroke();
  };
  g.save();
  g.globalAlpha *= alpha;
  g.lineCap = "round";
  g.lineJoin = "round";
  g.strokeStyle = ink;
  g.lineWidth = w + 6;
  line(0);
  g.strokeStyle = before ? tone.hide : mix(HOLD.deep, HOLD.hide, 0.35);
  g.lineWidth = w;
  line(0);
  if (before) {
    g.strokeStyle = tone.warm;
    g.lineWidth = w * 0.36;
    line(w * 0.3);
    g.strokeStyle = LIGHT.sheen;
    g.lineWidth = Math.max(1.6, w * 0.13);
    line(-w * 0.27);
    const cups = Math.max(3, Math.round((at.r * 2.6) / (w * 0.72)));
    for (let i = 1; i < cups; i++) {
      const a = (Math.PI * i) / cups;
      if (a > to) break;
      const q = point(a, w * 0.24);
      for (const [k, col] of [[0.25, tone.cup], [0.11, tone.rim]] as const) {
        g.fillStyle = col;
        g.beginPath();
        g.arc(q.x, q.y, w * k, 0, TAU);
        g.fill();
      }
    }
  }
  g.restore();
}

/** A ring that stands open: a sleeve of clear water with the marks of the cups that will be there. `soon`: an arm will shut it, as the orders stand. */
function empty(g: G, at: RingAt, wide: number, before: boolean, k: number, soon: number, clock: number, i: number): void {
  if (k < 0.03) return;
  const [ux, uy] = [Math.cos(at.rot), Math.sin(at.rot)];
  const r = at.r * (0.6 + 0.4 * k) + 4;
  const point = (a: number, off = 0): Pt => {
    const across = Math.cos(a) * (r + off * 0.35);
    const down = Math.sin(a) * r * at.deep + off;
    return { x: at.x - uy * across + ux * down, y: at.y + ux * across + uy * down };
  };
  const from = before ? 0 : Math.PI;
  const line = (w: number, ink: string, alpha = 1, off = 0): void => {
    g.globalAlpha = shown * alpha;
    g.strokeStyle = ink;
    g.lineWidth = w;
    g.beginPath();
    for (let j = 0; j <= 18; j++) {
      const q = point(from + (Math.PI * j) / 18, off);
      if (j === 0) g.moveTo(q.x, q.y);
      else g.lineTo(q.x, q.y);
    }
    g.stroke();
  };
  g.save();
  const shown = g.globalAlpha * clamp(k) * (before ? 1 : 0.55);
  g.lineCap = "butt";
  const w = wide + 2;
  // Where the plan has an arm come, that arm is there already, thin as breath.
  const breath = 0.62 + 0.2 * Math.sin(clock * 4.2 + i);
  line(w, soon > 0.5 ? HOLD.hide : LIGHT.open, soon > 0.5 ? breath + 0.1 : 1);
  for (const off of [-w / 2, w / 2]) {
    line(4.6, LIGHT.ink, 0.8, off);
    line(1.9, HOLD.cup, 1, off);
  }
  const cups = Math.max(3, Math.round((r * 2.7) / (wide * 0.95)));
  for (let j = 1; j < cups; j++) {
    const q = point(from + (Math.PI * j) / cups);
    g.globalAlpha = shown * (soon > 0.5 ? 1 : 0.9);
    g.beginPath();
    g.arc(q.x, q.y, wide * 0.25, 0, TAU);
    g.strokeStyle = HOLD.cup;
    g.lineWidth = 1.8;
    g.stroke();
    if (soon < 0.5) continue;
    g.fillStyle = HOLD.cup;
    g.fill();
  }
  g.restore();
}

// ---- her arms across the water ----------------------------------------------------------------------------------------------------

/** How thick an arm of hers is about something: a thick one about Maren's middle. */
const thick = (ring: number): number => (ring === MIDDLE ? 24 : 13);

/** How far each that holds hangs down on its way, or goes up over it: some above the lanes and some below, so that no two lie on one another. */
const SAG: readonly number[] = [-0.07, 0.12, -0.02, 0.17, 0.045, 0.085, -0.11, 0.145];

/** The way one of her arms goes from under her web to its end. */
function lineOf(s: Scene, H: Actor, q: Reach): readonly Pt[] {
  const A = rootAt(s, H, q.root);
  let B: Pt = { x: q.x, y: q.y };
  const M = s.actor(FIG.hero);
  if (q.ring !== null && M !== undefined && q.round > 0.02) {
    // It comes to the near edge of its ring, not to the middle of it.
    const at = ringAt(s, M, q.ring);
    const [cx, cy] = [-Math.sin(at.rot) * at.r, Math.cos(at.rot) * at.r];
    const near = Math.hypot(at.x + cx - A.x, at.y + cy - A.y) < Math.hypot(at.x - cx - A.x, at.y - cy - A.y) ? 1 : -1;
    const k = clamp(q.round);
    B = { x: B.x + cx * near * k, y: B.y + cy * near * k };
  }
  const d = Math.hypot(B.x - A.x, B.y - A.y);
  const [ux, uy] = [(B.x - A.x) / (d || 1), (B.y - A.y) / (d || 1)];
  // Held, they hang side by side in the water, each on a line of its own; in a lane an arm goes the lane's way.
  const held = q.ring !== null ? clamp(q.round) : 0;
  const sag = lerp(0.12 * d, q.ring === null ? 0 : SAG[q.ring]! * d, held);
  const sways = s.calm ? 0 : 1;
  const n = 46;
  return Array.from({ length: n + 1 }, (_, i): Pt => {
    const u = i / n;
    const lift = Math.sin(Math.PI * u) ** 0.9;
    const wave = sways * Math.sin(Math.PI * u) * ((4 + 5 * held) * Math.sin(u * 7 - s.clock * 1.3 + q.root * 2) + 15 * q.lash * Math.sin(u * 11 - s.clock * 15) + 12 * q.limp * Math.sin(u * 9 - s.clock * 5));
    // The end of one that has nothing yet is curled.
    return { x: A.x + ux * d * u - uy * wave, y: A.y + uy * d * u + ux * wave + sag * lift + 26 * q.limp * lift };
  });
}

/** The curl at the end of an arm that has hold of nothing. */
function curled(pts: readonly Pt[], k: number, way: number): readonly Pt[] {
  if (k < 0.05) return pts;
  const a = pts.at(-3)!;
  const b = pts.at(-1)!;
  let rot = Math.atan2(b.y - a.y, b.x - a.x);
  const out = [...pts];
  let { x, y } = b;
  for (let i = 0; i < 15; i++) {
    rot += way * (0.1 + 0.028 * i) * k;
    const step = 7.2 * (1 - i / 24) * k;
    x += Math.cos(rot) * step;
    y += Math.sin(rot) * step;
    out.push({ x, y });
  }
  return out;
}

function arm(g: G, s: Scene, H: Actor, q: Reach, ink: string): void {
  const pts = lineOf(s, H, q);
  const loose = s.boss.hold.left === q.root ? 0 : 1 - clamp(q.round * 1.3);
  const line = curled(pts, loose * clamp(q.out), q.root % 2 === 0 ? 1 : -1);
  const w = q.ring === null ? 13 : thick(q.ring);
  const fade = clamp(q.out * 3);
  const alpha = fade * clamp(H.fade);
  const draws = (): void => limb(g, line, (u) => lerp(lerp(40, 27, smooth(0, 0.3, u)), lerp(w, 5, loose * smooth(0.82, 1, u)), smooth(0.25, 0.92, u)), toneOf(clamp(q.limp)), ink, alpha);
  if (s.boss.hold.left !== q.root) return draws();
  draws();
  heldBy(g, pts.at(-1)!, gripOn("holdfast", H).rot, s.calm ? null : s.clock, ink, alpha);
}

/** The arm Maren left her, an arm of hers twice round it and tight, the cut end up. `clock`: null where nothing moves. */
export function heldBy(g: G, end: Pt, lies: number, clock: number | null, ink: string, alpha: number): void {
  const rot = lies + 1.02 + (clock === null ? 0 : 0.2 * Math.sin(clock * 5));
  const at: RingAt = { x: end.x, y: end.y, rot, r: 13, deep: 0.4 };
  const theirs = Array.from({ length: 22 }, (_, i): Pt => {
    const u = i / 21;
    const [along, off] = [lerp(-36, 50, u), 26 * smooth(0.55, 1, u) + (clock === null ? 0 : 5 * u * Math.sin(clock * 6 - u * 5))];
    return { x: end.x + along * Math.cos(rot) + off * Math.sin(rot), y: end.y + along * Math.sin(rot) - off * Math.cos(rot) };
  });
  for (const off of [-6, 7]) turnRound(g, at, 12, false, HOLD, ink, alpha, off);
  limb(g, theirs, (u) => lerp(23, 5, u ** 0.8), MAREN, ink, alpha);
  g.save();
  g.globalAlpha *= alpha;
  g.translate(theirs[0]!.x, theirs[0]!.y);
  g.rotate(rot);
  for (const [k, c] of [[1, C.pink], [0.56, MAREN.warm]] as const) {
    g.fillStyle = c;
    g.beginPath();
    g.ellipse(0, 0, 6.5 * k, 11 * k, 0, 0, TAU);
    g.fill();
  }
  g.restore();
  for (const off of [-6, 7]) turnRound(g, at, 12, true, HOLD, ink, alpha, off);
}

// ---- the sleeves -------------------------------------------------------------------------------------------------------------------

/** Where the sleeve of one that strikes is: round it before its tail. */
const sleeveAt = (a: Actor): RingAt => {
  const back = -a.f * 0.2 * a.w;
  const round = a.w < a.h * 1.35;
  return { x: a.x + back * Math.cos(a.rot) * (round ? 0.4 : 1), y: a.y + back * Math.sin(a.rot) + (round ? a.h * 0.12 : 0), rot: a.rot, r: Math.min(a.h * (round ? 0.3 : 0.32), 30) * a.s, deep: 0.3 };
};

/** Every one of hers that strikes wears so many turns of the same skin as there are arms round Maren: that is what makes it stronger. */
function sleeves(g: G, s: Scene, before: boolean, ink: string): void {
  const fate = s.board.hunter?.fate ?? null;
  if (fate?.word !== "clasp" || fate.harder === 0) return;
  for (const f of s.board.fish) {
    const a = s.actor(f.fig);
    if (a === undefined || a.gone || a.out || f.strike === null || f.order.kind !== "s" || s.past.dead.has(a.id)) continue;
    const n = Math.min(4, fate.harder);
    const at = sleeveAt(a);
    for (let i = 0; i < n; i++) turnRound(g, at, 7.4, before, HOLD, ink, clamp(a.fade), (i - (n - 1) / 2) * 9.4 * a.f);
  }
}

// ---- the water ---------------------------------------------------------------------------------------------------------------------

/**
 * The mouth of the canyon: dark, but for the jelly's light round her and on the floor under her. That goes with it as it
 * drifts off; and then the cold comes in from the edges with each squeeze.
 */
export function paintHoldWater(g: G, s: Scene): void {
  const H = hunterOf(s);
  if (H === undefined) return;
  const { m, clock } = s;
  const { tight, jelly } = s.boss.hold;
  const cold = clamp(s.boss.hold.cold);
  g.save();
  g.globalAlpha *= stillHis(H.end, clock);
  g.fillStyle = LIGHT.dusk(0.44 * (1 - cold));
  g.fillRect(-20, -20, m.W + 40, m.H + 40);
  g.fillStyle = LIGHT.cold(0.46 * cold);
  g.fillRect(-20, -20, m.W + 40, m.H + 40);
  // The dark stands round the two of them, nearer in a turn she squeezes, and once she has let go of Whisk with every turn.
  const mid = { x: lerp(m.W * 0.5, m.maren.x + 240, tight), y: m.H * 0.52 };
  const far = lerp(1.02, 0.62, clamp(tight)) * m.W * 0.62;
  g.save();
  g.translate(mid.x, mid.y);
  g.scale(1, 0.62);
  const dark = g.createRadialGradient(0, 0, far * 0.42, 0, 0, far);
  dark.addColorStop(0, LIGHT.edge(0));
  dark.addColorStop(0.55, LIGHT.edge(lerp(0.2, 0.4, cold)));
  dark.addColorStop(1, LIGHT.edge(lerp(0.6, 0.86, cold)));
  g.fillStyle = dark;
  g.fillRect(-m.W * 1.2, -m.H * 1.6, m.W * 2.4, m.H * 3.2);
  g.restore();
  g.restore();
  const from = jelly === null ? null : driftAt(jelly, clock);
  const lit = from !== null ? from.k : H.gone || s.past.dead.has(H.id) ? 0 : 1 - cold;
  if (lit < 0.02) return;
  const at = from ?? lapOf(s, H);
  // It flares as it comes free, and ebbs from there.
  const flares = jelly === null ? 0 : smooth(0, 0.1, clock - jelly.at) * Math.exp(-2.6 * (clock - jelly.at));
  const R = (430 + (s.calm ? 0 : 16 * Math.sin(clock * 1.7))) * (0.6 + 0.4 * lit + 0.9 * flares);
  const f = g.createRadialGradient(at.x, at.y, 6, at.x, at.y, R);
  f.addColorStop(0, LIGHT.yolk(Math.min(1, 0.62 * lit + 0.5 * flares)));
  f.addColorStop(0.34, LIGHT.yolk(0.26 * lit + 0.3 * flares));
  f.addColorStop(1, LIGHT.yolk(0));
  g.save();
  g.globalCompositeOperation = "lighter";
  g.fillStyle = f;
  g.beginPath();
  g.arc(at.x, at.y, R, 0, TAU);
  g.fill();
  // And where it lies on the floor under her.
  const floor = from === null ? lit : lit * 0.4;
  g.translate(at.x - 40, m.H * 0.78);
  g.scale(1, 0.2);
  const pool = g.createRadialGradient(0, 0, 10, 0, 0, 520);
  pool.addColorStop(0, LIGHT.yolk(0.5 * floor));
  pool.addColorStop(1, LIGHT.yolk(0));
  g.fillStyle = pool;
  g.fillRect(-520, -520, 1040, 1040);
  g.restore();
}

// ---- under and over the animals --------------------------------------------------------------------------------------------------------

/** What of the rings and arms is behind Maren, or before her. */
function rings(g: G, s: Scene, before: boolean, ink: string): void {
  const M = s.actor(FIG.hero);
  const fate = s.board.hunter?.fate ?? null;
  if (M === undefined || M.gone || fate?.word !== "clasp") return;
  const { hold } = s.boss;
  const shown = clamp(M.fade) * (1 - clamp(M.dead));
  const soon = s.board.playing ? hold.arms : fate.soon;
  for (let i = 0; i < ARMS; i++) {
    const at = ringAt(s, M, i);
    const q = hold.reach.find((x) => x.ring === i);
    const shut = clamp(q?.round ?? 0);
    if (shut < 0.98) empty(g, at, thick(i), before, hold.rings[i]!.k * shown * (1 - shut), i < soon ? 1 : 0, s.calm ? 0 : s.clock, i);
    if (q === undefined || shut < 0.02) continue;
    // Twice round, the second turn a little further on. About her middle the lower one is drawn closer, as a rope is that is pulled.
    const w = thick(i);
    const [first, last] = [clamp(shut * 2), clamp(shut * 2 - 1)];
    if (i !== MIDDLE) for (const [off, open] of [[-w * 0.48, first], [w * 0.48, last]] as const) turnRound(g, at, w, before, HOLD, ink, shown, off, open);
    else {
      turnRound(g, { ...at, r: at.r * 0.86, rot: at.rot + 0.1 }, w * 0.9, before, HOLD, ink, shown, w * 0.78, last);
      turnRound(g, { ...at, rot: at.rot - 0.05 }, w, before, HOLD, ink, shown, -w * 0.16, first);
    }
  }
}

/** Under the lanes: the arms that hold her, right across the water behind every strike. */
export function paintHeld(g: G, s: Scene, act: Act): void {
  const H = hunterOf(s);
  if (H === undefined || H.gone) return;
  for (const q of [...s.boss.hold.reach].sort((a, z) => (z.ring ?? 0) - (a.ring ?? 0))) if (q.ring !== null && q.round > 0.5) arm(g, s, H, q, outline[act]);
}

/** Under the animals and over the lanes: the arms that strike, and the far half of whatever the others are round. */
export function paintHoldUnder(g: G, s: Scene, act: Act): void {
  const H = hunterOf(s);
  if (H === undefined) return;
  const ink = outline[act];
  for (const q of s.boss.hold.reach) if ((q.ring === null || q.round <= 0.5) && q.root !== s.boss.hold.left) arm(g, s, H, q, ink);
  rings(g, s, false, ink);
  sleeves(g, s, false, ink);
}

export function paintHoldOver(g: G, s: Scene, act: Act): void {
  const ink = outline[act], H = hunterOf(s);
  // The one with Maren's arm in it lies before her.
  if (H !== undefined) for (const q of s.boss.hold.reach) if (q.root === s.boss.hold.left && q.ring === null) arm(g, s, H, q, ink);
  rings(g, s, true, ink);
  sleeves(g, s, true, ink);
}

// ---- the animals ---------------------------------------------------------------------------------------------------------------------------

/** Her with the arms she has left, whom she holds in one of them, and the jelly once it is off by itself: her arms are open from then on. */
export function herself(s: Scene, H: Figure, a: Actor): readonly Figure[] {
  const { hold } = s.boss;
  const { clock, calm } = s;
  const figure: Figure = { ...H, motion: { ...H.motion, n: hold.reach.length, then: hold.reach.length, turn: hold.jelly === null ? clamp(hold.turn) : 1 } };
  const out: Figure[] = [figure];
  const still = { strike: 0, coil: 0, recoil: 0, sink: 0, leave: 0 };
  const t = calm ? 0 : clock;
  if (hold.has !== null && hold.freed !== null) {
    // Maren has him out: up over the two of them in one arc, and down beside her.
    const u = calm ? 1 : clamp((clock - hold.freed - 0.25) / FREED);
    const M = s.actor(FIG.hero);
    const from = s.marks.get("maw") ?? { x: a.x - a.w * 0.3, y: a.y - a.h * 0.14 };
    if (M !== undefined) out.push({ id: `in${hold.has.id}`, art: hold.has.art, h: HELD * lerp(1, 1.2, u), f: 1, roll: 0, pale: 0, glass: 0, dark: 0, light: 1, x: lerp(from.x, M.x - 60, smooth(0, 1, u)), y: lerp(from.y, M.y - M.h * 0.5, u * u) - 130 * Math.sin(Math.PI * u), rot: -7 * (1 - u) ** 2, motion: { t: clock, breath: 0, ...still } });
  } else if (hold.has !== null && hold.let && !a.gone) {
    const at = slipAt(s, a);
    out.push({ id: `in${hold.has.id}`, art: hold.has.art, h: HELD, f: at.f, roll: 0, pale: 0, glass: 0, dark: 0, light: 1, x: at.x, y: at.y, rot: at.rot, motion: { t: clock, breath: Math.sin(clock * 5), ...still } });
  } else if (hold.has !== null && !a.gone) {
    out.push(
      // By the waist: his head out of the top of it and his tail out of the bottom; now and then he tries to get loose.
      { id: `in${hold.has.id}`, art: hold.has.art, h: HELD, f: -1, roll: 0, pale: 0, glass: 0, dark: 0, light: H.light, x: 0, y: 0, rot: 1.15 + 0.07 * Math.sin(t * 2.2) + 0.12 * Math.max(0, Math.sin(t * 0.9)) ** 8 * Math.sin(t * 23), motion: { t, breath: Math.sin(t * 2.1), ...still }, within: { of: H.id, x: 0, y: 1.5 * Math.sin(t * 1.7) } },
      { ...figure, part: "front" },
    );
  }
  if (hold.jelly !== null) {
    const q = driftAt(hold.jelly, clock);
    out.push({ id: "jelly", art: "egg_yolk", h: 118, f: 1, roll: 0, pale: 0, glass: 0, dark: 0, light: 1, x: q.x, y: q.y, rot: q.rot, motion: { t: clock, breath: Math.sin(clock * 3.2), ...still } });
  }
  return out;
}
