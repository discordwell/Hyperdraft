// The cards that leave something on a block (2026-12-24, mechanics/course/ops/blocks.ts), as the page tells their places apart
// while a card is in the air.
//
//   node_modules/.bin/vitest run --config games/delve/client/vitest.config.ts test/block-cards.test.tsx

import { describe, expect, it } from "vitest";
import type { CourseState } from "../../mechanics/types.ts";
import type { Row, Thing } from "../../test/helpers/foe-fight.ts";
import { foeFight } from "../../test/helpers/foe-fight.ts";
import { engine } from "../engine.tsx";
import { heldPlaces } from "../held-places.tsx";
import type { DelveState, Model } from "../shape.tsx";

const LEN = 5;
const modelOf = (s: DelveState): Model => ((o) => ({ obs: o, shown: o, view: { ...engine.present(s), fired: 0 }, legal: o.legal, aim: null, dug: [], shell: {} }) as unknown as Model)(engine.observe(s));
/** The places of the first card of `hand`, with `row` on the course. */
function held(row: Row, hand: readonly Thing[], before: (c: CourseState) => void) {
  const f = foeFight([{ key: "tender2", hp: 400, full: 400 }], [...row, ...Array<null>(LEN - row.length).fill(null), ...hand], { len: LEN, meadow: true, before: (_, c) => before(c) });
  return heldPlaces(modelOf({ inner: f.s, row: [] }), Number(f.uids[LEN]));
}
const said = (h: ReturnType<typeof held>) => h.gains.map((g) => [g.at, g.says, g.short]);

describe("a drilled block", () => {
  it("says the Cracks a card's hits would give from it, and nothing over a card that hits nobody", () => {
    const drilled = (c: CourseState): void => void (c.holes = { "1": 3, "3": 6 });
    expect(said(held([], ["pick"], drilled))).toEqual([[1, "+3 Cracks", "+3"], [3, "+6 Cracks", "+6"]]);
    expect(said(held([], ["hammer"], drilled))).toEqual([[1, "+6 Cracks", "+6"], [3, "+12 Cracks", "+12"]]);
    expect(said(held([], ["brace"], drilled))).toEqual([]);
  });
});

describe("a marked block", () => {
  it("says what a tool would come to on it, and nothing over what is no tool", () => {
    const marked = (c: CourseState): void => void (c.marks = { "1": 1, "3": 2 });
    expect(said(held([], ["pick"], marked))).toEqual([[1, "8", undefined], [3, "12", undefined]]);
    expect(said(held([], ["drive"], marked))).toEqual([]);
  });
});

describe("a block in the light", () => {
  it("says the Cracks a card's hits would give from it, as many as they take", () => {
    const lit = (c: CourseState): void => void (c.shines = [1]);
    expect(said(held([], ["hammer"], lit))).toEqual([[1, "+10 Cracks", "+10"]]);
    expect(said(held([], ["brace"], lit))).toEqual([]);
  });
});
