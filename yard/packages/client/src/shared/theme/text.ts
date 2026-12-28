// How large he has the words (Settings' TEXT): the shell's three sizes and its way of saying them (packages/shell/src/theme/
// text.ts), so a player's words are as large here as in every game of ours. A sheet or a style says `asText(px)` and is
// done; what is laid out by a number asks here. A sign and its number keep their size.
// The owner, 2026-12-24: three sizes of text in Settings, and at the largest nothing lies over a number.
//
// The store says it from his settings, and the page's first script before anything is drawn.

import { useSyncExternalStore } from "react";
import type { TextSize } from "../../../../shell/src/theme/text.ts";
import { TEXT_ATTR, TEXT_MORE, showText, textFactor, textPx } from "../../../../shell/src/theme/text.ts";

export type { TextSize } from "../../../../shell/src/theme/text.ts";
export { asText, textPx } from "../../../../shell/src/theme/text.ts";

/** The same without its px, for a sheet that has a unit of its own: `calc(${asTextOf(17)} * var(--u))`. */
export const asTextOf = (n: number): string => `(${n} + ${Math.min(n, 16)} * var(--text-more, 0))`;

/** The sizes words are tried at where they must fit: what he has them at, `most`, then a pixel smaller each time, down to `px`, the normal one. */
export const sizesDown = (px: number, most: number): number[] => [...Array.from({ length: Math.max(0, Math.ceil(most - px - 0.01)) }, (_, i) => most - i), px];

/** What the root's word means to every size said by `asText`. */
export const TEXT_CSS = Object.entries(TEXT_MORE)
  .filter(([, more]) => more > 0)
  .map(([k, more]) => `:root[${TEXT_ATTR}="${k}"] { --text-more: ${more}; }`)
  .join("\n");

let now: TextSize = "normal";
const ears = new Set<() => void>();

/** What was kept as a size; anything else is the normal one. */
export const textSizeOf = (kept: unknown): TextSize => (typeof kept === "string" && Object.hasOwn(TEXT_MORE, kept) ? (kept as TextSize) : "normal");

export function setText(to: TextSize): void {
  const page = (globalThis as { document?: Partial<Document> }).document?.documentElement; // none outside a browser, and a stand-in for a page may have no root
  if (page) showText(to, page);
  if (to === now) return;
  now = to;
  for (const fn of ears) fn();
}

const heard = (fn: () => void): (() => void) => {
  ears.add(fn);
  return () => void ears.delete(fn);
};

/** The one factor: 1, 1.15 or 1.3. */
export const useTextFactor = (): number => textFactor(useSyncExternalStore(heard, () => now, () => now));

/** A size in design px as he has it, for a part that is measured or drawn by the number. */
export function useTextPx(): (px: number) => number {
  const text = useSyncExternalStore(heard, () => now, () => now);
  return (px) => textPx(px, text);
}
