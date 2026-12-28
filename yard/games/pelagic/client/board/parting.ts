// How Act 2 ends, whoever sat at its foot: as the beaten one goes down Maren reaches into it for Whisk, it shuts on the arm
// she has in there, and she goes on without that one (bible/story.ts `cost.arm`). Act 3 opened with the arm in its grip, and
// in the fight nobody had seen her lose it (the owner's Mac on film, 2026-12-28). Mother Holdfast has her by that arm
// already, and does the first half of it her own way (holdfast.ts). State and motion only; what it looks like is
// skin-parting.ts's.

import { figureOf } from "../../skin/roster.ts";
import { endMs } from "../ends.ts";
import type { Figure } from "./cast.ts";
import type { Pt } from "./measure.ts";
import { TAU, clamp, lerp, smooth } from "./measure.ts";
import type { Actor, Scene } from "./scene.ts";
import { animal } from "./stand.ts";

/** How a hunt is named at whose end she loses it: any of the four who may sit at the foot of Act 2. */
export const costsArm = (hunt: string): boolean => /^(?:hunter_)?boss[-_]2/.test(hunt);

/** In seconds after the last blow at Normal: her arm sets out, is in there, it shuts, and she is free of it. */
export const REACHES = { from: 0.3, there: 0.7, shuts: 0.78, till: 1.36 } as const;
/** Whisk as he is drawn, by the card he is. */
export const WHISK = figureOf("follower", "goatfish");
/** How long the arm takes from her to where it stays, and Whisk from there to Maren. */
const WHIPS = 0.5;
const COMES = 1.05;

/** `at`: the blow, on the stage's clock; `k`: how much slower than Normal it is told; `torn`: where the arm left her, and when; `whisk`: he comes out of there. */
export type Parting = { readonly at: number; readonly k: number; torn: (Pt & { readonly at: number }) | null; readonly whisk: boolean };

/** How much slower than at Normal an end is told that takes `secs`. */
export const paceOf = (secs: number): number => (secs * 1000) / endMs("boss");

/** Where each has hold of the arm, off its own middle, in its widths and heights as it looks to the left; and which way the arm lies there, from its cut end. */
const GRIPS: Readonly<Record<string, Pt & { readonly rot: number }>> = {
  glim: { x: -0.24, y: 0.19, rot: 0.34 },
  holdfast: { x: -0.2, y: 0.2, rot: 0.9 },
  flasher: { x: -0.3, y: 0.1, rot: -0.3 },
  fire_body: { x: -0.48, y: 0.3, rot: 0.3 },
};
export type Grip = Pt & { readonly rot: number };
/** Where the arm is in the one with this drawing, as it hangs or lies there. */
export function gripOn(art: string, a: Pick<Actor, "x" | "y" | "w" | "h" | "rot">): Grip {
  const g = GRIPS[animal(art)] ?? GRIPS["glim"]!, [x, y] = [g.x * a.w, g.y * a.h], [c, s] = [Math.cos(a.rot), Math.sin(a.rot)];
  return { x: a.x + x * c - y * s, y: a.y + x * s + y * c, rot: g.rot + a.rot };
}

/** How long the arm is once it is off her, and how much of it sticks out on the side of its cut end. */
const LONG = 250;
const OUT = 0.6;
/** The arm where it stays: across the grip, the cut end up and its tip rolled in, `n` steps of it from the cut end. */
export function restsIn(grip: Grip, clock: number, n: number): Pt[] {
  const pts: Pt[] = [], step = LONG / n;
  let [x, y, rot] = [0, 0, 0.22 * Math.sin(clock * 1.9)];
  for (let i = 0; i <= n; i++) {
    const u = i / n;
    pts.push({ x, y });
    rot += (0.55 + 15 * smooth(0.42, 1, u) ** 1.5 * (1 + 0.05 * Math.sin(clock * 2.3))) / n;
    x += Math.cos(rot) * step * (1 - 0.5 * u);
    y += Math.sin(rot) * step * (1 - 0.5 * u);
  }
  const mid = pts[Math.round(n * OUT * 0.6)]!, [c, s] = [Math.cos(grip.rot), Math.sin(grip.rot)];
  return pts.map((q) => ({ x: grip.x + (q.x - mid.x) * c - (q.y - mid.y) * s, y: grip.y + (q.x - mid.x) * s + (q.y - mid.y) * c }));
}

/** So long after the blow it is, at Normal; Infinity where nothing moves. */
export const sinceBlow = (s: Pick<Scene, "clock" | "calm">, p: Parting): number => (s.calm ? Infinity : (s.clock - p.at) / p.k);
/** How far the arm is out, how hard it is pulled, and how much of its way to where it stays the part of it at `u` from the cut end has done. */
export const outBy = (t: number): number => smooth(REACHES.from, REACHES.there, t);
export const pulledBy = (t: number): number => smooth(REACHES.shuts, REACHES.till, t);
export const homeBy = (t: number, u: number): number => 1 - (1 - clamp(((t - REACHES.till) / WHIPS) * 1.35 - 0.35 * (1 - u))) ** 3;

/** Where whoever she has out of there rides: on her head. */
export const ridesOn = (her: Pick<Actor, "x" | "y" | "h">): Pt => ({ x: her.x - 60, y: her.y - her.h * 0.5 });
/** How high he is drawn there. */
export const RIDER = 72;

/** Whisk on his way from the grip to her, up over the two of them in one arc, and then where he rides; null before he is out. */
export function whiskAt(s: Pick<Scene, "clock" | "calm">, p: Parting, grip: Pt, her: Pick<Actor, "x" | "y" | "h">): Figure | null {
  const t = sinceBlow(s, p) - REACHES.there;
  if (!p.whisk || t < 0) return null;
  const u = clamp(t / COMES), to = ridesOn(her), clock = s.calm ? 0 : s.clock;
  return {
    id: "freed", art: WHISK, h: RIDER * lerp(0.8, 1, u), f: 1, roll: 0, pale: 0, glass: 0, dark: 0, light: 1,
    x: lerp(grip.x, to.x, smooth(0, 1, u)), y: lerp(grip.y, to.y, u * u) - 130 * Math.sin(Math.PI * u), rot: -TAU * (1 - u) ** 2,
    motion: { t: clock, breath: s.calm ? 0 : Math.sin(clock * 2.4), strike: 0, coil: 0, recoil: 0, sink: 0, leave: 0 },
  };
}
