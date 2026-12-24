// A boss comes into its hunt (../looms.ts), as the stage moves it: where its shape is as it goes by behind Maren in the
// dark, and the way in of each. All of it hangs on the time since the page opened alone, so whatever ends it (a press, a
// frozen page) has everyone in their places at once.

import type { FigureId } from "../../../../packages/shell/src/game.ts";
import type { Coming, Way } from "../looms.ts";
import { SHOWS, SINKS, loomsHeard } from "../looms.ts";
import { TAU, clamp, lerp, smooth } from "./measure.ts";
import type { Pt } from "./measure.ts";
import type { Actor, Scene } from "./scene.ts";

export type Looms = { readonly who: FigureId; readonly at: number; /** When the dark began to fall: with the page, before he is in it. */ readonly dusks: number; readonly how: Coming; /** Its kin come in after it. */ readonly kin: readonly FigureId[]; /** What is yet to be heard of it. */ readonly heard: Heard[] };
type Heard = ReturnType<typeof loomsHeard>[number];

/** Where it is, which way it faces and how large, how much of it is only a shape, and how it holds itself. */
type Pose = Pt & { readonly rot: number; readonly s: number; readonly f: number; readonly shape: number; readonly coil?: number; readonly strike?: number };
/** What a way in is made of: the water's size, the boss's own, its place in the hunt, how large its shape is, and when it comes. */
type In = { readonly W: number; readonly H: number; readonly w: number; readonly h: number; readonly to: Pt; readonly big: number; readonly comes: number; readonly secs: number };

const slows = (u: number): number => 1 - (1 - u) ** 3;
/** Its shape goes by over her, from the shallow side to the deep one, in a low arc. `gone`: when the last of it is out of sight. */
const by = (t: number, q: In, gone: number): Pose => {
  const u = clamp((t - SHOWS) / (gone - SHOWS));
  const half = q.w * q.big * 0.55;
  return { x: lerp(-half, q.W + half, u), y: q.H * (0.36 - 0.08 * Math.sin(Math.PI * u)), rot: -0.12 * Math.cos(Math.PI * u), s: q.big, f: 1, shape: 1 };
};

