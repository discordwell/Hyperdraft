// The `changePlaces` operation: this turn's energy for this turn's spends, and the other way round. Unit: operations and text.
// Execute: your energy becomes what your spend limit is, and the limit for this turn what your energy was; `up`: the lower
// of the two becomes the higher, and the higher stays. The limit goes as far as the rules let it (turn.moveSpendLimit).
// Text: this turn, your energy and your spend limit change places. In your hand it says the two numbers.

import type { ChangePlacesOp } from "../ops.ts";
import type { EncSim, OpModule, TextCtx } from "../rules.ts";
import { changeEnergy } from "../engine/energy.ts";
import { moveSpendLimit, spendLimit } from "../engine/turn.ts";

/** What each of the two would be. */
function placesOf(op: ChangePlacesOp, es: EncSim): { readonly energy: number; readonly limit: number } {
  const [energy, limit] = [es.enc.player.energy, spendLimit(es)];
  return op.up === true ? { energy: Math.max(energy, limit), limit: Math.max(energy, limit) } : { energy: limit, limit: energy };
}

export const changePlaces: OpModule<"changePlaces"> = {
  execute(op, _ctx, es) {
    const to = placesOf(op, es);
    changeEnergy(es, to.energy - es.enc.player.energy);
    const moved = moveSpendLimit(es, to.limit);
    if (moved !== 0) es.log.emit({ e: "spendLimit", delta: moved, lasts: "turn" });
  },
  text(op, tc) {
    const [energy, limit] = saidNow(tc);
    return op.up === true
      ? `this turn, the lower of your energy${energy} and your spend limit${limit} rises to match the other`
      : `this turn, your energy${energy} and your spend limit${limit} change places`;
  },
};

/** The two numbers in brackets, on a card in your hand; nothing where it is told as a rule. */
function saidNow(tc: TextCtx): readonly [string, string] {
  if (tc.inHand !== true || tc.combat === null || tc.combat.countsUnknown === true) return ["", ""];
  const { es } = tc.combat;
  return [` (${es.enc.player.energy})`, ` (${spendLimit(es)})`];
}
