// What a block can carry (2026-12-24, mechanics/course/ops/blocks.ts): each card laid in the pack's own fight, Work pressed,
// and every turn held to what was shown before it (`asShown`: each hit, each foe's Cracks, what Wren loses).

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { observe } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { STATUS_ID } from "../../content/statuses.ts";
import type { BlockView, CourseView } from "../../mechanics/course/words.ts";
import type { CourseState } from "../../mechanics/types.ts";
import { edit, read } from "../helpers/course-fixture.ts";
import type { FoeFight, FoePut, Row, Thing } from "../helpers/foe-fight.ts";
import { asShown, foeFight, nextTurn } from "../helpers/foe-fight.ts";

const TIERS = [0, 1, 2, 3, 4] as const;
/** A foe with no question of its own that outlasts the test. */
const TENDER: FoePut = { key: "tender2", hp: 900, full: 900 };
const courseIn = (s: GameState) => read(s, game).enc.mech!["course"] as unknown as CourseState;
const blocksOf = (s: GameState): readonly BlockView[] => ((o) => (o.screen as unknown as { readonly mech: Record<string, CourseView> }).mech["course"]!.blocks)(observe(game, s));
const cracks = (s: GameState): number[] => read(s, game).enc.enemies.map((e) => (e.statuses as Readonly<Record<string, number>>)[STATUS_ID.cracks] ?? 0);
const fight = (row: Row, foes: readonly FoePut[] = [TENDER], opts: Parameters<typeof foeFight>[2] = {}): FoeFight => foeFight(foes, row, { len: 5, meadow: true, lit: true, ...opts });
/** The turn after `s`, with health to spare: these tests go on longer than she would. */
const after = (f: FoeFight, s: GameState, row: readonly (Thing | null)[]): FoeFight => nextTurn(f, { ...s, run: { ...s.run, hp: 900 } }, row);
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

describe("Look for Flaws", () => {
  /** The flaws of the turn after a Work with it, and of the turns after that, with nothing else laid. */
  const flaws = (row: Row, more: number): readonly (readonly number[])[] => {
    let f = fight(row), s = asShown(f).next;
    const seen = [courseIn(s).shines ?? []];
    for (let i = 0; i < more; i++) {
      f = after(f, s, []);
      s = asShown(f).next;
      seen.push(courseIn(s).shines ?? []);
    }
    return seen;
  };

  const flawsUp = (s: GameState): number => courseIn(s).built.filter((b) => b.card === "delve_flaws").length;

  it("shows one block's flaw from her next turn on, another's each turn, and two of them show two", () => {
    for (const tier of TIERS) {
      const seen = flaws([{ kind: "flaws", tier }], 6);
      expect(seen.map((x) => x.length), `level ${tier}`).toEqual(Array(7).fill(1));
      for (let i = 1; i < seen.length; i++) expect(seen[i]).not.toEqual(seen[i - 1]);
    }
    expect(new Set(flaws([{ kind: "flaws" }], 12).flat()).size).toBe(5);
    expect(flaws(["flaws", "flaws"], 1).map((x) => x.length)).toEqual([2, 2]);
  });

  it("the first hit from the flaw gives as many Cracks as the health it takes, past Guard, and one from beside it none", () => {
    const f = fight(["flaws"]), s = asShown(f).next, [lit] = courseIn(s).shines!;
    const on = (b: number, block: number): readonly [readonly number[], number] => {
      const g = after(f, s, Array.from({ length: 5 }, (_, i) => (i === b ? "hammer" : null)));
      const guarded = { ...g, s: edit(g.s, (es) => void (es.enc.enemies[0]!.block = block), game) }, { next } = asShown(guarded);
      return [cracks(next), flawsUp(next)];
    };
    expect([on(lit!, 0), on(lit!, 3), on((lit! + 1) % 5, 0)]).toEqual([[[5], 0], [[2], 0], [[0], 1]]);
  });

  it("is gone for good after 1, 1, 2, 3 and 4 such hits by its level, and is laid again from the discard pile", () => {
    for (const tier of TIERS) {
      let f = fight([{ kind: "flaws", tier }]), s = asShown(f).next;
      const seen: (readonly [number, number])[] = [];
      for (let turn = 0; turn < 5; turn++) {
        const lit = courseIn(s).shines?.[0] ?? 0;
        expect(blocksOf(s).map((b) => b.shines)).toEqual(Array.from({ length: 5 }, (_, b) => (flawsUp(s) === 1 && b === lit ? [1, 1, 2, 3, 4][tier]! - turn : undefined)));
        // Without the Guard he gives himself: a hit that takes no health gives no Cracks, and the flaw stays.
        f = after(f, edit(s, (es) => void (es.enc.enemies[0]!.block = 0), game), Array.from({ length: 5 }, (_, b) => (b === lit ? "hatchet" : null)));
        s = asShown(f).next;
        seen.push([cracks(s)[0]!, flawsUp(s)]);
      }
      const n = [1, 1, 2, 3, 4][tier]!;
      expect(seen, `level ${tier}`).toEqual(Array.from({ length: 5 }, (_, i) => [10 * Math.min(i + 1, n), i + 1 < n ? 1 : 0]));
      expect(courseIn(s).shines ?? []).toEqual([]);
    }
  });

  /** A Look for Flaws that stands beside the blocks already, with the flaw of block `at`. */
  const lit = (at: number) => (_: unknown, c: CourseState): void => {
    Object.assign(c.built.find((b) => b.card === "delve_flaws")!, { at: -1, width: 0 });
    c.shines = [at];
  };

  it("a hit that fells its foe gives none and leaves the flaw", () => {
    const { next } = asShown(fight(["pick", null, null, { stands: "flaws" }], [{ key: "tender2", hp: 4, full: 90 }, TENDER], { before: lit(0) }));
    expect([cracks(next), flawsUp(next)]).toEqual([[0], 1]);
  });

  it("shows where a card can be laid while there is such a block, and counts for what stands there when there is none", () => {
    for (let seedOf = 0; seedOf < 4; seedOf++) {
      const f = fight([{ stands: "cairn" }, { stands: "cairn" }, { stands: "cairn" }, ...Array<null>(seedOf % 2).fill(null), "flaws"]);
      expect(courseIn(asShown(f).next).shines!.every((b) => b >= 3)).toBe(true);
    }
    expect(cracks(asShown(fight([{ stands: "flaws" }, null, null, null, { stands: "lode" }], [TENDER], { before: lit(4) })).next)[0]).toBeGreaterThan(0);
  });
});