const WAYS: Readonly<Record<Way, (t: number, q: In) => Pose>> = {
  // One stroke, sword first; it stops dead, and the water it brought goes on.
  darts: (t, q) => {
    if (t < q.comes) return by(t, q, q.comes - 0.05);
    const u = (t - q.comes) / q.secs;
    const e = 1 - (1 - clamp(u / 0.62)) ** 3;
    const over = 58 * Math.sin(Math.PI * smooth(0.36, 1, u));
    return { x: lerp(q.W + q.w * 0.7, q.to.x, e) - over, y: q.to.y - 34 * (1 - e), rot: -0.05 * (1 - e), s: 1, f: -1, shape: 1 - smooth(0.1, 0.5, u) };
  },
  // It comes round out of the haze as if there were time enough, and there is.
  cruises: (t, q) => {
    if (t < q.comes) return by(t, q, q.comes);
    const u = (t - q.comes) / q.secs;
    const e = 1 - (1 - u) ** 2;
    return { x: lerp(q.W + q.w * 0.45, q.to.x, e) - 70 * Math.sin(Math.PI * u), y: q.to.y - 88 * (1 - e) + 26 * Math.sin(Math.PI * u), rot: 0.2 * Math.sin(Math.PI * u) * (1 - u) - 0.1 * (1 - e), s: lerp(0.72, 1, e), f: -1, shape: 1 - smooth(0.05, 0.6, u) };
  },
  // Her lamp is all there is to see: it goes by, stops where she will be, comes about; and there are the teeth.
  lamp: (t, q) => {
    const u = clamp((t - SHOWS) / (q.comes - 0.1 - SHOWS));
    const e = 1 - (1 - u) ** 1.7;
    const lit = smooth(q.comes + 0.05, q.comes + 0.75 * q.secs, t);
    const near = smooth(0.55, 1, u);
    return { x: lerp(-q.w * q.big * 0.55, q.to.x, e), y: lerp(q.H * 0.34, q.to.y, near) - 40 * Math.sin(Math.PI * e), rot: -0.14 * Math.cos(Math.PI * u) * (1 - u), s: lerp(q.big, 1, near), f: 1 - 2 * smooth(q.comes - 0.22, q.comes + 0.1, t), shape: 1 - lit, strike: 0.9 * Math.sin(Math.PI * clamp((t - q.comes) / q.secs)) };
  },
  // Bell first she goes by; then up from under, an arm's haul and another, and opens.
  unfolds: (t, q) => {
    if (t < q.comes) {
      const p = by(t, q, q.comes);
      return { ...p, rot: 1.15 + p.rot, y: p.y + 20, coil: 0.4 + 0.6 * Math.abs(Math.sin((t - SHOWS) * 5)) };
    }
    const u = (t - q.comes) / q.secs;
    const e = 0.56 * smooth(0, 0.44, u) + 0.44 * smooth(0.46, 0.94, u);
    return { x: q.to.x + 210 * (1 - e), y: q.to.y + (q.H * 0.55 + q.h * 0.6) * (1 - e), rot: 0.42 * (1 - e), s: 1, f: -1, shape: 1 - smooth(0.2, 0.8, u), coil: 1 - smooth(0.5, 1, u) };
  },
  // Before the wind, over on her side; and she rights herself where she will be, and rocks.
  sails: (t, q) => {
    if (t < q.comes) {
      const p = by(t, q, q.comes - 0.05);
      return { ...p, y: p.y + 60 };
    }
    const u = (t - q.comes) / q.secs;
    const e = slows(clamp(u / 0.7));
    const rocks = Math.sin(TAU * 1.5 * clamp((u - 0.5) / 0.5)) * (1 - smooth(0.6, 1, u));
    return { x: lerp(q.W + q.w * 0.6, q.to.x, e), y: q.to.y - 16 * Math.sin(Math.PI * 3 * u) * (1 - u), rot: -0.34 * smooth(0, 0.12, u) * (1 - smooth(0.34, 0.6, u)) + 0.09 * rocks, s: 1, f: -1, shape: 1 - smooth(0.08, 0.5, u), coil: 0.8 * (1 - smooth(0.4, 0.7, u)) };
  },
  // It goes by, all of it, for it is long; comes about; and is alight.
  kindles: (t, q) => {
    if (t < q.comes) return by(t, q, q.comes);
    const u = (t - q.comes) / q.secs;
    const e = slows(clamp(u / 0.86));
    return { x: lerp(q.W + q.w * 0.6, q.to.x, e) - 24 * Math.sin(Math.PI * u), y: q.to.y + 60 * (1 - e) * Math.cos(u * 5), rot: 0.14 * Math.sin(TAU * 0.8 * u) * (1 - u), s: 1, f: -1, shape: 1 - smooth(0.3, 0.8, u), coil: 0.6 * smooth(0.36, 0.56, u) * (1 - smooth(0.56, 0.62, u)), strike: 0.75 * smooth(0.58, 0.68, u) * (1 - smooth(0.74, 1, u)) };
  },
  // She has hung there in the dark all the while: one flash shows no more than her black against it, and with the next she is there.
  flashes: (t, q) => {
    if (t < q.comes - 0.3) return by(t, q, q.comes - 0.35);
    const u = (t - q.comes) / q.secs;
    const [first, next] = [0, 0.4].map((at) => smooth(at, at + 0.05, u) * (1 - smooth(at + 0.12, at + (at > 0 ? 0.5 : 0.26), u))) as [number, number];
    return { x: q.to.x + 26 * (1 - smooth(-0.3, 0.5, u)), y: q.to.y, rot: 0, s: 1, f: -1, shape: 1 - smooth(0.4, 0.5, u), coil: smooth(0.28, 0.38, u) * (1 - smooth(0.4, 0.44, u)), strike: Math.max(first, next) };
  },
  // He goes over on his back as he comes, for the fun of it, and thrusts his head out at her: that is the bark.
  rolls: (t, q) => {
    if (t < q.comes) {
      // Stretched out as he swims, his head before him.
      const p = by(t, q, q.comes - 0.05);
      return { ...p, rot: 0.6 + p.rot, y: p.y + 34, strike: 0.4 };
    }
    const u = (t - q.comes) / q.secs;
    const e = slows(clamp(u / 0.78));
    const over = TAU * smooth(0.04, 0.66, u);
    return { x: lerp(q.W + q.w * 0.6, q.to.x, e) - 46 * Math.sin(over), y: q.to.y - 74 * Math.sin(over / 2) ** 2, rot: over, s: 1, f: -1, shape: 1 - smooth(0.08, 0.5, u), coil: 0.7 * smooth(0.5, 0.66, u) * (1 - smooth(0.66, 0.7, u)), strike: 0.8 * smooth(0.66, 0.74, u) * (1 - smooth(0.8, 1, u)) };
  },
  // Fins first, as he swims: one stroke past her in the dark, and with the next he is there.
  jets: (t, q) => {
    const first = slows(clamp((t - SHOWS) / (q.comes - SHOWS)));
    const next = slows(clamp((t - q.comes) / (0.8 * q.secs)));
    const half = { x: q.W * 0.5, y: q.H * 0.36 };
    const from = -q.w * q.big * 0.6;
    const pull = (since: number): number => (since < 0 ? 1 : clamp(1 - since / 0.4));
    return { x: next > 0 ? lerp(half.x, q.to.x, next) + 40 * Math.sin(Math.PI * next) : lerp(from, half.x, first), y: next > 0 ? lerp(half.y, q.to.y, next) : lerp(q.H * 0.4, half.y, first), rot: -0.08 * (1 - next), s: lerp(q.big, 1, next), f: -1, shape: 1 - smooth(0.05, 0.6, next), coil: t < q.comes - 0.14 ? 0.7 * pull(t - SHOWS - 0.1) : Math.max(smooth(q.comes - 0.14, q.comes, t) * pull(t - q.comes), 0) };
  },
};

