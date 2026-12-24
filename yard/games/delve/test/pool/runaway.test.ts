// Runaway Cart (2026-12-24): each turn it rolls to the next free block, and off the end it hits every foe for each block it
// went. Every turn is held to what the page was given before it (helpers/foe-fight.ts `asShown`), the Works it says are left too.

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { foesTurn, preview } from "../../mechanics/course/forecast.ts";
import { rollsTo } from "../../mechanics/course/ops/roll.ts";
import { kindId } from "../../mechanics/course/kinds.ts";
import { magnitudeAt } from "../../mechanics/course/tiers.ts";
import { COURSE_TUNING } from "../../mechanics/course/tuning.ts";
import { cardText } from "../../mechanics/course/words.ts";
import { courseIn, read } from "../helpers/course-fixture.ts";
import type { FoeFight, FoePut, Row, Thing } from "../helpers/foe-fight.ts";
import { asShown, foeFight, nextTurn } from "../helpers/foe-fight.ts";

const PER = (tier: number): number => 2 * magnitudeAt(COURSE_TUNING, tier);
const cart = (tier: number): Thing => ({ kind: "runaway", tier });
const CART = { stands: "runaway" } as const, CAIRN = { stands: "cairn" } as const, WALL = { stands: "wall" } as const;
const FOE: FoePut = { key: "noonman", move: "Strike", hp: 4000, full: 4000 };
const FOES = [FOE, FOE];
/** The block the cart stands on, from 1, and how far it has gone; null once it is gone. */
const lies = (s: GameState) => ((b) => (b === undefined ? null : [b.at + 1, b.n]))(courseIn(s, game).built.find((x) => x.card === kindId("runaway")));
/** What the page is given of it before Work: the Works after this one until it is off, and what it hits for then. */
const told = (f: FoeFight) => foesTurn(f.game, f.s, f.payload, preview(f.game, f.s, f.payload)!.after).rolls.map((r) => [r.works, r.hits]);
const every = (f: FoeFight, n: number) => f.foes.map((uid) => [uid, n]);
const fight = (row: Row, opts: Parameters<typeof foeFight>[2] = {}): FoeFight => foeFight(FOES, row, opts);

describe("Runaway Cart", () => {
  it("says how it goes and what it hits for, at every level", () => {
    expect([1, 2, 3, 4].map((tier) => cardText(game, game.content.cards[kindId("runaway")]!, tier))).toEqual([10, 16, 24, 48].map((n) => `Each turn it rolls to the next free block. Off the end, it hits every foe for ${n} per block it rolled.`));
  });

  it("goes a block on each turn, and off the end of five hits every foe for five", () => {
    let f = fight(["runaway", null, null, null, null]);
    for (const [k, at] of [2, 3, 4, 5].entries()) {
      expect(told(f)).toEqual([[4 - k, 5 * PER(1)]]);
      const t = asShown(f);
      expect([lies(t.next), t.hits]).toEqual([[at, k + 1], []]);
      // Her health is what it was, or she would not see the end.
      f = nextTurn(f, { ...t.next, run: { ...t.next.run, hp: 70 } }, [null, null, null, null, null]);
    }
    const last = asShown(f);
    expect([lies(last.next), last.hits]).toEqual([null, every(f, 5 * PER(1))]);
    // It waits on no pile of what is gone: it is drawn again.
    expect(read(last.next, game).enc.piles.exhausted).toEqual([]);
  });

  it("leaves the last block in the turn it is laid there, at every level", () => {
    for (const tier of [0, 1, 2, 3, 4]) {
      const f = fight([null, null, null, null, cart(tier)]), t = asShown(f);
      expect([tier, lies(t.next), t.hits]).toEqual([tier, null, every(f, PER(tier))]);
    }
  });

  it("jumps what stands, and what it jumped counts; the cards laid with it are off their blocks by then", () => {
    const f = fight(["runaway", CAIRN, WALL, CAIRN, WALL]), t = asShown(f);
    expect([lies(t.next), t.hits]).toEqual([null, every(f, 5 * PER(1))]);
    expect(lies(asShown(fight(["runaway", "brace", WALL, "brace", null])).next)).toEqual([2, 1]);
    expect(lies(asShown(fight(["runaway", "cairn", WALL, "brace", null])).next)).toEqual([4, 3]);
  });

  it("jumps a stone, frost, a gap and a block a foe holds", () => {
    const over = fight(["runaway", null, null, null, null], { before: (es, c) => void Object.assign(c, { stones: { 1: 99 }, rime: { n: 1, until: es.enc.turn, at: [2] } }) });
    expect(told(over)).toEqual([[2, 5 * PER(1)]]);
    expect(lies(asShown(over).next)).toEqual([4, 3]);
    // What the frost says without naming its blocks lies on the last ones nothing stands on.
    expect(asShown(fight([null, null, "runaway", null, WALL], { before: (es, c) => void Object.assign(c, { rime: { n: 1, until: es.enc.turn } }) })).hits.length).toBe(2);
    const c = courseIn(fight([CART, null, null, null, null]).s, game);
    expect([rollsTo(c, 0, new Set([1, 2])), rollsTo(c, 0, new Set([1, 2, 3, 4]))]).toEqual([3, null]);
    // A burnt block is jumped, and closing up takes the cart back one and nothing off what it went.
    const burnt = fight(["runaway", "bridge", null, null, null]);
    expect(told(burnt)).toEqual([[3, 5 * PER(1)]]);
    expect(lies(asShown(burnt).next)).toEqual([2, 2]);
  });

  it("hits at the level it leaves with", () => {
    const f = fight([CAIRN, null, null, null, CART]);
    expect(asShown(f).hits).toEqual(every(f, PER(2)));
    expect(told(fight([CAIRN, "runaway", null, null, null]))).toEqual([[3, 4 * PER(2)]]);
    // What lifts it this turn alone is no part of what it will hit for.
    expect(told(fight(["chisel", "runaway", null, null, null]))).toEqual([[3, 4 * PER(1)]]);
  });

  it("rolls again with each more go of it, and One Last Job throws it down only where it still stands", () => {
    const shift = fight(["longshift", CART, null, null, null]);
    expect(lies(asShown(shift).next)).toEqual([4, 2]);
    const f = fight([CART, null, null, null, null, "brace"], { len: 6 });
    const job = nextTurn(f, f.s, ["lastjob", null, null, null, null, null]), t = asShown(job);
    expect([lies(t.next), t.hits]).toEqual([null, []]);
    const near = fight([null, null, null, CART, null]), off = asShown(nextTurn(near, near.s, [null, null, null, "lastjob", null]));
    expect([lies(off.next), off.hits]).toEqual([null, every(near, 2 * PER(1))]);
  });

  it("the Mason's push is a block it goes, and off the end it hits him too", () => {
    const MASON: FoePut = { key: "maren", move: "Spear", hp: 4000, full: 4000 };
    const f = foeFight([MASON, FOE], [null, null, CART, null, null]), t = asShown(f);
    expect([lies(t.next), t.hits]).toEqual([[5, 2], []]);
    const end = foeFight([MASON, FOE], [null, null, null, CART, null]);
    expect(told(end)).toEqual([[0, 2 * PER(1)]]);
    const gone = asShown(end);
    expect([lies(gone.next), gone.hits]).toEqual([null, every(end, 2 * PER(1))]);
  });

  it("goes further on a longer course, and lies still under a foe's shield", () => {
    const f = fight(["prop", null, null, "runaway", null]);
    expect(told(f)).toEqual([[2, 3 * PER(1)]]);
    expect(lies(asShown(f).next)).toEqual([5, 1]);
  });
});
