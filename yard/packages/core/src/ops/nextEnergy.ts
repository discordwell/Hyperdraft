// The `nextEnergy` operation (Harrow's Croupier on a black turn). Unit: operations and text (U2).
// Execute: what `n` is now comes as energy at the start of your next turn (rule 13's stored effects).
// Text, for example: you have 2 more energy next turn

import type { OpModule } from "../rules.ts";
import { evalAmount } from "../engine/interpreter.ts";
import { emitMech } from "../mechanic.ts";
import { quantity } from "../text/grammar.ts";

export const nextEnergy: OpModule<"nextEnergy"> = {
  execute(op, ctx, es) {
    const n = evalAmount(es, op.n, ctx);
    if (n <= 0) return;
    es.enc.delayed.push({ effect: [{ op: "gainEnergy", n }], source: ctx.source, turn: es.enc.turn + 1 });
    emitMech(es, "case", "energy", n, () => `${n} more energy next turn.`);
  },
  text(op, tc) {
    return `gives you ${quantity(tc, op.n, () => "energy")} next turn`;
  },
};
