// Words by the hand that plays (the YARD kit, beast stage 2, 2026-12-19): a line that names a mouse's gesture says a
// finger's where the player plays by touch, and stays as it was for a mouse or the keys. A finger taps where a mouse
// clicks, and holds where a mouse right-clicks; a drag is a drag by either.

import type { InputKind } from "../../../../packages/shell/src/app/input.ts";
import { useInputKind } from "../../../../packages/shell/src/app/input.ts";
import type { TipWords } from "../../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";

/** A card made better, on the desk a right-click or a hold away; a finger's hold. */
export const RAISE_LINE_TOUCH = "Hold it to see it made better.";

/**
 * Each mouse's saying, with a finger's, in the order they are read: the right-click's whole sentence first, then a click
 * as a word of its own anywhere (never inside another word: the Platypus Accountant trophy keeps its name).
 */
export const TOUCH_SAYS: readonly (readonly [mouse: RegExp, touch: string])[] = [
  [/Right-click it, or hold it, to see it made better\./g, RAISE_LINE_TOUCH],
  [/\bClick\b/g, "Tap"],
  [/\bclick\b/g, "tap"],
];

/** `line` as the hand that plays reads it: each mouse saying a finger's, for touch; as it is otherwise. */
export function sayFor(kind: InputKind, line: string): string {
  if (kind !== "touch") return line;
  let out = line;
  for (const [mouse, touch] of TOUCH_SAYS) out = out.replace(mouse, touch);
  return out;
}

/** A tooltip's words as the hand that plays reads them. */
export const saidFor = (kind: InputKind, w: TipWords): TipWords => (kind !== "touch" ? w : { ...w, line: sayFor(kind, w.line) });

/** `useTip` with its words read for the hand that plays. */
export function useSaid(words: TipWords, opts?: Parameters<typeof useTip>[1]): ReturnType<typeof useTip> {
  const kind = useInputKind();
  return useTip(saidFor(kind, words), opts);
}
