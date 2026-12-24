// A card's rarity on its face (the owner, 2026-12-06, BRIEF 5.14: "Also card rarity should have a visual indication.
// Some sort of visual indication"). Chosen by looking at three treatments drawn as real cards: the printed corner won.
// A starter, a common and a card given (special) keep the plain frame; an uncommon's frame is in its rarity's ink with a
// small corner on its top right and a diamond in it; a rare's a large corner and a star. So the three differ by shape
// as well as colour, the frame carries it where a hand's overlap hides the corner, and the marks sit clear of the cost.
// A game may draw its own mark in the frame's rarity slot (game.ts `CardSlots.rarity`); this is the shell's.

import type { Rarity } from "../../game.ts";
import { useCardPart } from "../Words.tsx";

/** The rarities a face marks. */
export type Marked = "uncommon" | "rare";

export function marked(r: Rarity): Marked | null {
  return r === "uncommon" || r === "rare" ? r : null;
}

/** The frame's ink for a rarity, or null to keep the card's own frame. */
export function rarityFrame(r: Rarity): string | null {
  return marked(r) === null ? null : `var(--rarity-${r})`;
}

/** A diamond and a five-pointed star, each in a 10 by 10 box. */
const GLYPH: { readonly [M in Marked]: string } = {
  uncommon: "M5 0.7L9.3 5L5 9.3L0.7 5Z",
  rare: "M5 0.2L6.08 3.52L9.57 3.52L6.74 5.57L7.82 8.88L5 6.83L2.18 8.88L3.26 5.57L0.43 3.52L3.92 3.52Z",
};

/** The corner's leg as a share of the card's width, and its least, in px: an uncommon's small, a rare's large. */
const LEG: { readonly [M in Marked]: { readonly share: number; readonly min: number } } = {
  uncommon: { share: 0.17, min: 22 },
  rare: { share: 0.23, min: 28 },
};

function leg(m: Marked, w: number): number {
  return Math.round(Math.max(LEG[m].min, w * LEG[m].share));
}

/** How much of the title bar's right end the corner covers, so the title stops short of it. */
export function rarityCornerRoom(r: Rarity, w: number): number {
  const m = marked(r);
  return m === null ? 0 : Math.round(leg(m, w) * 0.55);
}

/**
 * What a mark's tooltip says: what the rarity means to the player, how often such a card is offered (core
 * run/rewards.ts: a card offered is rolled rare, then uncommon, else common). Regression (ask T7-shell-words, the second
 * game's slice, 2026-12-09): the tooltips described the mark ("A small corner and a diamond. Rarer than a common.")
 * where the game never shows "common".
 */
export const RARITY_WORDS: { readonly [M in Marked]: { readonly title: string; readonly line: string } } = {
  uncommon: { title: "Uncommon", line: "Offered less often than most cards." },
  rare: { title: "Rare", line: "Offered least often of all cards." },
};

/**
 * The printed corner on a face's top right: a right triangle in the rarity's ink, its long side ruled in the frame's
 * ink, its glyph knocked out in the card's ink, cut by the frame's round corner (`radius`). `words` false draws the mark
 * alone, with no words and no press of its own: a press on it is the face's (the phone form, where the corner is 22 px
 * on a face a finger presses whole). Regression (shell-mend, 2026-12-20; beast-phone's second player and the bench's
 * `screen.phone-press-size`): on a phone the corner opened its words on a tap with 11 to 14 px of it to press, inside
 * the card's own press, over a wrapped name on a narrow shop face, and under the hand's band where no finger reached it.
 *
 * The pointer has the whole square, and only the drawing is cut to the triangle: a card that rises as the mouse comes on
 * it takes the diamond up from under the mouse, by 18 px in Last Train's shop, and the mouse is still on the square then.
 */
export function RarityCorner(props: { readonly rarity: Rarity; readonly w: number; readonly radius: number; readonly words?: boolean }) {
  const m = marked(props.rarity);
  const tip = useCardPart(m === null ? { title: "", line: "" } : RARITY_WORDS[m]);
  if (m === null) return null;
  const L = leg(m, props.w);
  const g = L * 0.42;
  return (
    <span {...(props.words === false ? {} : tip)} data-rarity-mark={m} role="img" aria-label={RARITY_WORDS[m].title} style={{ position: "absolute", right: 0, top: 0, width: L, height: L, overflow: "hidden", borderTopRightRadius: props.radius, zIndex: 1, ...(props.words === false ? { pointerEvents: "none" } : {}) }}>
      <svg width={L} height={L} viewBox={`0 0 ${L} ${L}`} style={{ display: "block", clipPath: "polygon(0 0, 100% 0, 100% 100%)" }} aria-hidden="true">
        <path d={`M0 0H${L}V${L}Z`} style={{ fill: `var(--rarity-${m})` }} />
        <path d={`M0 0L${L} ${L}`} style={{ stroke: "var(--card-frame)", strokeWidth: 1.5 }} />
        <path d={GLYPH[m]} transform={`translate(${L - g - L * 0.12} ${L * 0.12}) scale(${g / 10})`} style={{ fill: "var(--card)" }} />
      </svg>
    </span>
  );
}
