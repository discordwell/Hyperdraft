// What an aimed card goes to its foe by (packages/shell/src/ui/AimLayer.tsx; the owner, 2026-12-24: one drawn arrow "in the hand
// of the game", a rope with the hook of a cow-hand): a rope of bone, banded across and lined in plum, and at its end a
// grapnel that is an arrow too. It is the same on both sides of its own line, so it never turns over. At rest it is bone,
// the clearest on grass, sky, iron and a grey dog alike; lemon, its horns drawn in, it has hold. Pure.

import type { AimDraw } from "../../../packages/shell/src/ui/AimLayer.tsx";
import { atHead } from "../../../packages/shell/src/ui/AimLayer.tsx";

const LINE = "var(--game-ink-plum-deep)", BONE = "var(--game-ink-bone)";

/** The grapnel, its point at 0 0 and going right: a crisp point, two horns that thin toward their ends `wide` to each side and `back` behind it, and the shank between them; and the light along one horn. */
function grapnel(wide: number, back: number): { readonly body: string; readonly light: string } {
  const lower = `C-6 9 ${back + 14} ${wide + 5} ${back} ${wide + 4}C${back - 5} ${wide + 3.5} ${back - 5} ${wide - 2.5} ${back} ${wide - 3}C${back + 9} ${wide - 4} -14 10 -13 4`;
  const upper = `L-13 -4C-14 -10 ${back + 9} ${4 - wide} ${back} ${3 - wide}C${back - 5} ${2.5 - wide} ${back - 5} ${-3.5 - wide} ${back} ${-4 - wide}C${back + 14} ${-5 - wide} -6 -9 0 0Z`;
  return { body: `M0 0${lower}L-42 4L-42 -4${upper}`, light: `M-9 -7C-13 -12 -18 ${0.5 - wide} ${back + 2} ${-0.5 - wide}` };
}
const HEAD = { free: grapnel(20, -26), holds: grapnel(16, -32) } as const;
/** The rope's end, bound twice round the shank. */
const BOUND = "M-37 -5.5V5.5M-31 -5.5V5.5";

export const rope: AimDraw = (aim) => {
  const { d, holds, scale: k } = aim, move = atHead(aim), head = HEAD[holds === null ? "free" : "holds"];
  return [
    { d: head.body, move, stroke: LINE, width: 9 },
    { d, stroke: LINE, width: 15 * k },
    { d, stroke: BONE, width: 8 * k },
    // Its turns, measured from the card: they lie still on it as it goes.
    { d, stroke: LINE, width: 8 * k, dash: `${2.6 * k} ${9.6 * k}`, cap: "butt", opacity: 0.55 },
    { d: head.body, move, fill: holds === null ? BONE : "var(--game-ring)" },
    { d: BOUND, move, stroke: LINE, width: 2.4 },
    { d: head.light, move, stroke: "var(--game-ink-white)", width: 2.4 },
  ];
};

/** What is said of it as it takes hold (touch.ts). */
export const ROPED_HEARD = "rope:holds";
