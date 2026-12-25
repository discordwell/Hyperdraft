// Written from delve-deals 1 and its critic's reading (2026-12-22). The rule, that no edge touches another, is
// mechanics/course/row.ts `RowView.edgesApart`.

import type { DealFile } from "../../../packages/core/src/index.ts";
import { keepsakeId } from "../mechanics/course/keepsakes.ts";
import type { Kind, KindKey } from "../mechanics/course/kinds.ts";
import { KINDS, STARTER, kindId } from "../mechanics/course/kinds.ts";
import { goesBeside } from "../mechanics/course/standing.ts";
import { COURSE_TUNING } from "../mechanics/course/tuning.ts";

/** How much longer the course is in each act: the number to turn. Too strong, 6, 8 and 9 blocks; too weak, 9, 11 and 14. */
const LONGER = 2;

/** Twice as many of these of the starter's. The Drystone Wall stays at home; the Lampstone, which leaves its block, comes once. */
const TWICE: readonly KindKey[] = ["pick", "mattock", "chisel", "brace"];

/** What stays on its block, by the kinds' own data: a card the pool gains later is kept out with no line here. */
const STAYS = (Object.keys(KINDS) as KindKey[]).filter((k) => {
  const d = (KINDS[k] as Kind).course;
  return (d.kind === "stands" || d.kind === "spike") && !goesBeside(d, COURSE_TUNING);
});

export const DOUBLE_OR_NOTHING: DealFile = {
  name: "Double or Nothing",
  face: "You have twice as many blocks, and you start with twice as many tools and Braces. No tool can touch another tool. No wall and nothing that stays on its block can be laid.",
  sets: {
    "tuning.mech.course.lengths": COURSE_TUNING.lengths.map((n) => n * LONGER),
    starterDeck: STARTER.filter((k) => k !== "wall").flatMap((k) => (TWICE.includes(k) ? [k, k] : [k])).map(kindId),
    "firstChoice.cards": (["edgeonedge", "doubleshift", "burst", "featherplug"] as const).map(kindId),
  },
  leaves: [
    ...STAYS.map(kindId),
    // What only counts, throws or mends such things; and Staircase, which is Temper by another name on a row this long.
    ...(["drive", "landslide", "behindstones", "counting", "topple", "rebuild", "raisecourse", "behindwall", "staggered", "penin", "getbehind", "isthatall", "longshift", "cairnhammer", "walling", "niche", "grain", "lastjob"] as const).map(kindId),
    // Keepsakes that set one down, count one or serve one.
    ...(["crook", "mallet", "mossy", "masongloves", "dovetail", "masonplumb", "bellows"] as const).map(keepsakeId),
  ],
};
