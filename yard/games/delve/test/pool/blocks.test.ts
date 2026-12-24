// What a block can carry (2026-12-24, mechanics/course/ops/blocks.ts): each card laid in the pack's own fight, Work pressed,
// and every turn held to what was shown before it (`asShown`: each hit, each foe's Cracks, what Wren loses).

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { STATUS_ID } from "../../content/statuses.ts";
import type { CourseState } from "../../mechanics/types.ts";
import { read } from "../helpers/course-fixture.ts";
import type { FoeFight, FoePut, Row, Thing } from "../helpers/foe-fight.ts";
import { asShown, foeFight, nextTurn } from "../helpers/foe-fight.ts";

const TIERS = [0, 1, 2, 3, 4] as const;
/** A foe with no question of its own that outlasts the test. */
const TENDER: FoePut = { key: "tender2", hp: 900, full: 900 };
const courseIn = (s: GameState) => read(s, game).enc.mech!["course"] as unknown as CourseState;
const cracks = (s: GameState): number[] => read(s, game).enc.enemies.map((e) => (e.statuses as Readonly<Record<string, number>>)[STATUS_ID.cracks] ?? 0);
const fight = (row: Row, foes: readonly FoePut[] = [TENDER], opts: Parameters<typeof foeFight>[2] = {}): FoeFight => foeFight(foes, row, { len: 5, meadow: true, lit: true, ...opts });
/** The turn after `s`, with her health whole again: these tests go on longer than she would. */
const after = (f: FoeFight, s: GameState, row: readonly (Thing | null)[]): FoeFight => nextTurn(f, { ...s, run: { ...s.run, hp: 70 } }, row);
/** Plays the row and then each turn of `then`, as shown, and gives the Cracks on the foes after each. */
function turns(row: Row, then: readonly (readonly (Thing | null)[])[], opts: { readonly foes?: readonly FoePut[] } & Parameters<typeof foeFight>[2] = {}): { readonly cracks: readonly (readonly number[])[]; readonly s: GameState } {
  let f = fight(row, opts.foes, opts), s = asShown(f).next;
  const seen = [cracks(s)];
  for (const r of then) {
    f = after(f, s, r);
    s = asShown(f).next;
    seen.push(cracks(s));
  }
  return { cracks: seen, s };
}

describe("Keld's Mark", () => {
  const M = [3, 5, 8, 12, 24] as const;

  it("a tool hits a level higher for each mark on its block, one a turn, and as it was on any other", () => {
    let f = fight(["mark", "pick"]), t = asShown(f);
    const hits = [t.hits.map(([, n]) => n)];
    for (const row of [[null, "pick"], [null, "pick"], ["pick"]] as const) {
      f = after(f, t.next, row);
      t = asShown(f);
      hits.push(t.hits.map(([, n]) => n));
    }
    expect(hits).toEqual([[M[1]], [M[2]], [M[3]], [M[1]]]);
    expect(courseIn(t.next).marks).toEqual({ "0": 1, "1": 3 });
  });

  it("two of them leave both their marks, and what is no tool gains nothing there", () => {
    const both = turns(["mark", { kind: "mark", tier: 3 }, "pick"], []);
    expect(courseIn(both.s).marks).toEqual({ "2": 1 + 3 });
    const f = nextTurn(fight(["mark", "pick"]), turns(["mark", "pick"], []).s, [null, "drive"]);
    expect(asShown(f).hits.map(([, n]) => n)).toEqual([M[1]]);
  });

  it("a wide tool over two marked blocks gains the more of the two, once", () => {
    const f = fight([null, "mattock"], [TENDER], { before: (_, c) => void (c.marks = { "1": 1, "2": 2 }) });
    const plain = (tier: number): number => asShown(fight([null, { kind: "mattock", tier }])).hits[0]![1];
    expect(asShown(f).hits.map(([, n]) => n)).toEqual([plain(3)]);
  });

  // A fight saved before 2026-12-24 has the levels its Mark gave every tool.
  it("the levels an older save's fight kept for every tool are there still", () => {
    expect(asShown(fight(["pick"], [TENDER], { before: (_, c) => void (c.edgeUp = 2) })).hits.map(([, n]) => n)).toEqual([M[3]]);
  });
});

describe("Drill the Line", () => {
  it("drills its own block for the fight, and each hit from there gives 2, 3, 4, 5 and 8 Cracks by its level", () => {
    for (const tier of TIERS) {
      const n = [2, 3, 4, 5, 8][tier]!;
      // The Pick beside it gives none; on the block the turn after, one hit; and a Hammer there, two.
      const t = turns([{ kind: "drillline", tier }, "pick"], [["pick"], [null, "pick"], ["hammer"]]);
      expect(t.cracks, `level ${tier}`).toEqual([[0], [n], [n], [3 * n]]);
      expect(courseIn(t.s).holes).toEqual({ "0": n });
    }
  });

  it("drilled again it gives both, and a wide card over two drilled blocks counts the deeper once", () => {
    expect(turns(["drillline", "drillline"], [["drillline"], ["pick"], [null, "pick"], ["mattock"]]).cracks).toEqual([[0], [0], [6], [9], [15]]);
  });

  it("gives them to each foe the hit strikes, and to what is hit by a thing that stands there", () => {
    const before = (_: unknown, c: CourseState): void => void (c.holes = { "1": 3 });
    expect(turns([null, "sledge"], [], { foes: [TENDER, TENDER], before }).cracks).toEqual([[3, 3]]);
    expect(turns([null, { stands: "lode" }], [], { before }).cracks).toEqual([[3]]);
  });

  it("gives the hit's own Cracks after the hit, and none to a foe it fells", () => {
    const before = (_: unknown, c: CourseState): void => void (c.holes = { "0": 3 });
    expect(turns(["pick"], [], { foes: [{ key: "tender2", hp: 4, full: 90 }, TENDER], before }).cracks).toEqual([[0]]);
  });
});
