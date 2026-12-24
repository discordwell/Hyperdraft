// Maren's health, on her (the owner, 2026-12-23: eighty health, eight arms): for each eighth of her greatest health that is
// gone one of her arms is pale and curled up under her, and the next is pale from its end inward by what is gone of it. What
// the hunt's turn would take is seen before END TURN: so much more of them blanches, and takes its colour again as she guards
// or inks. An arm draws in at the blow that takes the last of it, and uncurls as she is healed. Which is the first to go and
// which the last: skin/cephalopods.ts `spent`.

import { lostOf } from "../../skin/arms.ts";
import { spent } from "../../skin/cephalopods.ts";
import type { Motion, Spent } from "../../skin/poses.ts";
import type { Board } from "./board.ts";
import { clamp } from "./measure.ts";
import type { Moving } from "./scene.ts";
import { follow } from "./scene.ts";

type Arm = Moving & { over: number; tip: number; wan: number };
export type ArmsNow = { readonly all: readonly Arm[]; /** How many are curled up. */ gone: number; /** How far the one that holds up her ink is up (ink/painter.ts). */ readonly ink: Moving & { up: number }; /** How many are off her and fight for themselves, and how far the next to go is up and waves. */ readonly off: Moving & { n: number; waves: number } };
export const newArms = (): ArmsNow => ({ all: Array.from({ length: 9 }, () => ({ v: {}, over: 0, tip: 0, wan: 0 })), gone: 0, ink: { v: {}, up: 0 }, off: { v: {}, n: 0, waves: 0 } });

/** How she is now, and by the plan. */
export function armsOf(b: Pick<Board, "maren" | "playing">): Spent {
  const { hp, max, after } = b.maren;
  const lost = lostOf(hp, max);
  return spent(lost, b.playing ? lost : Math.max(lost, lostOf(after, max)));
}

/** Over `dt` seconds toward what they are now; at once with none. `inks`: whether her ink is held up. Says how many more are curled up than were. */
export function stepArms(now: ArmsNow, b: Pick<Board, "maren" | "playing">, inks: boolean, dt: number | null): number {
  const to = armsOf(b);
  if (dt === null) Object.assign(now.ink, { v: {}, up: inks ? 1 : 0 });
  else follow(now.ink, "up", inks ? 1 : 0, 12, dt);
  const { given, gives } = b.maren;
  if (dt === null) Object.assign(now.off, { v: {}, n: given, waves: gives ? 1 : 0 });
  else {
    follow(now.off, "n", given, given > now.off.n ? 9 : 6, dt);
    follow(now.off, "waves", gives ? 1 : 0, 9, dt, 0.7);
  }
  now.all.forEach((a, i) => {
    const [over, tip, wan] = to[i]!;
    if (dt === null) return void Object.assign(a, { v: {}, over, tip, wan });
    // It blanches first and draws in after it, a third of a second in all; back it comes slower, and swings a little past.
    follow(a, "tip", tip, b.playing ? (tip > a.tip ? 30 : 9) : 13, dt);
    follow(a, "wan", wan, 12, dt);
    follow(a, "over", over, over > a.over ? 15 : 8, dt, over > a.over ? 0.8 : 0.62);
  });
  const was = now.gone;
  now.gone = to.filter(([over]) => over === 1).length;
  return dt === null ? 0 : now.gone - was;
}

const within = (n: number, lo: number): number => (Math.abs(n) < 0.002 ? 0 : Math.min(1, Math.max(lo, n)));
/** As her rig takes them (skin/poses.ts `Motion`). */
export const offNow = ({ off }: ArmsNow): Pick<Motion, "given" | "waves"> => ({ given: Math.abs(off.n - Math.round(off.n)) < 0.03 ? Math.round(off.n) : Math.max(0, off.n), waves: clamp(off.waves, 0, 1.1) });
export const eightNow = (now: ArmsNow): Spent => now.all.map((a) => [within(a.over, -0.06), within(a.tip, 0), within(a.wan, 0)] as const);
