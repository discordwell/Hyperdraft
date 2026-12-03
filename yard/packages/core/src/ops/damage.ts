// The `damage` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: Deal N damage (to all enemies) (N times). Rule 64: an attack only from an Attack card (ctx.source.attack); Habit, relic and Scene damage is not. Each hit separately (rule 67); several targets left to right per hit (rule 68); each hit through damage.dealHit.
// Text, for example: deal 6 damage; deal 3 damage 3 times; deal 4 damage to all enemies twice; deal 3 damage for each card in your window

import type { OpModule } from "../rules.ts";
import { notImplemented } from "../todo.ts";

export const damage: OpModule<"damage"> = {
  execute(op, ctx, es) {
    notImplemented("damage.execute");
  },
  text(op, tc) {
    return notImplemented("damage.text");
  },
};
