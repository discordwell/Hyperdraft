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
};

export { drinkOps } from "./ops/index.ts";
export * from "./drunk.ts";
