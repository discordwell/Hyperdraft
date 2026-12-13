// Drinking, the first game's risk module (core mechanic.ts; rules 80-83, 143, 165-174). It bills at the next turn's
// start: Drunk is read for that turn's draw (core engine/drunk.ts) and then drops here. It writes Drunk, a chassis
// field, and nothing of the case module's (L62).

import type { Mechanic } from "@yard/core";
import { canPlayDrink, drunkTurnStart } from "./drunk.ts";

export const drinkModule: Mechanic = {
  id: "drink",
  role: "risk",
  secondWay: false,
  writes: ["drunk"],
  tuning: {},
  rules: [
    { id: "drink.refuse", text: "You refuse another drink while your Drunk is at the cap (rule 81)." },
    { id: "drink.drop", text: "As your turn starts, your Drunk is read for the turn's draw and then drops by 1 (rules 13, 82, 165)." },
  ],
  check: () => [],
  hooks: { turnStart: (es) => drunkTurnStart(es) },
  // 2026-12-04, the owner (BRIEF 5.3): "You refuse to drink any more once you've hit ten."
  canPlay: (es, _s, _card, face) => (canPlayDrink(es, face) ? null : `you refuse another drink at Drunk ${es.game.content.tuning.drunkCap} (rule 81)`),
  // The count it keeps on the screen (BRIEF 5.33, row LN172): Drunk, a chassis field, read and set here for the checks of
  // counts; nothing in play reads this list.
  counts: [
    {
      id: "drunk",
      name: "Drunk",
      on: "fight",
      read: (es) => es.enc.player.drunk,
      set: (es, _s, n) => void (es.enc.player.drunk = n),
      says: "Every drink in you as your turn starts gives each card you draw a chance to miss and to come up with dead symbols.",
      claims: { raisedBy: ["card"], loweredBy: ["turn"], does: [{ move: "hand", when: "turn-start" }] },
      mechanic: "Drink",
    },
  ],
};

export { drinkOps } from "./ops/index.ts";
export * from "./drunk.ts";
