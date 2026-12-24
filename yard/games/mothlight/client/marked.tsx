// The card a foe takes as the turn ends has that foe's sign on it for as long as it can still be played: "the costliest
// card left in your hand" named none where all of them cost 1 (a stranger, 2026-12-24). It is the turn's end played out
// (turn-end.ts), so the sign goes to the next card as the hand changes, and with a card held, to where it would then be.

import { Glyph } from "../../../packages/shell/src/ui/Glyph.tsx";
import type { Took } from "./turn-end.ts";

/** Who takes this card of the hand as the turn ends, by what the turn's end is said to be (fight.tsx `endingOf`). */
export const takenBy = ({ takes }: { readonly takes: readonly Took[] }, uid: number): Took["by"] | null => takes.find((t) => t.card === uid)?.by ?? null;

/** The sign, on the upper edge of what is `seen` of the card's width. */
export function Marked({ by, size, seen }: { readonly by: Took["by"] | null; readonly size: number; readonly seen: number }) {
  if (by === null) return null;
  return <span className="marked-card" data-taken-by={by} role="img" aria-label="Taken as your turn ends" style={{ left: seen / 2 }}><Glyph name={by} size={size} /></span>;
}
