// The `gainEnergy` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: Adds energy this turn (rule 17: unused energy is lost), or the gold it is worth where cards are paid for in gold.
// Text, for example: gain 1 energy; a number below 0 takes it: lose 1 energy (Run For It)

import type { Amount } from "../ops.ts";
import type { OpModule } from "../rules.ts";
import { changeEnergy, paysGold, pointOf } from "../engine/energy.ts";
import { evalAmount } from "../engine/interpreter.ts";
import { quantity, words } from "../text/grammar.ts";
import { wordsOf } from "../text/words.ts";

/** An amount of energy in what cards are paid with. */
const priced = (n: Amount, point: number): Amount => (point === 1 ? n : typeof n === "number" ? n * point : { ...n, base: n.base * point, per: n.per * point });

export const gainEnergy: OpModule<"gainEnergy"> = {
  execute(op, ctx, es) {
    const n = evalAmount(es, op.n, ctx);
    changeEnergy(es, n * pointOf(es.game));
  },
  text(op, tc) {
    const n = priced(op.n, pointOf(tc.game));
    const noun = paysGold(tc.game) ? "gold" : (wordsOf(tc.game).energy ?? "energy");
    return typeof n === "number" && n < 0 ? `lose ${-n} ${noun}` : words("gain", quantity(tc, n, () => noun));
  },
};
