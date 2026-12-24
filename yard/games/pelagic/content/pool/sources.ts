// The sources beyond the plain ones. Each does something as it is laid, and for that gives no mana that turn.

import type { Cards } from "./form.ts";
import { maybe, one, source } from "./form.ts";

export const SOURCES: Cards = {
  // ---- common ----------------------------------------------------------------------------------------------------

  "reef-edge": source({
    name: "Reef Edge", rarity: "common", step: 2, builds: ["shoal", "rise"],
    gives: ["glow"], rested: true,
    text: "Glow. It gives no mana the turn you lay it. When you lay it, a fry joins.",
    rule: ["laid: fry(1)"],
  }),

  "drop-off": source({
    name: "Drop-off", rarity: "common", step: 3, builds: ["gulp", "vent"],
    gives: ["drift"], rested: true,
    text: "Drift. It gives no mana the turn you lay it. When you lay it, drop 2 food.",
    rule: ["laid: drop(2)"],
  }),

  "hot-seep": source({
    name: "Hot Seep", rarity: "common", step: 3, builds: ["vent", "sting"],
    gives: ["heat"], rested: true,
    text: "Heat. It gives no mana the turn you lay it. When you lay it, Vent 2.",
    rule: ["laid: vent(2)"],
  }),

  // ---- uncommon --------------------------------------------------------------------------------------------------

  "dim-water": source({
    name: "Dim Water", rarity: "uncommon", step: 2, builds: ["rise"],
    gives: ["glow", "drift"], rested: true,
    text: "Glow or Drift. It gives no mana the turn you lay it. When you lay it, any follower can rise.",
    rule: ["laid if aim: rise(aim)"],
    ask: maybe("mine"),
  }),

  "warm-silt": source({
    name: "Warm Silt", rarity: "uncommon", step: 2, builds: ["bones"],
    gives: ["drift", "heat"], rested: true,
    text: "Drift or Heat. It gives no mana the turn you lay it. When you lay it, you can sink a follower to draw a card.",
    rule: ["laid if aim: sink(aim); draw(1)"],
    ask: maybe("mine"),
  }),

  "warm-shallows": source({
    name: "Warm Shallows", rarity: "uncommon", step: 4, builds: ["sting"],
    gives: ["glow", "heat"], rested: true,
    text: "Glow or Heat. It gives no mana the turn you lay it. When you lay it, a foe is Stung 2.",
    rule: ["laid: sting(aim or hunter,2)"],
    ask: one("foe"),
  }),

  "mussel-bed": source({
    name: "Mussel Bed", rarity: "uncommon", step: 4, builds: ["sting", "bones", "vent"],
    gives: ["heat"],
    text: "Heat. It also stands on your floor as a 0/3 that can guard.",
    rule: ["laid: bed()"],
  }),

  "nodule-field": source({
    name: "Nodule Field", rarity: "uncommon", step: 2, builds: ["ink", "rise"],
    gives: ["glow", "drift", "heat"], rested: true,
    text: "Any colour. It gives no mana the turn you lay it. You can lay one more source this turn.",
    rule: ["laid: morelay(1)"],
  }),

  "octopus-garden": source({
    name: "Octopus Garden", rarity: "uncommon", step: 2, builds: ["rise"],
    gives: ["glow"], rested: true,
    text: "Glow. It gives no mana the turn you lay it. When you lay it, what your newest follower did as it joined happens again.",
    rule: ["laid: again_newest()"],
  }),

  // ---- rare ------------------------------------------------------------------------------------------------------

  "whale-ribs": source({
    name: "Whale Ribs", rarity: "rare", step: 5, builds: ["bones", "shoal"],
    gives: ["glow", "drift", "heat"],
    text: "Any colour. It gives 1 more mana each time a follower sinks in your turn.",
    rule: ["static ribs: 1"],
  }),
};
