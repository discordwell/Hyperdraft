// What a fitting or a rider changes of the run between fights, and the one word of a fight that belongs to the run: that
// Daisy stands up again, once. The road reads them (runstate.ts); no card says one.

import type { Family } from "../rows.ts";
import { holdToBuild } from "../rows.ts";

export const ROAD: Family<never, never, never, "lastStand" | "noRest" | "restAndWork" | "restUpgrades" | "pickMore" | "shelfMore" | "shopLess" | "knowsUnknown"> = {
  acts: {},
  tallies: {},
  hears: {},
  holds: {
    lastStand: holdToBuild("lastStand", "most"),
    noRest: holdToBuild("noRest", "any"),
    restAndWork: holdToBuild("restAndWork", "any"),
    restUpgrades: holdToBuild("restUpgrades", "add"),
    pickMore: holdToBuild("pickMore", "add"),
    shelfMore: holdToBuild("shelfMore", "add"),
    shopLess: holdToBuild("shopLess", "add"),
    knowsUnknown: holdToBuild("knowsUnknown", "any"),
  },
};
