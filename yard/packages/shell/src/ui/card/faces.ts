// Which card a face element draws (Card.tsx registers each as it is drawn): an explanation opened on a card, or on an
// anchor that holds one card (a hand card's button, an offered card's), reads the card's face from its element here, for
// its words and its upgrades (ui/Tip.tsx `CardSection`; the kit's GRAMMAR.md rule 7).

import type { ReactNode } from "react";
import type { CardFace } from "../../game.ts";

const faces = new WeakMap<Element, CardFace>();

/** What a card says, as one text: its whole words where its face draws a part of them apart (`CardFace.said`), else the first thing (`CardFace.first`) and what goes on from it or stands under it. */
export const wordsOf = ({ first = "", text, said }: Pick<CardFace, "first" | "text" | "said">): string => (said ?? (first === "" || text === "" ? first + text : `${first}${/^[a-z]/.test(text) ? " " : ". "}${text}`)).trim();

/** Registers the face an element draws; null forgets it. */
export function setCardFace(el: Element, face: CardFace | null): void {
  if (face === null) faces.delete(el);
  else faces.set(el, face);
}

/** A card at this size, all of it. */
export type Whole = (w: number, h: number) => ReactNode;
const wholes = new WeakMap<Element, Whole>();
/** Registers how the card is drawn whole that this element shows a strip of (NarrowFace.tsx), or a copy of it (stage/fx/fx.ts). */
export const setWhole = (el: Element, whole: Whole): void => void wholes.set(el, whole);
export const wholeOf = (el: Element): Whole | null => wholes.get(el) ?? null;

/**
 * The card an explanation's anchor is: the anchor itself, or the one card it holds (a button round a card). Null for
 * none, or for an anchor round several (a hand's row), which is no one card.
 */
export function cardFaceOf(anchor: Element | null | undefined): { readonly face: CardFace; readonly el: Element } | null {
  if (anchor == null || typeof anchor.querySelectorAll !== "function") return null;
  const own = faces.get(anchor);
  if (own !== undefined) return { face: own, el: anchor };
  const inside = [...anchor.querySelectorAll("[data-card]")].filter((el) => faces.has(el));
  if (inside.length !== 1) return null;
  return { face: faces.get(inside[0]!)!, el: inside[0]! };
}