describe("Freeze and Thaw", () => {
  const ice = (s: GameState): readonly number[] => (courseIn(s).rime.until >= read(s, game).enc.turn ? [...(courseIn(s).rime.at ?? [])].sort() : []);

  it("blocks left empty freeze, take no card next turn, and as they thaw each gives every foe 2, 3, 4, 5 and 8 Cracks by its level", () => {
    for (const tier of TIERS) {
      const n = [2, 3, 4, 5, 8][tier]!;
      let f = fight([null, { kind: "freezethaw", tier }, "pick"], [TENDER, TENDER]), s = asShown(f).next;
      // Its own block was not left empty.
      expect([ice(s), cracks(s)], `level ${tier}`).toEqual([[0, 3, 4], [0, 0]]);
      f = after(f, s, [null, "pick"]);
      expect(blocksOf(s).map((b) => [b.rime, b.thaws])).toEqual([[true, n], [false, undefined], [false, undefined], [true, n], [true, n]]);
      s = asShown(f).next;
      // Those three thawed and stay open; the one left empty beside them freezes.
      expect([ice(s), cracks(s)]).toEqual([[2], [3 * n, 3 * n]]);
      s = asShown(after(f, s, ["pick", "pick", null, "pick", "pick"])).next;
      expect([ice(s), cracks(s)[1]]).toEqual([[], 4 * n]);
    }
  });

  it("a block a foe froze gives as many; with two of these, both give and a block freezes once", () => {
    const foes = (_: unknown, c: CourseState): void => void (c.rime = { n: 1, until: 1, at: [4] });
    const one = asShown(fight(["brace", "freezethaw", "brace", "brace"], [TENDER], { before: foes }));
    expect([cracks(one.next), ice(one.next)]).toEqual([[3], []]);
    const f = fight(["freezethaw", "freezethaw", "brace", "brace"]), two = asShown(f).next;
    expect(ice(two)).toEqual([4]);
    expect(cracks(asShown(after(f, two, ["brace", "brace", "brace", "brace"])).next)).toEqual([6]);
  });

  it("leaves the leftmost block open when every one was left empty, and freezes none beside Salt the Ice", () => {
    const f = fight(["freezethaw"]), s = asShown(f).next;
    expect(ice(s)).toEqual([1, 2, 3, 4]);
    const still = asShown(after(f, s, [])).next;
    expect([ice(still), cracks(still)]).toEqual([[0], [12]]);
    const salted = asShown(after(f, s, ["salt"])).next;
    expect([ice(salted), cracks(salted)]).toEqual([[], [12]]);
  });
});
