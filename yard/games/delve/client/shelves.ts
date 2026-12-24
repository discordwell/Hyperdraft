// The list of her cards the forge can raise stands on timber shelves, with the forge's sign on a plank over it (as asked, 2026-12-24: "The lists: only the
// ground under them may change (shelves for the slab), no card's size, place, order or press"). A shelf lies in the gap under each row.

import type { CSSProperties } from "react";
import { plank, shelf } from "./skin/door.ts";

/** How far a shelf stands out past the cards at each end, in px, and how high it is: the gap between two rows. */
const OUT = { desk: 10, phone: 3 } as const;
export const SHELF = 8;

/** The list whose rows stand on shelves, `cols` cards in each: the room its shelves take past the cards, which moves none of them. */
export const shelved = (cols: number, narrow: boolean): { readonly attrs: Readonly<Record<string, string>>; readonly style: CSSProperties } => {
  const out = OUT[narrow ? "phone" : "desk"];
  return { attrs: { "data-on-shelves": String(cols) }, style: { padding: `2px ${2 + out}px ${2 + SHELF}px`, margin: `0 -${out}px`, "--shelf-out": `${out}px` } as CSSProperties };
};
/** Where a slab lay under a list: its room stays, so nothing that stood on it moves. */
export const NO_SLAB: CSSProperties = { border: "var(--stroke) solid transparent" };

/** The plank a list's sign is on, 38 px high in the room of a row of 30, or any name `high`. */
export const onPlank = (cell: number, high = 38): CSSProperties => {
  const n = Math.round(high / cell), { of, end } = plank(String(n));
  return { height: n * cell, margin: `${(30 - n * cell) / 2}px 0`, padding: "0 16px 0 12px", boxSizing: "border-box", color: "var(--paper)", background: `${end} right 0 / auto 100% no-repeat, ${of} 0 0 / auto 100% no-repeat` };
};

/** For the document's head (blocks.ts `blockCss`). */
export const shelvesCss = (): string => `
[data-on-shelves] > * { position: relative; }
[data-on-shelves] > *::after { content: ""; position: absolute; z-index: -1; left: -4px; right: -4px; top: 100%; height: ${SHELF}px; pointer-events: none; background: ${shelf("")} 0 0 / auto 100% repeat-x; }
[data-on-shelves] { isolation: isolate; }
${[1, 2, 3, 4, 5, 6].map((n) => `[data-on-shelves="${n}"] > :nth-child(${n}n + 1)::after { left: calc(-1 * var(--shelf-out)); }
[data-on-shelves="${n}"] > :is(:nth-child(${n}n), :last-child)::after { right: calc(-1 * var(--shelf-out)); }`).join("\n")}`;
