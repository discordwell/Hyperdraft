// The Woken Bear (mechanics/course/foes/bear.ts; 2026-12-22, the foes' round): each turn played as it was shown, with the
// design's own numbers.

import { describe, expect, it } from "vitest";
import type { FoeFight, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight, headOf, nextTurn } from "./helpers/foe-fight.ts";

const meadow = (row: Row, move = "Swipe") => foeFight([{ key: "bear", move }], row, { meadow: true });
/** The hit over its head with the row laid. */
const headed = (f: FoeFight) => headOf(f)?.parts.flatMap((p) => (p.part === "hit" ? [[p.perHit, p.hits]] : []))[0];

describe("Woken Bear", () => {
  it("strikes once, and once more for each noise of the Work: the head says it as the row is laid", () => {
    const quiet = meadow([null]);
    expect([headed(quiet), asShown(quiet).lost]).toEqual([[17, 1], 17]);
    // A Pick on the face digs 2 ore: two noise.
    const dug = meadow([null, null, null, "pick"]);
    expect([headed(dug), asShown(dug).lost]).toEqual([[17, 3], 51]);
    // Under a Muffle the same dig is quiet.
    const muffled = meadow([null, null, "muffle", "pick"]);
    expect([headed(muffled), asShown(muffled).lost]).toEqual([[17, 1], 17]);
  });

  it("strikes four times at most, and no noise of the turn before counts", () => {
    const loud = meadow([null, null, null, { kind: "pick", tier: 4 }]);
    // Four ore, all the seam holds, and a spike's ring beside them.
    expect(headed(loud)).toEqual([17, 4]);
    const ringing = meadow([{ stands: "lode" }, null, null, { kind: "pick", tier: 4 }]);
    expect(headed(ringing)).toEqual([17, 4]);
    // Two noise, which wakes nobody, so the bear still stands in front, lit.
    const dug = meadow([null, null, null, "pick"]);
    expect(headed(nextTurn(dug, asShown(dug).next, [null]))).toEqual([17, 1]);
  });

  it("strikes nobody on the turn it roars, whatever the noise", () => {
    expect(asShown(meadow([null, null, null, "pick"], "Roar")).lost).toBe(0);
  });
});
