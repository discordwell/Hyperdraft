// A card with its picture (skin/stills.ts draws it): the shell's card, asking for the picture as it is first shown and
// drawn again when it is there. Most are drawn before their card is shown (cards-next.ts). One that is late stands on its
// ground until it comes (art.tsx `pictureGround`), the words laid out round it from the first; a card wears its sign only
// where the page draws no 3D.

import type { ComponentProps, CSSProperties } from "react";
import { useStill } from "../../../packages/shell/src/cinema/use-still.ts";
import { ART_STEPS, GLYPH_WINDOW, NARROW_UNDER, Card as Plain, windowHeight } from "../../../packages/shell/src/ui/card/Card.tsx";
import { keyOf } from "./skin/acts.ts";
import { drawnPicture, pictureComes, pictureOf } from "./skin/pictures.ts";
import { shots } from "./skin/site.tsx";

/** The name of a card's picture in the art table once it is drawn, for a face; null until then. */
export const cardPicture = (card: string): string | null => (drawnPicture(pictureOf(card)) === null ? null : pictureOf(card));

/**
 * The first of the window's steps (Card.tsx `ART_STEPS`) that is lower than a sign's own least on a card `w` by `h`, by
 * its name in the card's style. From it on the window is its top line alone, as on a card whose words leave it nothing.
 * Regression (the hand at 1280 by 720, 2026-12-22): sixteen cards with many words, Cage Match and Double Dare among them,
 * showed 13 px of his chin. The shell keeps the window's height, since the words are fitted against it.
 */
export function bareFrom(w: number, h: number): string {
  const pad = w < NARROW_UNDER ? 5 : 7;
  return BARE + ART_STEPS.findIndex((_, k) => windowHeight(w - 2 * pad, h, pad, k) < GLYPH_WINDOW);
}
const BARE = "--bare-";
function bareCss(): string {
  const at = ART_STEPS.flatMap((_, from) => ART_STEPS.flatMap((_, k) => (k < from ? [] : [`.card[style*="${BARE}${from}"] .card-window:has(> img[data-art^="act/"]):has(~ .card-text[data-fit-art="${k}"])`])));
  return ` ${at.join(", ")} { clip-path: inset(0 0 calc(100% - var(--stroke-hair)) 0); } ${at.map((x) => `${x} > *`).join(", ")} { visibility: hidden; }`;
}

// The window's one row is as tall as the window, so a low one (a card with many words) shows the picture's middle,
// where his face is, and not its top. Regression (seen on the pages, 2026-12-22): it showed the top of his head.
// A sign gives way to the Loud chip over it (fight.tsx `LoudOver`).
const CSS = '.card-window:has(> img[data-art^="act/"]) { grid-template-rows: 100%; } .card-window > img[data-art^="act/"] { object-position: 50% 38%; } [data-loud-off] .card-window > svg { translate: var(--beside-loud); }' + bareCss();
if (typeof document !== "undefined") document.head.appendChild(Object.assign(document.createElement("style"), { id: "beast-pictured", textContent: CSS }));

/**
 * A card's picture by its name in the art table, asked for as it is first shown; null for no card, and where none comes.
 * Regression (a first-time player, 2026-12-22, shots 0060 and 0064): it was null until the picture was there, so the
 * card was laid out for its sign and its words moved as the picture came.
 */
export function useCardPicture(card: string | null): string | null {
  useStill(shots, card === null ? null : keyOf(card));
  return card !== null && pictureComes(card) ? pictureOf(card) : null;
}

export function Card(props: ComponentProps<typeof Plain>) {
  const { face, w, h } = props;
  const art = useCardPicture(props.faceDown === true ? null : (face.id ?? null));
  return <Plain {...props} face={{ ...face, art }} style={{ ...props.style, [bareFrom(w, h)]: 1 } as CSSProperties} />;
}
