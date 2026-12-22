// The brine: Bleeding and the other marks on a foe, and what they are worth.

import type { CardDef } from "../../../../packages/core/src/index.ts";
import { hit, block, draw, status, marks, brine, scale, card, habit } from "./kit.ts";

export const brineCards: CardDef[] = [
  card("prism", "Prism", "uncommon", 1, up => [status("exposed", 2), hit(6 + up * 3)]),
  card("salt", "Salt Spray", "uncommon", 1, up => [status("bleeding", 5 + up * 2), block(5)]),
  card("barb", "Fishhook", "common", 0, up => [status("bleeding", 3 + 2 * up)], "exhaust"),
  card("sting", "Nettle Sting", "common", 1, up => [hit(7 + 3 * up), status("bleeding", 4)]),
  card("drift", "Drift Net", "common", 1, up => [status("shaken", 1, "allEnemies"), block(6 + 4 * up)]),
  card("buoy", "Red Buoy", "common", 1, up => [status("exposed", 1), draw(1 + up)]),
  card("rust", "Rust Water", "common", 1, up => [hit(scale(brine, 6, 2 + up))]),
  card("squid", "Ink Cloud", "common", 1, up => [status("shaken", 1), status("bleeding", 5 + 2 * up)]),
  card("tangle", "Kelp Forest", "uncommon", 1, up => [status("bleeding", 4 + up, "allEnemies"), status("exposed", 1, "allEnemies")], "exhaust"),
  card("spines", "Urchin Spines", "uncommon", 1, up => [hit(4 + up, scale(marks, 1, 2))]),
  card("shells", "Razor Shells", "uncommon", 1, up => [block(scale(brine, 4 + 4 * up)), status("bleeding", 3)]),
  habit("shoal", "Feeding Frenzy", "uncommon", 1, up => ({
    on: "statusApplied", to: "enemy", when: null, effect: [{ op: "damage", amount: 6 + 3 * up, times: 1, target: { sel: "subject" } }],
  }), draw(1)),
  habit("red", "Red Tide", "rare", 1, up => ({
    on: "turnStart", when: null, effect: [status("bleeding", 5 + 2 * up, "allEnemies")],
  }), status("bleeding", 3, "allEnemies")),
  card("shark", "Blood Moon", "rare", 1, up => [status("bleeding", 3 + 3 * up), status("bleeding", scale(brine, 0))], "exhaust"),
];
