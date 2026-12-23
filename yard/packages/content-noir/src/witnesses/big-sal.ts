// Big Sal likes everybody who pays: there is no energy, and a card costs gold.

import type { Witness } from "./witness.ts";

const GOLD = 2;

export const BIG_SAL: Witness = {
  name: "Big Sal",
  called: "Sal",
  face: "bust/big_sal",
  says: "I like everybody who pays.",
  last: "And he tips.",
  exactly: `Whatever would give you energy gives you ${GOLD} gold a point. Spending a card on the case is still free. What counts the energy you have left, or gives more of it every turn, is out of the run.`,
  deal: {
    name: "Big Sal",
    face: `There's no energy. A card costs gold, ${GOLD} for each point, and you play as many as you can pay for.`,
    sets: {},
    leaves: ["rainy_day_fund", "spare_no_expense", "old_partner", "thermos", "gin_mill", "smoked_glasses", "retainer", "late_hours", "violin_case", "iron_liver"],
    rules: { goldForEnergy: GOLD },
  },
};
