// Burn That Bridge (2026-12-24): till her next turn no hit reaches her, each foe that tries is hit once, and the block is
// gone for the fight. Every turn is held to what the page was given before it (helpers/foe-fight.ts `asShown`).

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { step } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { rowView } from "../../mechanics/course/data.ts";
import { closedUp } from "../../mechanics/course/foes/gaps.ts";
import { drawLength } from "../../mechanics/course/foes/holds.ts";
import { preview } from "../../mechanics/course/forecast.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import { fitsBeside } from "../../mechanics/course/row.ts";
import { magnitudeAt } from "../../mechanics/course/tiers.ts";
import { COURSE_TUNING } from "../../mechanics/course/tuning.ts";
import { courseValue } from "../../mechanics/course/value.ts";
import { cardText } from "../../mechanics/course/words.ts";
import type { CourseState } from "../../mechanics/types.ts";
import { courseIn, read } from "../helpers/course-fixture.ts";
import type { FoeFight, FoePut, Row, Thing } from "../helpers/foe-fight.ts";
import { asShown, foeFight, nextTurn, stateOfFoe } from "../helpers/foe-fight.ts";

const M = (tier: number): number => magnitudeAt(COURSE_TUNING, tier);
const BRIDGE = 2 * M(1);
const bridge = (tier: number): Thing => ({ kind: "bridge", tier });
/** Three of the caves' noon men, one of whom strikes twice. */
const STRIKES: FoePut = { key: "noonman", move: "Strike", hp: 4000, full: 4000 }, TWICE: FoePut = { ...STRIKES, move: "Two Blows" };
const ROLL: FoePut = { key: "pebble", move: "Roll", hp: 4000, full: 4000 };

/** A wall of 10, which the Work raises to 15. */
const WALL = { stands: { kind: "wall", health: 10 } } as const;
/** What stands after a turn, each thing's block from 1 and its health, and how long the row is. */
const stands = (s: GameState) => courseIn(s, game).built.map((b) => [b.at + 1, b.health]);
const len = (s: GameState): number => courseIn(s, game).len;
const hand = (s: GameState): number => read(s, game).enc.piles.hand.length;
/** Why a row is refused, or null. */
const why = (f: FoeFight, payload = f.payload): string | null => ((r) => (r.ok || r.rejected.reason !== "illegal" ? null : (r.rejected.why ?? "")))(step(f.game, f.s, { t: "endTurn", payload }));

