// A card is as wide wherever it stands as in the hand, as asked (2026-12-24: "the Sledgehammer takes three blocks and looked
// as narrow as the others at the stall"). In a row it has the width of its blocks as far as the row has room for them; where
// it stands narrower than that, its face shows them in small at its foot (skin.tsx `Blocks`).

import type { Size } from "../../../packages/shell/src/game.ts";

/** `n` blocks side by side, each `one` wide, `gap` between two. */
export const across = (one: number, n: number, gap: number): number => n * one + (n - 1) * gap;

/** How wide a card of one block is in a row, and no less than; and the gap between two cards, which is that between two blocks of one. */
export type RowOf = { readonly one: number; readonly least: number; readonly gap: number };

/**
 * How wide each card of a row stands in `room`, by the blocks it takes. All give way alike until a card of one block is as
 * narrow as it may be; from there the wide ones have what is left, and are never drawn narrower than the others.
 */
export function widths(takes: readonly number[], room: number, { one, least, gap }: RowOf): readonly number[] {
  const blocks = takes.reduce((a, n) => a + n, 0), ones = takes.filter((n) => n === 1).length;
  if (ones === takes.length) return takes.map(() => one);
  const block = Math.min(one, Math.floor((room - gap * (blocks - 1)) / blocks));
  if (block >= least) return takes.map((n) => across(block, n, gap));
  const left = room - gap * (takes.length - 1) - ones * least;
  return takes.map((n) => (n === 1 ? least : Math.max(least, Math.floor((left * n) / (blocks - ones)))));
}

/** Where each stands from the row's left, `gap` between two. */
export const placesOf = (wide: readonly number[], gap: number): readonly number[] => wide.map((_, i) => wide.slice(0, i).reduce((a, w) => a + w + gap, 0));

/** What a card drawn `size` large is laid out at, so that its letters are as large as on a card of one block beside it, which is laid out at `one`. */
export function laidAs(size: Size, one: Size): Size {
  const w = Math.round((size.w * one.h) / size.h);
  return Math.abs(w - one.w) <= 1 ? one : { w, h: one.h };
}

/** A card of `n` blocks standing large, where one block is `one` large: as wide as its blocks, or as much smaller as `most` across asks. */
export function largeOf(one: Size, n: number, most: number): Size {
  const w = Math.min(n * one.w, Math.max(one.w, most));
  return { w: Math.round(w), h: Math.round((w * one.h) / (n * one.w)) };
}

/** Cards standing large side by side, all as high: each as wide as its blocks, one block `one` large, or all as much smaller as `most` across for them together asks. */
export function asHigh(one: Size, takes: readonly number[], most: number): readonly Size[] {
  const k = Math.min(1, most / (one.w * takes.reduce((a, n) => a + n, 0)));
  return takes.map((n) => ({ w: Math.round(n * one.w * k), h: Math.round(one.h * k) }));
}
