// The `attack` operation (bible part 1 section 8). Unit: operations and text (U2).
// Execute: An enemy attack intent on the player: N hits of computeHit with the enemy's statuses (rules 64-67).
// Text, for example: attack for 2 (intent text: "Bite 2" comes from the action name plus this)

import type { OpModule } from "../rules.ts";
import { notImplemented } from "../todo.ts";

export const attack: OpModule<"attack"> = {
  execute(op, ctx, es) {
    notImplemented("attack.execute");
  },
  text(op, tc) {
    return notImplemented("attack.text");
  },
};
