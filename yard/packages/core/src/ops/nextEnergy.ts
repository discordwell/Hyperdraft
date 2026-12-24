// The `nextEnergy` operation (Harrow's Croupier on a black turn; below 0, his Recorder, who takes up your time). Unit: operations and text (U2).
// Execute: what `n` is now comes as energy at the start of your next turn (rule 13's stored effects), or goes from it.
// Text, for example: gives you 2 energy next turn; costs you 1 energy next turn

import type { OpModule } from "../rules.ts";
import { evalAmount } from "../engine/interpreter.ts";
import { emitMech } from "../mechanic.ts";
import { quantity } from "../text/grammar.ts";

export const nextEnergy: OpModule<"nextEnergy"> = {
  execute(op, ctx, es) {
    const n = evalAmount(es, op.n, ctx);
    if (n === 0) return;
    es.enc.delayed.push({ effect: [{ op: "gainEnergy", n }], source: ctx.source, turn: es.enc.turn + 1 });
    emitMech(es, "case", "energy", n, () => `${Math.abs(n)} ${n > 0 ? "more" : "less"} energy next turn.`);
  },
  text(op, tc) {
    if (typeof op.n === "number" && op.n < 0) return `costs you ${-op.n} energy next turn`;
    return `gives you ${quantity(tc, op.n, () => "energy")} next turn`;
  },
};
