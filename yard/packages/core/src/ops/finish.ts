// The `finish` operation (Kick Him When He's Down). Unit: operations and text.
// Execute: a chosen enemy with so little health left takes a hit of all of it and his Block, so whatever a fight says of
// a hit on him (who stands in front, who cannot be touched) holds for this one too. Nothing once he is gone (rule 70).
// Text, for example: if the target has 10 health or less left, defeat it

import type { OpModule } from "../rules.ts";
import { dealHit } from "../engine/damage.ts";
import { selectEnemies } from "../engine/interpreter.ts";
import { enemyByUid } from "../engine/lookup.ts";

export const finish: OpModule<"finish"> = {
  execute(op, ctx, es) {
    const uid = selectEnemies(es, { sel: "chosen" }, ctx)[0];
    const e = uid === undefined ? null : enemyByUid(es, uid);
    if (e === null || e.hp > op.atMost) return;
    dealHit(es, ctx.source, { unit: "player" }, { unit: "enemy", uid: e.uid }, e.hp + e.block, false);
  },
  text(op) {
    return `if the target has ${op.atMost} health or less left, defeat it`;
  },
};
