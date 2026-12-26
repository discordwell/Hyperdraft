// The `gainEnergy` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: Adds energy this turn (rule 17: unused energy is lost), or the gold it is worth where cards are paid for in gold.
// Text, for example: gain 1 energy; a number below 0 takes it: lose 1 energy (Run For It)

import type { OpModule } from "../rules.ts";
import { changeEnergy, energySaid, paysGold, pointOf } from "../engine/energy.ts";
import { evalAmount } from "../engine/interpreter.ts";
import { quantity, words } from "../text/grammar.ts";
import { moneyWord, wordsOf } from "../text/words.ts";

export const gainEnergy: OpModule<"gainEnergy"> = {
  execute(op, ctx, es) {
    const n = evalAmount(es, op.n, ctx);
    changeEnergy(es, n * pointOf(es.game));
  },
  text({ n }, tc) {
    if (typeof n === "number") return `${n < 0 ? "lose" : "gain"} ${energySaid(tc.game, Math.abs(n))}`;
    if (!paysGold(tc.game)) return words("gain", quantity(tc, n, () => wordsOf(tc.game).energy ?? "energy"));
    const w = wordsOf(tc.game), point = pointOf(tc.game), dollars = w.sums === "dollars";
    const said = quantity(tc, { ...n, base: n.base * point, per: n.per * point }, () => (dollars ? "" : moneyWord(w)));
    return words("gain", dollars ? said.replace(/^(?=\d)|(?<=plus )(?=\d)/g, "$$") : said);
  },
};
