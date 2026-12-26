// The letters of a row of buttons, as large as the row has room for: an ending's ways on are three, or six with the run's
// deal by its name in one of them, in a window of any width and with the words as large as the player has them.

import type { CSSProperties, RefObject } from "react";
import { useLayoutEffect, useRef } from "react";
import { asText } from "../theme/text.ts";

const PX = "--row-px", WRAP = "--row-wrap";

/** What a button of the row wears: the row's size for its letters, on one line while there is a size that lets it, and never narrower than its words (a button's own least width is a finger's). */
export const ROW_LETTERS = { fontSize: `var(${PX})`, whiteSpace: `var(${WRAP})`, minWidth: "min-content" } as CSSProperties;

/** The first of `sizes` (in px, the largest first) at which all of `row` stands in its width; at none of them the last, its words on two lines. */
export function fitRow(row: Pick<HTMLElement, "scrollWidth" | "clientWidth"> & { readonly style: Pick<CSSStyleDeclaration, "setProperty"> }, sizes: readonly number[]): void {
  row.style.setProperty(WRAP, "nowrap");
  for (const px of sizes) {
    row.style.setProperty(PX, asText(px));
    if (row.scrollWidth <= row.clientWidth + 1) return;
  }
  row.style.setProperty(WRAP, "normal");
}

/** For the row: its place in the page, and the look it has before it is measured. */
export function useRowFits(sizes: readonly number[]): { readonly ref: RefObject<HTMLDivElement | null>; readonly style: CSSProperties } {
  const ref = useRef<HTMLDivElement>(null);
  // At every drawing: a button with other words on it, and another size of the page or of its words, are measured anew.
  useLayoutEffect(() => {
    if (ref.current !== null) fitRow(ref.current, sizes);
  });
  return { ref, style: { [PX]: asText(sizes[0]!), [WRAP]: "nowrap" } as CSSProperties };
}
