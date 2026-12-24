// Written from delve-deals 6 in its critic's changed form (2026-12-22): one card a turn, and the hand is the plan of the
// whole fight. The rules are mechanics/course/deals.ts ("Just the One") and row.ts `RowView.one`.

import type { DealFile } from "../../../packages/core/src/index.ts";
import { keepsakeId } from "../mechanics/course/keepsakes.ts";
import { kindId } from "../mechanics/course/kinds.ts";

export const JUST_THE_ONE: DealFile = {
  name: "Just the One",
  face: "You can lay only one card a turn. It fires once for each card left in your hand. You draw a new hand only when one card is left.",
  sets: {
    "firstChoice.cards": (["drive", "fold", "lightroom", "temper"] as const).map(kindId),
  },
  leaves: [
    // Each firing of these is worth more than the last, so one of them laid with a hand behind it is the whole fight.
    ...(["digin", "featherplug", "sap", "heirloom", "salt", "aside", "wind", "prop", "spit", "clear", "lode", "freezethaw", "noon", "split", "spalling", "runcrack"] as const).map(kindId),
    // These do nothing with no card laid beside them.
    ...(["swing", "grain", "shim", "muffle", "hone", "drawedge", "edgeonedge", "doubleshift", "echo", "cast", "follow", "gap", "kit", "foot", "readstones", "drillline", "burst"] as const).map(kindId),
    // It waits on a Muffle.
    ...(["felt"] as const).map(keepsakeId),
  ],
};
