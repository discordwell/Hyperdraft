// The Den Mother (mechanics/course/foes/dam.ts; 2026-12-22, the foes' round): each turn played as it was shown, with the
// design's own numbers. She snarls in each, so what Wren loses is her snaps.

import { describe, expect, it } from "vitest";
import type { FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight } from "./helpers/foe-fight.ts";

const MOTHER: FoePut = { key: "dam", move: "Snarl" };
const meadow = (row: Row, foe: FoePut = MOTHER) => foeFight([foe], row, { meadow: true });
/** What the turn's snaps are, each with the place in the row of the card that drew it, and what Wren loses. */
const snaps = (row: Row, foe?: FoePut) => {
  const f = meadow(row, foe);
  const t = asShown(f);
  return [t.signs.map((s) => ("card" in s.on ? [s.kind, f.uids.indexOf(s.on.card as never), s.n] : s)), t.lost];
};

describe("Den Mother", () => {
  it("snaps back for 4 at each hit of a card laid, past the wall that stands", () => {
    expect(snaps(["pick"])).toEqual([[["snaps", 0, 4]], 4]);
    expect(snaps([{ stands: "wall" }, "pick", "pick"])).toEqual([[["snaps", 1, 4], ["snaps", 2, 4]], 8]);
  });

  it("Guard meets it if it is laid before the hit, and does nothing for one laid after", () => {
    const [before, less] = snaps(["brace", "pick"]);
    expect([before, less]).toEqual([[["snaps", 1, 0]], 0]);
    expect(snaps(["pick", "brace"])).toEqual([[["snaps", 0, 4]], 4]);
    // What is left of the Guard meets the next one.
    expect(snaps(["brace", "chisel", "pick"])).toEqual([[["snaps", 1, 0], ["snaps", 2, 2]], 2]);
  });

  it("a hit that fells her draws none, and nor does what stood on the course before", () => {
    expect(snaps(["pick"], { ...MOTHER, hp: 5 })).toEqual([[], 0]);
    expect(snaps([{ stands: "lode" }, "brace"])).toEqual([[], 0]);
  });

  it("snaps with her move lost, and her Rise adds nothing to it", () => {
    expect(snaps(["pick"], { ...MOTHER, stilled: true })).toEqual([[["snaps", 0, 4]], 4]);
    const f = foeFight([MOTHER], ["pick"], { meadow: true, before: (es) => void Object.assign(es.enc.enemies[0]!.statuses, { rise: 4 }) });
    expect(asShown(f).lost).toBe(4);
  });
});
