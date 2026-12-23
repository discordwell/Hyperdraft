// Words by the hand that plays (the YARD kit, delve stage 2, 2026-12-19): a sentence that names a mouse's gesture says
// a finger's where the player plays by touch, and stays as it was for a mouse or the keys. Each pair is the desk's
// sentence and the finger's; the sentences are whole, so no word inside another sentence is touched.

import type { InputKind } from "../../../../packages/shell/src/app/input.ts";
import { useInputKind } from "../../../../packages/shell/src/app/input.ts";
import type { TipWords } from "../../../../packages/shell/src/ui/Tip.tsx";
import { useTip } from "../../../../packages/shell/src/ui/Tip.tsx";
import { withoutPeek } from "../table.tsx";

/** A held card's raised face: the desk's right-click is a finger's hold. */
export const PEEK_LINE_TOUCH = "Hold it to see it raised.";
/** The first fight's hint to lay (kit coordinator's choice c, 2026-12-19: "Tap a card, then a block."). */
export const LAY_HINT_TOUCH = "Tap a card, then a block.";
/** An empty block's words. */
export const BLOCK_LINE_TOUCH = "Tap a card, then this block, to lay it.";

/** The desk's sentences that name a mouse's gesture, each with a finger's. */
export const TOUCH_SAYS: readonly (readonly [mouse: string, touch: string])[] = [
  ["Right-click it to see it raised.", PEEK_LINE_TOUCH],
  ["Drag cards onto blocks.", LAY_HINT_TOUCH],
  ["Drag a card here to lay it.", BLOCK_LINE_TOUCH],
];

/** `line` as the hand that plays reads it: each mouse sentence in it a finger's, for touch; as it is otherwise. */
export function sayFor(kind: InputKind, line: string): string {
  if (kind !== "touch") return line;
  let out = line;
  for (const [mouse, touch] of TOUCH_SAYS) out = out.split(mouse).join(touch);
  return out;
}

/** A tooltip's words as the hand that plays reads them. */
export const saidFor = (kind: InputKind, w: TipWords): TipWords => (kind !== "touch" ? w : { ...w, line: sayFor(kind, w.line) });

/**
 * A card's words once they are held, with its raised faces under them: without the sentence that says how to see them
 * (a fresh player, 2026-12-22: the right-click's own view still said "Right-click it to see it raised.").
 */
export function heldFor(kind: InputKind, w: TipWords): TipWords {
  const bare = withoutPeek(w.line);
  return bare === w.line ? saidFor(kind, w) : { ...saidFor(kind, w), held: sayFor(kind, bare) };
}

/** `useTip` with its words read for the hand that plays. */
export function useSaid(words: TipWords, opts?: Parameters<typeof useTip>[1]): ReturnType<typeof useTip> {
  const kind = useInputKind();
  return useTip(heldFor(kind, words), opts);
}
