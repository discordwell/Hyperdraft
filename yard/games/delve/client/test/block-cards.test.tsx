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
import { lyingOn } from "../on-block.tsx";
import type { DelveState, Model } from "../shape.tsx";
import { KEY } from "../shape.tsx";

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
  it("says the Cracks the first hit of a card would give from it, as many as it takes, and at level 2 the first two", () => {
    const lit = (c: CourseState): void => void (Object.assign(c.built[0]!, { at: -1, width: 0 }), (c.shines = [1]));
    const by = (tier: 1 | 2): Row => [null, null, null, { stands: { kind: "flaws", tier } }];
    expect(said(held(by(1), ["hammer"], lit))).toEqual([[1, "+5 Cracks", "+5"]]);
    expect(said(held(by(2), ["hammer"], lit))).toEqual([[1, "+10 Cracks", "+10"]]);
    expect(said(held(by(1), ["brace"], lit))).toEqual([]);
  });
});

describe("Freeze and Thaw laid", () => {
  it("says before Work which blocks will freeze, and what each will give as it thaws", () => {
    const f = foeFight([{ key: "tender2", hp: 400, full: 400 }], ["freezethaw", null, "brace", null, null], { len: LEN, meadow: true });
    const lay = (s: DelveState, uid: number, at: number): DelveState => ((r) => { if (!r.ok) throw new Error(r.reason); return r.state; })(engine.step(s, KEY.lay(uid, at)));
    const s = lay(lay({ inner: f.s, row: [] }, Number(f.uids[0]), 0), Number(f.uids[2]), 2);
    const { course, after } = engine.observe(s).turn!;
    expect(after.blocks!.map((b, i) => lyingOn(course.blocks[i]!, b))).toEqual([[], [{ kind: "ice", then: { n: 3 } }], [], [{ kind: "ice", then: { n: 3 } }], [{ kind: "ice", then: { n: 3 } }]]);
  });
});
