// The `heal` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: Heal the player, capped at max HP (rule 98).
// Text, for example: heal 6 (bible part 4 prints Dime Novel and Shoeshine Kit so)

import type { OpModule } from "../rules.ts";
import { healPlayer } from "../engine/damage.ts";
import { evalAmount } from "../engine/interpreter.ts";
import { quantity, voiceOf, words } from "../text/grammar.ts";

export const heal: OpModule<"heal"> = {
  execute(op, ctx, es) {
    const n = evalAmount(es, op.amount, ctx);
    if (n <= 0) return;
    const healed = healPlayer(es.run, n);
    if (healed > 0) es.log.emit({ e: "hp", unit: { unit: "player" }, delta: healed, after: es.run.hp, cause: "heal" });
  },
  text(op, tc) {
    return words(voiceOf(tc) === "it" ? "heals" : "heal", quantity(tc, op.amount, () => ""));
  },
};
