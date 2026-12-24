// What an aimed card goes to its foe by (packages/shell/src/ui/AimLayer.tsx; the owner, 2026-12-24: one drawn arrow "in the hand
// of the game", a rope with the hook of a cow-hand): a laid rope, bone with a plum line round it, and a steel hook at its
// end that turns as the rope goes and shuts, lemon, on what it takes hold of. Pure.

import type { AimDraw } from "../../../packages/shell/src/ui/AimLayer.tsx";
import { atHead } from "../../../packages/shell/src/ui/AimLayer.tsx";

const LINE = "var(--game-ink-plum-deep)";

/** The hook, its foremost point at 0 0 and going right: its body, the latch across its mouth, and the ring the rope is tied to. */
const HOOK = {
  body: "M-34 0C-31 0 -32 -15 -23 -15H-19A15 15 0 0 1 -19 15Q-30 15 -33 7",
  latch: "M-33 7L-31 -9",
  ring: "M-46 0a7 7 0 1 0 14 0a7 7 0 1 0 -14 0",
} as const;

export const rope: AimDraw = (aim) => {
  const { d, holds, scale: k } = aim, move = atHead(aim);
  const metal = holds === null ? "var(--game-ink-bone)" : "var(--game-ring)", body = holds === null ? HOOK.body : `${HOOK.body}${HOOK.latch}`;
  return [
    { d, stroke: LINE, width: 16 * k },
    { d, stroke: "var(--game-ink-bone)", width: 9 * k },
    // The turns of its strands, which run out with it from the card.
    { d, stroke: LINE, width: 9 * k, dash: `${2.2 * k} ${11.8 * k}`, cap: "butt", opacity: 0.6 },
    { d: body, move, stroke: LINE, width: 16 },
    { d: HOOK.ring, move, stroke: LINE, width: 13 },
    { d: body, move, stroke: metal, width: 8 },
    { d: HOOK.ring, move, stroke: metal, width: 5 },
  ];
};

/** What is said of it as it takes hold (touch.ts). */
export const ROPED_HEARD = "rope:holds";
