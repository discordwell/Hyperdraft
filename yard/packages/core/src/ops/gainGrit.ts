// The `gainGrit` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: The player gains the game's hit bonus, Grit (statuses.applyStatus on the player).
// Text, for example: gain 2 Grit; gain Grit equal to your Drunk
//
// Grit of 0 (Dutch Courage at Drunk 0) applies nothing, so nothing that
// watches for a status (rule 79) fires.

import type { OpModule } from "../rules.ts";
import { hitBonusStatus, statusTableOf } from "../statuses.ts";
import { applyStatus } from "../engine/statuses.ts";
import { evalAmount } from "../engine/interpreter.ts";
import { quantity, gameStatusName, words } from "../text/grammar.ts";

// The status it gives is the game's first that adds to hits (statuses.ts hitBonusStatus): Grit in the first game.
export const gainGrit: OpModule<"gainGrit"> = {
  execute(op, ctx, es) {
    const n = evalAmount(es, op.n, ctx);
    if (n > 0) applyStatus(es, { unit: "player" }, hitBonusStatus(statusTableOf(es.game)), n, ctx);
  },
  text(op, tc) {
    const id = hitBonusStatus(statusTableOf(tc.game));
    const name = gameStatusName(tc.game, id);
    // Grit equal to your Grit (Dutch Courage, 2026-12-06): "double your Grit", which is what it does.
    const n = op.n;
    if (typeof n !== "number" && n.base === 0 && n.per === 1 && n.of.count === "statusStacks" && n.of.status === id && n.of.target.sel === "player") return `double your ${name}`;
    return words("gain", quantity(tc, op.n, () => name));
  },
};
