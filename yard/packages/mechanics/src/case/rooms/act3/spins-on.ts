// The Croupier (fights.md 57): his wheel goes on turning. Looked into, it comes up black where red was due, and once it has
// spun so it has to be looked into again, for the next red. So a lens or a key is worth something until he is down.

import { enemyByUid } from "@yard/core";
import type { ActionId, EncSim } from "@yard/core";
import { roomOf } from "../rule.ts";
import type { RoomRule, RuleSign } from "../rule.ts";

/** `turned`, the black he makes of a red, his wheel looked into; and while he shows a black, this or his own, what the rule's sign says instead of what a red costs. */
type Wheel = { readonly turned: ActionId; readonly onBlack: { readonly moves: readonly ActionId[]; readonly short: string; readonly sign: RuleSign } };
const wheelOf = (es: EncSim): Wheel => roomOf(es).rule as unknown as Wheel;

export const spinsOnRule: RoomRule = {
  id: "spins_on",
  foes: {
    acted: (es, _s, foe) => {
      const wheel = es.enc.progress.optional;
      const spun = enemyByUid(es, foe)?.intent;
      if (wheel?.filled !== true || spun?.action !== wheelOf(es).turned || spun.hesitate) return;
      wheel.filled = false;
      wheel.placed = 0;
    },
  },
  observe: (es) => {
    const { moves, short, sign } = wheelOf(es).onBlack;
    return es.enc.enemies.some((e) => e.intent !== null && moves.includes(e.intent.action)) ? { short, sign } : null;
  },
};
