// What an aimed card goes to its foe by (packages/shell/src/ui/AimLayer.tsx; the owner, 2026-12-24: one drawn arrow "in the hand
// of the game", a rope with the hook of a cow-hand): a laid rope, bone with a plum line round it, and a steel hook at its
// end that turns as the rope goes and shuts, lemon, on what it takes hold of. Pure.

import type { Rect } from "../../../packages/shell/src/game.ts";
import type { AimDraw } from "../../../packages/shell/src/ui/AimLayer.tsx";
import { bowOf } from "../../../packages/shell/src/ui/AimLayer.tsx";

const LINE = "var(--game-ink-plum-deep)";

/** The hook, its foremost point at 0 0 and going right: its ring, where the rope is tied, its body, and the latch across its mouth. */
const HOOK = {
  ring: 45,
  body: "M-40 0C-35 0 -33 -11 -24 -11H-14.5A11 11 0 0 1 -14.5 11Q-22.5 11 -25.5 4.5",
  latch: "M-25.5 4.5L-28 -10",
  eye: "M-50 0a5 5 0 1 0 10 0a5 5 0 1 0 -10 0",
} as const;

/** How much smaller it is on a phone. */
const SMALL = 0.62;

export const rope: AimDraw = ({ from, to, holds, small }) => {
  const k = small ? SMALL : 1;
  const { d, turn } = bowOf(from, to, HOOK.ring * k);
  const move = `translate(${to.x.toFixed(2)} ${to.y.toFixed(2)}) rotate(${((turn * 180) / Math.PI).toFixed(2)}) scale(${k})`;
  const metal = holds === null ? "var(--game-ink-steel)" : "var(--game-ring)";
  const shape = holds === null ? HOOK.body : `${HOOK.body}${HOOK.latch}`;
  return [
    { d, stroke: LINE, width: 12 * k },
    { d, stroke: "var(--game-ink-bone)", width: 7 * k },
    // The lay of its strands, which runs out with it from the card.
    { d, stroke: LINE, width: 7 * k, dash: `${1.8 * k} ${7.2 * k}`, cap: "butt", opacity: 0.55 },
    { d: shape, move, stroke: LINE, width: 11.5 },
    { d: HOOK.eye, move, stroke: LINE, width: 8.5 },
    { d: shape, move, stroke: metal, width: 6 },
    { d: HOOK.eye, move, stroke: metal, width: 3.5 },
  ];
};

/** What is said of it as it takes hold (touch.ts). */
export const ROPED_HEARD = "rope:holds";

/** Clear of a number the hook stands beside, in px. */
const BESIDE = 5;
/** What the hook stops at: beside a number or a sign, never on it. */
export const beside = (r: Rect): Rect => ({ x: r.x - BESIDE, y: r.y - BESIDE, w: r.w + 2 * BESIDE, h: r.h + 2 * BESIDE });
