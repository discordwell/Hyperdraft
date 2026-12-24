// The sources beyond the plain ones. Each does something as it is laid, and for that gives no mana that turn.

import type { Cards } from "./form.ts";
import { maybe, one, source } from "./form.ts";

export const SOURCES: Cards = {
  // ---- common ----------------------------------------------------------------------------------------------------

  "reef-edge": source({
    name: "Reef Edge", rarity: "common", step: 2, builds: ["shoal", "rise"],
    gives: ["glow"], rested: true,
    text: "As you lay it, a fry joins. From next turn it gives Glow.",
    rule: ["laid: fry(1)"],
  }),

  "drop-off": source({
    name: "Drop-off", rarity: "common", step: 3, builds: ["gulp", "vent"],
    gives: ["drift"], rested: true,
    text: "As you lay it, drop 2 food. From next turn it gives Drift.",
    rule: ["laid: drop(2)"],
  }),

  "hot-seep": source({
    name: "Hot Seep", rarity: "common", step: 3, builds: ["vent", "sting"],
    gives: ["heat"], rested: true,
    text: "As you lay it, Vent 2. From next turn it gives Heat.",
    rule: ["laid: vent(2)"],
  }),

  // ---- uncommon --------------------------------------------------------------------------------------------------

  "dim-water": source({
    name: "Dim Water", rarity: "uncommon", step: 2, builds: ["rise"],
    gives: ["glow", "drift"], rested: true,
    text: "As you lay it, any one follower can rise. From next turn it gives Glow or Drift.",
    rule: ["laid if aim: rise(aim)"],
    ask: maybe("mine"),
  }),

  "warm-silt": source({
    name: "Warm Silt", rarity: "uncommon", step: 2, builds: ["bones"],
    gives: ["drift", "heat"], rested: true,
    text: "As you lay it, you can sink a follower to draw a card. From next turn it gives Drift or Heat.",
    rule: ["laid if aim: sink(aim); draw(1)"],
    ask: maybe("mine"),
  }),

  "warm-shallows": source({
    name: "Warm Shallows", rarity: "uncommon", step: 4, builds: ["sting"],
    gives: ["glow", "heat"], rested: true,
    text: "As you lay it, a foe is Stung 2. From next turn it gives Glow or Heat.",
    rule: ["laid: sting(aim or hunter,2)"],
    ask: one("foe"),
  }),

  "mussel-bed": source({
    name: "Mussel Bed", rarity: "uncommon", step: 4, builds: ["sting", "bones", "vent"],
    gives: ["heat"],
    text: "Gives 1 Heat mana each turn. It also stands on your floor as a 0/3 that can guard.",
    rule: ["laid: bed()"],
  }),

  "nodule-field": source({
    name: "Nodule Field", rarity: "uncommon", step: 2, builds: ["ink", "rise"],
    gives: ["glow", "drift", "heat"], rested: true,
    text: "You can lay one more source this turn. From next turn it gives any colour.",
    rule: ["laid: morelay(1)"],
  }),

  "king-tide": source({
    name: "King Tide", rarity: "uncommon", step: 6, builds: ["gulp", "rise"],
    gives: ["drift"], rested: true,
    text: "As you lay it, gain 5 mana of any colour. Your sources skip their next turn. After that it gives Drift.",
    rule: ["laid: mana(5); dry()"],
  }),

  "octopus-garden": source({
    name: "Octopus Garden", rarity: "uncommon", step: 2, builds: ["rise"],
    gives: ["glow"], rested: true,
    text: "As you lay it, what your newest follower did as it joined happens again. From next turn it gives Glow.",
    rule: ["laid: again_newest()"],
  }),

  // ---- rare ------------------------------------------------------------------------------------------------------

  "whale-ribs": source({
    name: "Whale Ribs", rarity: "rare", step: 5, builds: ["bones", "shoal"],
    gives: ["glow", "drift", "heat"],
    text: "Gives 1 mana of any colour each turn. Each follower that sinks in your turn gives 1 more.",
    rule: ["static ribs: 1"],
  }),
};
