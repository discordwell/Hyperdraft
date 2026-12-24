// How large the words this client sets itself stand: as the player has them (Settings, TEXT;
// packages/shell/src/theme/text.ts). A size in a style or a sheet is said by the shell's `asText`. A place that is laid
// out by its words takes a `TextPx`, which a page has from the shell's `useTextPx()`; at Normal it changes nothing.

import { asText } from "../../../packages/shell/src/theme/text.ts";
import type { Face } from "./phone/rect.tsx";
import { textW } from "./phone/rect.tsx";

/** A size in px as the player has it. */
export type TextPx = (px: number) => number;

/** The words as they are drawn, with no player to have them larger. */
export const DRAWN_PX: TextPx = (px) => px;

/** The sizes words are tried at where the room for them is fixed, the largest first: as the player has them, half a px less at a time down to as they are drawn, and then those the place falls back to. */
export function triedFrom(sizes: readonly number[], tx: TextPx): readonly number[] {
  const drawn = sizes[0]!, out: number[] = [];
  for (let px = tx(drawn); px > drawn; px -= 0.5) out.push(px);
  return [...out, ...sizes];
}

/** The size of one line of `chars` letters drawn at `px` that has `w` to stand in: as the player has it as far as that is wide enough, and never less than drawn. */
export const fitPx = (chars: number, px: number, w: number, tx: TextPx, face: Face = "body"): number => Math.max(px, Math.min(tx(px), (px * w) / textW(chars, px, face)));

/** The same for a style, where the page is drawn before anybody's settings are known: `most` is the largest the room lets it be. */
export const asTextTo = (px: number, most: number): string => `min(${asText(px)}, ${Math.max(px, most)}px)`;

/** `px` of a place that grows as a word of `by` px in it does: for a sheet, and as a number for what is laid out. */
export const grown = (px: number, by: number): string => `calc(${px}px + ${Math.min(by, 16)}px * var(--text-more, 0))`;
export const grownPx = (px: number, by: number, tx: TextPx): number => px + tx(by) - by;