describe("Burn That Bridge", () => {
  it("no hit reaches her, each foe that tries is hit once, at every level, and what stood right of the block has moved up", () => {
    for (const tier of [0, 1, 2, 3, 4]) {
      const f = foeFight([STRIKES, TWICE], ["brace", bridge(tier), WALL, null, { stands: "cairn" }]);
      const t = asShown(f);
      expect([tier, t.lost, t.hits]).toEqual([tier, 0, f.foes.map((uid) => [uid, 2 * M(tier)])]);
      expect([len(t.next), stands(t.next)]).toEqual([4, [[2, 15], [4, 0]]]);
      // Her draw counts the block still.
      expect([drawLength(courseIn(t.next, game)), hand(t.next)]).toEqual([5, hand(asShown(foeFight([STRIKES, TWICE], ["brace", null, WALL, null, { stands: "cairn" }])).next)]);
    }
    expect([1, 2, 3, 4].map((tier) => cardText(game, game.content.cards[kindId("bridge")]!, tier))).toEqual([10, 16, 24, 48].map((n) => `This block is gone for the fight. No hit reaches you this turn, and foes that try take ${n}.`));
  });

  it("holds for that turn alone, and the block does not come back", () => {
    const f = foeFight([STRIKES], [null, "bridge"]), one = asShown(f);
    const two = asShown(nextTurn(f, one.next, [null, null, null, null]));
    expect([one.lost, two.lost > 0, len(one.next), len(two.next), two.hits]).toEqual([0, true, 4, 4, []]);
  });

  it("with Swing Through before it, or two of them, each foe is hit twice; Swing Through burns one block", () => {
    const swing = foeFight([STRIKES], ["swing", "bridge", null]), again = asShown(swing);
    expect([again.hits, len(again.next)]).toEqual([[[swing.foes[0], BRIDGE], [swing.foes[0], BRIDGE]], 4]);
    const two = foeFight([STRIKES], ["bridge", null, "bridge", WALL, null]), both = asShown(two);
    expect([both.hits, len(both.next), stands(both.next)]).toEqual([[[two.foes[0], BRIDGE], [two.foes[0], BRIDGE]], 3, [[2, 15]]]);
  });

  it("no hit reaches a wall either, so Bounce Back and Is That All? do nothing beside it", () => {
    const f = foeFight([STRIKES], [{ stands: "buttress" }, "isthatall", "bridge", WALL, null]), t = asShown(f);
    expect([t.lost, t.hits, stands(t.next)]).toEqual([0, [[f.foes[0], BRIDGE]], [[1, 0], [3, 15]]]);
  });

  it("a snap in her Work falls into it once it has burnt, and not before", () => {
    const dam: FoePut = { key: "dam", move: "Snarl", hp: 4000, full: 4000 };
    const after = asShown(foeFight([dam], ["bridge", "chisel", "chisel"]));
    expect([after.lost, after.hits.map(([, n]) => n).filter((n) => n === BRIDGE).length]).toEqual([0, 1]);
    expect(asShown(foeFight([dam], ["chisel", "bridge", null])).lost).toBe(4);
  });

  it("the Stone Hound bites in her Work, so the block has to burn before the one it stands over", () => {
    const hound: FoePut = { key: "hound", hp: 4000, full: 4000 };
    expect(asShown(foeFight([hound], [null, "bridge", null, null])).lost).toBe(0);
    expect(asShown(foeFight([hound], [null, null, null, "bridge"])).lost).toBeGreaterThan(0);
  });

  it("a foe that fells itself on it does no more, and one that only guards leaves the block burnt for nothing", () => {
    const f = foeFight([{ ...TWICE, hp: BRIDGE }, STRIKES], ["bridge"]), t = asShown(f);
    expect([t.lost, t.hits.length, read(t.next, game).enc.enemies.map((e) => e.uid as number)]).toEqual([0, 2, [f.foes[1]]]);
    const quiet = asShown(foeFight([{ key: "hod", move: "Shore Up", hp: 4000, full: 4000 }], ["bridge", null, null, null, null]));
    expect([quiet.hits, len(quiet.next)]).toEqual([[], 4]);
  });

  it("the Guard nobody took is all left to hit with", () => {
    const f = foeFight([STRIKES], ["getbehind", "bridge"]), t = asShown(f);
    expect(t.hits).toEqual([[f.foes[0], BRIDGE], [f.foes[0], M(1)]]);
  });

  it("what lies on the blocks moves with them, and a mark a foe has set stays where it is", () => {
    const lies = (c: CourseState) => [c.stones, c.sand, c.rime];
    const f = foeFight([ROLL], ["bridge", null, null, null, null], { before: (_, c) => void Object.assign(c, { stones: { 1: 99, 0: 99 }, sand: { 3: 1 } }) });
    // Its own block holds a stone: a card that digs none is spent on it, and nothing burns.
    const spent = asShown(f);
    expect([len(spent.next), spent.lost > 0]).toEqual([5, true]);
    const g = foeFight([ROLL], [null, "bridge", null, null, null], { before: (_, c) => void Object.assign(c, { stones: { 0: 99, 4: 99 } }) }), t = asShown(g);
    expect([lies(courseIn(t.next, game))[0], stateOfFoe(t.next, g.foes[0]!)?.at]).toEqual([{ 0: 99, 3: 99 }, 3]);
    const c = { ...courseIn(g.s, game), len: 5, built: [], stones: { 4: 99 }, sand: { 0: 1, 1: 2, 3: 1 }, rime: { n: 2, until: 9, at: [1, 4] }, row: { gaps: [{ card: 1, block: 1, size: 0, hit: [] }] } } as unknown as CourseState;
    expect(lies(closedUp(c))).toEqual([{ 3: 99 }, { 0: 1, 2: 1 }, { n: 1, until: 9, at: [3] }]);
    // The course itself is as it was: only her next turn closes it.
    expect([c.len, closedUp(c).len, closedUp(closedUp(c)).len]).toEqual([5, 4, 4]);
  });

  it("the Hod-carrier lays no stone on a block that has burnt, and the Toad's gas goes with its blocks", () => {
    const f = foeFight([{ key: "hod", move: "Tip the Hod", hp: 4000, full: 4000 }], [null, "bridge", null, null, null]);
    expect(Object.keys(courseIn(asShown(f).next, game).stones ?? {})).toEqual(["0", "1", "2", "3"]);
    const toad = foeFight([{ key: "toad", hp: 4000, full: 4000 }], [null, "bridge", null, null, null]), t = asShown(toad);
    expect([stateOfFoe(toad.s, toad.foes[0]!)?.gas, stateOfFoe(t.next, toad.foes[0]!)?.gas]).toEqual([[4], [2, 3]]);
  });

  it("the Adder keeps all its health: its piece over the block goes into the next", () => {
    const f = foeFight([{ key: "adder", move: "Bite" }], [null, "bridge", null, null, null]), before = stateOfFoe(f.s, f.foes[0]!)!.pieces!;
    const t = asShown(f), after = stateOfFoe(t.next, f.foes[0]!)!.pieces!;
    expect([before.length, after.length]).toEqual([5, 4]);
    expect(after.reduce((a, n) => a + n, 0)).toBe(read(t.next, game).enc.enemies[0]!.hp);
  });

  it("the row never goes below three blocks, by one of them or by two", () => {
    const three = foeFight([STRIKES], ["bridge", null, null], { len: 3 });
    expect(why(three)).toBe("your row needs these three");
    const v = rowView(read(three.s, game), courseIn(three.s, game));
    expect(fitsBeside(v, [], v.hand.find((h) => h.burns === true)!)).toEqual([]);
    const four = foeFight([STRIKES], ["bridge", "bridge", null, null], { len: 4 });
    expect([why(four), why(four, `${four.uids[0]}@0`)]).toEqual(["your row needs these three", null]);
    expect(why(foeFight([STRIKES], ["bridge", "bridge", null, null, null]))).toBeNull();
    // Without it a row of three is as good as any.
    expect(why(foeFight([STRIKES], ["brace", null, null], { len: 3 }))).toBeNull();
  });

  it("the test player prices the block as gone at once", () => {
    const f = foeFight([STRIKES], [null, "bridge"]), es = read(preview(f.game, f.s, f.payload)!.after, game), c = courseIn(es.state, game);
    expect([c.len, closedUp(c).len]).toEqual([5, 4]);
    expect(courseValue(es, c)).toBeLessThan(courseValue(es, { ...c, row: {} } as CourseState));
  });
});
