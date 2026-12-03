// The `summon` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: Rules 54-55: encounter.addEnemy up to `upTo` of that enemy on the board.
// Text, for example: 1 Sewer Rat arrives; a Goon arrives, up to 2 Goons
//
// An arrival takes the cast-free slot data the case gives its enemy type: the
// step "its case's step" means for that type (rule 142), and no cast name
// (rule 146 names the case's own enemies). In combat the text shows how many
// will arrive now under the cap ("1 Sewer Rat arrives"); outside it, the cap
// is printed ("1 Sewer Rat arrives, up to 6 Sewer Rats").

import type { OpModule } from "../rules.ts";
import type { SummonOp } from "../ops.ts";
import type { EncSim } from "../rules.ts";
import { addEnemy } from "../engine/encounter.ts";
import { caseDef } from "../engine/lookup.ts";
import { enemyCount, enemyNames } from "../text/grammar.ts";

export const summon: OpModule<"summon"> = {
  execute(op, _ctx, es) {
    const slot = caseDef(es.game.content, es.enc.caseId).enemies.find((s) => s.enemy === op.enemy);
    const ownStep = slot?.ownStep ?? null;
    for (let i = 0; i < op.count; i++) {
      if (arriving(es, op) === 0) return;
      addEnemy(es, op.enemy, { cast: null, ownStep });
    }
  },
  text(op, tc) {
    const n = tc.combat === null ? op.count : arriving(tc.combat.es, op);
    const who = n === 0 ? `no ${enemyNames(tc, op.enemy)}` : enemyCount(tc, op.enemy, n);
    const verb = n === 1 ? "arrives" : "arrive";
    const cap = tc.combat === null && op.upTo !== null ? `, up to ${enemyCount(tc, op.enemy, op.upTo)}` : "";
    return `${who} ${verb}${cap}`;
  },
};

/** Rule 55: how many of this summon would arrive now. */
function arriving(es: EncSim, op: SummonOp): number {
  if (op.upTo === null) return op.count;
  const onBoard = es.enc.enemies.filter((e) => e.enemy === op.enemy).length;
  return Math.max(0, Math.min(op.count, op.upTo - onBoard));
}

