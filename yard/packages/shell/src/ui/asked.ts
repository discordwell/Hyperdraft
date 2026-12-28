// Where a finger's tap on something on offer asks for one of its words, and is no press on the thing. As asked, 2026-12-28 (the
// owner's side, ADDENDUM-822): "on a phone a tap on an underlined word of a card on offer EXPLAINS the word; a tap anywhere else
// on the card is a tap on the card, as today. [...] The word needs a finger's room: 40 by 40 at least around it where words stand
// close, the nearer word wins, and nothing is taken by the tap that closes the explanation." Players of seven games had tapped a
// word to read it, and the thing was theirs. The tap is ui/Tip.tsx's (`Tips`); a hold and a right click stay the thing's.

import { ATTR } from "../page.ts";

/** The places things lie in for the player to take or to buy (page.ts `data-card-zone`). */
export const OFFER_ZONES: readonly string[] = ["reward", "offer", "shop"];

/** The cards that lie there: those that say so themselves, and those in a place of the page's that does (`data-zone`), as the ones a page draws itself are (ui/card/page.tsx `CardOf`). */
export const OFFERED_CARDS: string = OFFER_ZONES.flatMap((zone) => [`[${ATTR.cardZone}="${zone}"]`, `[data-zone="${zone}"] [data-card]`]).join(", ");

/** One of them seen large, where a page brings it up to be read: its zone is the place's with more behind it ("shop-closer"). */
const LARGE = OFFER_ZONES.map((zone) => `[${ATTR.cardZone}^="${zone}-"]`).join(", ");

/** One of them, or a thing on offer (`data-offer`: ui/Offer.tsx, and what a page draws itself). */
const OFFERED = `${OFFERED_CARDS}, ${LARGE}, [data-offer]`;

/**
 * A part of the page that takes every tap in it for itself (ui/Tip.tsx `TAKES_CLICKS`): what was picked up waits for a place in it.
 * A control that is pressed whole (`TAP_WHOLE`) gives way to a word as any other does: that mark is for lists of one's own cards.
 * Regression (the kit's look at every game, 2026-12-28): one game's rewards have it, and a tap on an underlined word chose the card.
 */
const WHOLE = "[data-takes-clicks]";

/** What is on offer under `at`: the card or the thing, or the control that holds it; null where nothing is. */
export function offeredAt(at: Element | null | undefined): Element | null {
  if (at == null || at.closest(WHOLE) !== null) return null;
  const on = at.closest(OFFERED), control = on === null ? at.closest("button, [role=button], [data-action-key]") : null;
  return on ?? (control?.querySelector(OFFERED) == null ? null : control);
}

/** A word's room for a finger, in the window's px. */
const ROOM = 40;

/** A colour nothing is seen of, as a browser computes one. */
const UNSEEN = /^transparent$|^rgba\(.*,\s*0\)$|\/\s*0\)$/;

/**
 * Whether a word is seen underlined. The line is what says that it can be pressed: a game that marks its words by their weight
 * alone has them read by a hold, and there a tap on one is the card's.
 */
function isUnderlined(word: Element): boolean {
  const s = getComputedStyle(word);
  return s.textDecorationLine.includes("underline") || (s.borderBottomStyle !== "none" && Number.parseFloat(s.borderBottomWidth) > 0 && !UNSEEN.test(s.borderBottomColor));
}

/** The underlined word of something on offer that a finger at `x`, `y` over `at` asks for: of those in whose room it is the nearest. */
export function wordAsked(at: Element | null | undefined, x: number, y: number, underlined: (word: Element) => boolean = isUnderlined): HTMLElement | null {
  let best: { readonly word: HTMLElement; readonly off: number } | null = null;
  for (const word of offeredAt(at)?.querySelectorAll<HTMLElement>("[data-term]") ?? [])
    // A word broken over two lines has a box on each.
    for (const r of word.getClientRects()) {
      const [dx, dy] = [Math.abs(x - (r.left + r.right) / 2), Math.abs(y - (r.top + r.bottom) / 2)], [w, h] = [r.right - r.left, r.bottom - r.top];
      if (w <= 0 || dx > Math.max(ROOM, w) / 2 || dy > Math.max(ROOM, h) / 2) continue;
      const off = Math.hypot(Math.max(0, dx - w / 2), Math.max(0, dy - h / 2));
      if ((best === null || off < best.off) && underlined(word)) best = { word, off };
    }
  return best?.word ?? null;
}
