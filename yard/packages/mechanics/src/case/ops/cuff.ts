// The `cuff` operation (Harrow's Lt. Strand; fights.md 64). Unit: case track (U3).
// Execute: nothing at the end of a turn you put something on the case and played no Attack; else he closes a cuff, the
// second of which ends the fight (core ops.ts CuffOp).
// Text: closes a cuff if you played an Attack or put nothing on the case

import type { EncSim, OpModule } from "@yard/core";
import { spendLimit } from "@yard/core";

/** Cuffs it takes to hold you. */
const PAIR = 2;

/** Whether the turn as it stands gives him no reason to close one. */
export const quiet = (es: EncSim): boolean => es.enc.turnState.placed && (es.enc.turnState.attacksPlayed ?? 0) === 0;

export const cuff: OpModule<"cuff"> = {
  execute(op, _ctx, es) {
    if (quiet(es)) return;
    const { enc } = es;
    enc.cuffs = (enc.cuffs ?? 0) + 1;
    if (enc.cuffs < PAIR) {
      // One hand left: one card a turn.
      const delta = Math.min(0, 1 - spendLimit(es));
      enc.encounterSpendDelta += delta;
      es.log.emit({ e: "spendLimit", delta, lasts: "encounter" });
      return;
    }
    enc.unpaid = true;
    enc.lostDay = { heals: op.heals };
    enc.outcome = "victory";
  },
  text(op, tc) {
    const second = tc.combat !== null && (tc.combat.es.enc.cuffs ?? 0) >= PAIR - 1;
    return `if you played an Attack or put nothing on the case, closes a cuff${second ? `: you sleep in the cell, wake a day later with ${op.heals} more health, and nothing is paid` : ""}`;
  },
};
