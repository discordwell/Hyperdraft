// The `changePlaces` operation: this turn's energy for this turn's spends, and the other way round. Unit: operations and text.
// Execute: your energy becomes what your spend limit is, and the limit for this turn what your energy was; `up`: the lower
// of the two becomes the higher, and the higher stays. The limit goes as far as the rules let it (turn.moveSpendLimit).
// Text: this turn, your energy and your spend limit change places. In your hand it says the two numbers, and what each comes
// to where the limit goes no further.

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
    const now = numbersNow(tc);
    const [energy, limit] = now === null ? ["", ""] : [` (${now.energy})`, ` (${now.limit})`];
    if (now !== null) {
      const to = placesOf(op, tc.combat!.es);
      const comes = now.limit + limitMoves(tc.combat!.es, to.limit);
      const goes = (from: number, n: number) => `${n === from ? "stays" : "becomes"} ${n}`;
      // Regression (2026-12-24): where the case holds the limit at 1 it said they change places, and only the energy went.
      if (comes !== to.limit) return `this turn, your energy${energy} ${goes(now.energy, to.energy)} and your spend limit${limit} ${goes(now.limit, comes)}`;
    }
    return op.up === true
      ? `this turn, the lower of your energy${energy} and your spend limit${limit} rises to match the other`
      : `this turn, your energy${energy} and your spend limit${limit} change places`;
  },
};

/** The two numbers, on a card in your hand; null where it is told as a rule. */
function numbersNow(tc: TextCtx): { readonly energy: number; readonly limit: number } | null {
  if (tc.inHand !== true || tc.combat === null || tc.combat.countsUnknown === true) return null;
  const { es } = tc.combat;
  return { energy: es.enc.player.energy, limit: spendLimit(es) };
}

/** How far the limit would move towards `to`, moving nothing. */
function limitMoves(es: EncSim, to: number): number {
  const was = es.enc.turnState.spendDelta;
  const moved = moveSpendLimit(es, to);
  es.enc.turnState.spendDelta = was;
  return moved;
}
