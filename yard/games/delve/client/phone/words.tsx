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
/**
 * A hand card's raised face on a phone: a tap picks it up and its sheet shows it raised; a hold there opens its words
 * only. Regression (delve-merge verify-r1): a hand tab's words said "Hold it to see it raised.", and a hold on it
 * opened those words alone, in both browsers.
 */
export const HAND_PEEK_TOUCH = "Tap it to see it raised.";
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

/** The sentences of a hand card's words on a phone: its raised face is a tap away there, as `HAND_PEEK_TOUCH` says. */
export const HAND_SAYS: readonly (readonly [mouse: string, touch: string])[] = TOUCH_SAYS.map(([mouse, touch]) => [mouse, touch === PEEK_LINE_TOUCH ? HAND_PEEK_TOUCH : touch] as const);

/** `line` as the hand that plays reads it: each mouse sentence in it a finger's (`says`), for touch; as it is otherwise. */
export function sayFor(kind: InputKind, line: string, says: typeof TOUCH_SAYS = TOUCH_SAYS): string {
  if (kind !== "touch") return line;
  let out = line;
  for (const [mouse, touch] of says) out = out.split(mouse).join(touch);
  return out;
}

/** A tooltip's words as the hand that plays reads them. */
export const saidFor = (kind: InputKind, w: TipWords, says: typeof TOUCH_SAYS = TOUCH_SAYS): TipWords => (kind !== "touch" ? w : { ...w, line: sayFor(kind, w.line, says) });

/**
 * A card's words once they are held, with its raised faces under them: without the sentence that says how to see them
 * (the owner's fresh player, 2026-12-22: the right-click's own view still said "Right-click it to see it raised.").
 * A hand card's on a phone keep theirs: a hold there opens the words, and a tap the faces.
 */
export function heldFor(kind: InputKind, w: TipWords, says: typeof TOUCH_SAYS = TOUCH_SAYS): TipWords {
  const bare = withoutPeek(w.line);
  if (bare === w.line || (kind === "touch" && says === HAND_SAYS)) return saidFor(kind, w, says);
  return { ...saidFor(kind, w, says), held: sayFor(kind, bare, says) };
}

/** `useTip` with its words read for the hand that plays. */
export function useSaid(words: TipWords, opts?: Parameters<typeof useTip>[1], says: typeof TOUCH_SAYS = TOUCH_SAYS): ReturnType<typeof useTip> {
  const kind = useInputKind();
  return useTip(heldFor(kind, words, says), opts);
}
