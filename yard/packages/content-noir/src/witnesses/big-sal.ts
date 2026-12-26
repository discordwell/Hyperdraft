// Big Sal likes everybody who pays: there is no energy, and a card costs gold.

import { WITNESS_NAMES } from "./names.ts";
import type { Witness } from "./witness.ts";

const GOLD = 2;

export const BIG_SAL: Witness = {
  name: WITNESS_NAMES["big-sal"],
  called: "Sal",
  face: "bust/big_sal",
  first: `There's no energy: a card costs money, $${GOLD} for each point, and you play as many as you can pay for.`,
  exactly: `Whatever would give you energy gives you $${GOLD} a point. Spending a card on the case is still free. What counts the energy you have left, or gives more of it every turn, is out of the run.`,
  deal: {
    name: WITNESS_NAMES["big-sal"],
    face: `There's no energy. A card costs money, $${GOLD} for each point, and you play as many as you can pay for.`,
    sets: {},
    leaves: ["rainy_day_fund", "switcheroo", "old_partner", "thermos", "gin_mill", "smoked_glasses", "retainer", "late_hours", "violin_case", "old_badge", "iron_liver"],
    rules: { goldForEnergy: GOLD },
  },
};
