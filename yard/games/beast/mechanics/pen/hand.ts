// The hand (synthesis 2.2; promise 22): half his deck by count, the bigger half on the fight's odd turns and the
// smaller on its even ones, never fewer than `handLeast`. Owned by the T4 unit "press".

import { idiv, idivCeil } from "../../../../packages/core/src/index.ts";
import type { PenTuning } from "../types.ts";

/**
 * The cards a turn draws. `deck` is his deck as the turn starts: the cards in the draw pile and the discard pile (his
 * hand is empty then, and a used-up card is in neither). `turn` is the fight's turn, from 1. `chassis` is the chassis's
 * own draw (rule 13 and its statics); under `t.hand` "five" it is returned as it is. A card that draws adds to this
 * turn's hand and is not counted here: the next hand is half the deck again.
 */
export function handSize(deck: number, turn: number, chassis: number, t: PenTuning): number {
  if (t.hand === "five") return chassis;
  const half = turn % 2 === 1 ? idivCeil(deck, 2) : idiv(deck, 2);
  return Math.max(t.handLeast, half);
}
