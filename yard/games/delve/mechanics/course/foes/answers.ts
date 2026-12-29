// The King strikes back (2026-12-28): whichever way he comes, at each notch of his health bar that a card of hers brings him to he
// strikes at once, in the middle of her Work, past her walls. The Guard she has by then meets it. So where the card that does the
// most stands in her row is a choice: what guards her goes to its left. What is no card's hit (his Cracks, a man who falls on him)
// brings him past a notch with no answer.
//
// Why: his danger was all in the clock. Counted on the live rules (players/king.ts), whoever had him down by the third turn paid
// nothing, and hardly anybody lived past the fifth.

import type { EnemyUid } from "../../../../../packages/core/src/index.ts";
import { enemyByUid } from "../../../../../packages/core/src/index.ts";
import type { FoeHit } from "../../types.ts";
import type { FoeCtx } from "./foe.ts";
import { inHerWork } from "./foe.ts";

/** Her Work starts: what strikes him before it, as her turn starts, is none of it. */
export const hearsWork = (x: FoeCtx): void => void (x.me.own = { ...x.me.own, work: x.es.enc.turn });

/** He strikes back for `n` at the card whose hit brought him to a notch, unless he has lost his move. Whether the fight goes on with him in it: a block she burnt takes his blow, and him with it. */
export function answers(x: FoeCtx, { card }: Pick<FoeHit, "card">, n: number): boolean {
  if (inHerWork(x) && x.me.own?.["work"] === x.es.enc.turn) x.strike("answers", { card }, n);
  return x.es.enc.outcome === null && enemyByUid(x.es, x.foe as EnemyUid) !== null;
}

/** What of it is the same whichever way he comes, on his page. */
export const ANSWERS_SAID = "When a card of yours brings him to one, he strikes back at once, in the middle of your Work. Your walls don't meet that blow, but the Guard you have by then does, so lay what guards you left of that card. He doesn't strike back where his Cracks or a man falling on him bring him there, nor in a turn when he has lost his move.";