/** How much of the light is gone. */
export const gloomAt = ({ at, dusks, how }: Looms, clock: number): number => {
  const t = clock - at;
  return smooth(0, SINKS, clock - dusks) * (1 - smooth(how.comes, how.comes + 0.8 * how.secs, t));
};
/** Whether it has come in: from then on what is written of it may be read. */
export const isIn = ({ at, how }: Looms, clock: number): boolean => clock - at >= how.comes + how.named * how.secs;
/** Whether all of it is over: it is there. */
export const isOver = ({ at, how }: Looms, clock: number): boolean => clock - at >= how.comes + how.secs;

/** It sets out as the page opens. */
export function looms(s: Scene, how: Coming): void {
  const H = s.board.hunter!;
  const a = s.actor(H.fig);
  if (a === undefined) return;
  s.looms = { who: H.fig, at: s.clock, dusks: s.dusks ?? s.clock, how, kin: s.board.kin.map((k) => k.fig), heard: [...loomsHeard(how)] };
  // The water it brings with it, as it stops.
  const pushed = (secs: number, n: number, way: 1 | -1): void => s.after(secs, () => {
    for (let i = 0; i < n; i++) {
      const [t, v] = [(s.dice() - 0.5) * 1.5, 160 + 340 * s.dice()];
      s.bits.push({ kind: "bubble", x: a.x + way * a.w * (0.1 + 0.4 * s.dice()), y: a.y + (s.dice() - 0.5) * a.h * 0.6, vx: way * Math.cos(t) * v, vy: Math.sin(t) * v - 30, r: 2.5 + 7 * s.dice(), life: 0.6 + 0.7 * s.dice(), age: 0 });
    }
  });
  if (how.way === "darts") pushed(how.comes + 0.3 * how.secs, 34, -1);
  if (how.way === "jets") {
    pushed(SHOWS + 0.2, 12, -1);
    pushed(how.comes + 0.08, 30, -1);
  }
  if (how.way === "sails") for (const u of [0.1, 0.3, 0.5]) pushed(how.comes + u * how.secs, 10, 1);
  if (how.way === "kindles") pushed(how.comes + 0.62 * how.secs, 26, -1);
  if (how.way === "flashes") pushed(how.comes + 0.42 * how.secs, 18, -1);
  if (how.way === "rolls") for (const u of [0.12, 0.36, 0.68]) pushed(how.comes + u * how.secs, 14, -1);
  if (how.way === "unfolds") for (const u of [0.2, 0.62]) pushed(how.comes + u * how.secs, 14, 1);
}

/** What is heard of it now. What a long frame went past together is heard together, the hush once. */
export function heardNow({ at, heard }: Looms, clock: number): readonly Heard["sound"][] {
  const due = heard.findIndex((x) => at + x.at > clock);
  return [...new Set(heard.splice(0, due < 0 ? heard.length : due).map((x) => x.sound))];
}

/** One of the hunt's as it comes in. False once it is there, and for whoever has no part in it. */
export function comesIn(s: Scene, a: Actor, dt: number): boolean {
  const L = s.looms;
  if (L === null || a.side !== "hunt") return false;
  const { how } = L;
  const t = s.clock - L.at;
  const was = { x: a.x, y: a.y };
  if (a.id === L.who) {
    if (t >= how.comes + how.secs) {
      a.shape = 0;
      return false;
    }
    const { shape, x, y, rot, s: size, f, coil = 0, strike = 0 } = WAYS[how.way](t, { W: s.m.W, H: s.m.H, w: a.size.w, h: a.size.h, to: a.goal, big: Math.max(1, 1180 / a.size.w), comes: how.comes, secs: how.secs });
    Object.assign(a, { x, y, rot, s: size, f, shape, coil, strike, fade: 1 });
  } else {
    // Its kin follow, out of the open water they hunt in.
    const i = L.kin.indexOf(a.id);
    const e = slows(clamp((t - how.comes - 0.15 - 0.07 * i) / 0.6));
    if (i < 0 || e >= 1) return false;
    Object.assign(a, { x: a.goal.x + (s.m.W - a.goal.x + a.size.w) * (1 - e), y: a.goal.y, rot: 0, s: a.goal.s, f: a.goal.f, fade: 1 });
  }
  a.v = {};
  // It beats as fast as it swims.
  a.beat += Math.min(dt * 4, dt + Math.hypot(a.x - was.x, a.y - was.y) * 0.004) % TAU;
  return true;
}
