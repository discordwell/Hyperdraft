// A card on a page the game draws itself, in the wiki's grammar (the kit's GRAMMAR.md rules 4 and 7), where the shell's
// own Card is not what the player presses: a card drawn small (a phone's name tab, a chip on the table) names itself to
// its explanation with `CardOf`; a page that reads one card whole (a phone's sheet) stands `CardPage` on it, the way to
// the card's page.

import type { CSSProperties, ReactNode } from "react";
import { useLayoutEffect, useRef, useSyncExternalStore } from "react";
import type { CardFace } from "../../game.ts";
import { asText } from "../../theme/text.ts";
import { cardPage, hasPage, pagesNow, subscribePages } from "../../wiki/pages.ts";
import { openWiki } from "../../wiki/store.ts";
import { setCardFace } from "./faces.ts";

/**
 * Inside the thing drawn for a card, it draws nothing and names the card (faces.ts), so that the thing held says the
 * card's whole words and what it becomes, and gives the way to its page, as a card drawn whole does. Regression (LN528,
 * 2026-12-22): on a phone a card held in the hand said some of its words, and neither its better card nor its page.
 */
export function CardOf(props: { readonly face: CardFace | null }): ReactNode {
  const ref = useRef<HTMLSpanElement>(null);
  const { face } = props;
  useLayoutEffect(() => {
    if (ref.current !== null) setCardFace(ref.current, face);
  });
  return face === null ? null : <span ref={ref} data-card={face.title} data-card-small="" hidden />;
}

/** A finger's room. */
const TAP = 44;

/** The way to a card's page, in `style`'s room; nothing where the build holds no page of the card. */
export function CardPage(props: { readonly face: CardFace; readonly style?: CSSProperties }): ReactNode {
  useSyncExternalStore(subscribePages, pagesNow, pagesNow);
  const page = cardPage(props.face);
  if (!hasPage(page)) return null;
  return (
    <button type="button" data-control="card-page" data-wiki-link={page} aria-label={`${props.face.title}: wiki`} onClick={() => openWiki(page)} style={{ minWidth: TAP, minHeight: TAP, padding: 0, display: "grid", placeItems: "center", fontSize: asText(14), lineHeight: 1, ...props.style }}>
      WIKI
    </button>
  );
}
