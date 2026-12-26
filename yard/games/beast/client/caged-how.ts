// What an SCP does as the bars shut round it (storeroom.tsx; 25 December 2026): one small thing, in half a second. It is its
// own thing, the one it does as its rule works (trophy-lives.ts), come as far as fits, and with it a turn, a duck or a step up to
// the bars. As numbers alone: skin/trophies.ts moves its body by them; where no 3D is drawn its picture is moved. No three here.

import type { TrophyKey } from "../mechanics/types.ts";
import { trophyKeyOf } from "./trophy-lives.ts";

/** How it stands at a moment: turned about its own middle and tipped, in radians (`yaw` to the right, `nod` up, `roll` over); how high and how wide it is, and how much nearer, of itself; how far off its place, in its own heights. */
export type Stance = { readonly yaw: number; readonly nod: number; readonly roll: number; readonly high: number; readonly wide: number; readonly near: number; readonly up: number };

const AT_REST: Stance = { yaw: 0, nod: 0, roll: 0, high: 1, wide: 1, near: 1, up: 0 };

/** From `from` to `to`, eased, 0 to 1. */
const eases = (t: number, from: number, to: number): number => { const k = Math.min(1, Math.max(0, (t - from) / (to - from))); return k * k * (3 - 2 * k); };
/** There by `there`, and home again from `leaves` to `home`. */
const trip = (t: number, from: number, there: number, leaves: number, home: number): number => eases(t, from, there) * (1 - eases(t, leaves, home));

/** `t` is in ms from the moment its lock goes red; the bars are shut at `STOPS.cages.shut`. */
type Does = (t: number) => Partial<Stance>;
const DOES = {
  /** Round to one side where the noise is, to the other, and stays so: it has seen them. */
  looks: (t) => ({ yaw: -0.62 * trip(t, 40, 150, 230, 340) + 0.55 * eases(t, 250, 370), nod: 0.08 * trip(t, 40, 150, 260, 380), high: 1 + 0.05 * trip(t, 120, 190, 250, 330) }),
  /** Down at the clank, and up again to see. */
  ducks: (t) => ({ high: 1 - 0.3 * trip(t, 90, 200, 300, 450), wide: 1 + 0.12 * trip(t, 90, 200, 300, 450), yaw: 0.4 * eases(t, 320, 440) }),
  /** Up to the bars and against them, twice. */
  presses: (t) => ({ near: 1 + 0.16 * eases(t, 130, 260) + 0.05 * trip(t, 330, 390, 400, 480), wide: 1 + 0.05 * trip(t, 230, 270, 300, 350) + 0.05 * trip(t, 360, 400, 420, 480), nod: -0.1 * eases(t, 130, 260), roll: 0.06 * Math.sin(Math.max(0, t - 260) / 38) * (1 - eases(t, 330, 500)) }),
  /** A thing with no face: the clank throws it off its floor, and it rocks. */
  jolts: (t) => { const s = Math.max(0, t - 185); return { up: s <= 0 ? 0 : 0.09 * Math.abs(Math.sin(s / 48)) * Math.exp(-s / 95), roll: s <= 0 ? 0 : 0.16 * Math.sin(s / 42) * Math.exp(-s / 130) }; },
} as const satisfies Readonly<Record<string, Does>>;

/**
 * Which of them each does, by its trophy's key, or none, and how far through its own thing it comes, 0 to 1: the coat's hands go
 * flat against the bars, the pods roll up to them, the slug rears, the pizza box claps shut. One that is not named looks.
 */
const WHO: Partial<Readonly<Record<TrophyKey, readonly [does: keyof typeof DOES | null, own: number]>>> = {
  biscuit: ["presses", 0.45], clipboard: [null, 0.45], creepy_doll: [null, 0.5], feedback_loop: [null, 0.5], snack_bag: [null, 0.2], sticky_note: ["jolts", 0.4],
  collector_shelf: [null, 0.5], boombox: ["jolts", 0.45], gift_bag: ["ducks", 0.2], clown_car: [null, 0.5], spare_key: [null, 0.5], night_light: ["looks", 0.4],
  donation_box: [null, 0.5], glow_stick: ["jolts", 0.35], mixed_bag: ["jolts", 0.5], padlock: ["jolts", 0.5], toolbox: ["jolts", 0.4], clicker: ["ducks", 0.3],
};

/** How the SCP a trophy is stands, and how far it is through its own thing, `t` ms after its lock went red. */
export function cagedHow(relic: string, t: number): { readonly stance: Stance; readonly work: number } {
  const [does, own] = WHO[trophyKeyOf(relic)] ?? ["looks", 0.4];
  return t <= 0 ? { stance: AT_REST, work: 0 } : { stance: does === null ? AT_REST : { ...AT_REST, ...DOES[does](t) }, work: own * eases(t, 110, 480) };
}

/** The same of a flat picture of it, as a transform from its foot. */
export const flatStance = ({ yaw, roll, high, wide, near, up }: Stance): string => `translateY(${-100 * up}%) rotate(${-roll}rad) scale(${near * wide * Math.cos(yaw * 0.7)}, ${near * high}) skewY(${yaw * 3}deg)`;
