// The King's Miner's question (mechanics/course/foes/household.ts; 2026-12-22): "He lays his pick on your course. It
// strikes you in your Work, and what raises your cards raises it." Each turn is played as it was shown (`asShown`).

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { changeStacks, observe, relicId } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { act3FightId } from "../content/act3/fights.ts";
import { RISE } from "../content/statuses.ts";
import { game } from "../content/index.ts";
import { rowView } from "../mechanics/course/data.ts";
import { hasOf } from "../mechanics/course/foes/index.ts";
import { KEEP, keepsakeId } from "../mechanics/course/keepsakes.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import type { CourseView } from "../mechanics/course/words.ts";
import { NOISE } from "../mechanics/types.ts";
import { courseIn, edit, read } from "./helpers/course-fixture.ts";
import type { FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight, headOf, press, stateOfFoe } from "./helpers/foe-fight.ts";

const MINER = { key: "household" } as const;
const fight = (row: Row, opts: { readonly hard?: boolean; readonly foes?: readonly FoePut[] } = {}) => foeFight(opts.foes ?? [MINER], row, { hard: opts.hard !== false, len: 6 });
type Said = { readonly signs: readonly { readonly kind: string; readonly on: object; readonly n?: number }[] };
/** The row as given in the Old Country, where he digs under a wall on her second turn and on her fourth. */
const hall = (row: Row, turn = 2, foes: readonly FoePut[] = [MINER]) =>
  foeFight(foes, row, { hard: true, len: 6, lit: true, before: (es, c) => { es.enc.turn = turn; Object.assign(c, { place: "hall" }); } });
const picks = (t: Said) => t.signs.filter((s) => s.kind === "pick").map((s) => [(s.on as { block: number }).block + 1, s.n]);

describe("the King's Miner lays his pick on her course", () => {
  it("on block 4 as the fight opens, then on block 3, then on block 5, by turns; no card is laid there, and it is all he does that turn", () => {
    let f = fight([]);
    for (const [turn, block] of [[1, 4], [2, 3], [3, 5]] as const) {
      expect(stateOfFoe(f.s, f.foes[0]!)?.at, `turn ${turn}`).toBe(block - 1);
      expect(rowView(read(f.s, game), courseIn(f.s, game)).free.map((free, b) => (free ? 0 : b + 1)).filter(Boolean)).toEqual([block]);
      expect(headOf(f, f.foes[0]!, "")).toMatchObject({ name: "Pick", nothing: null, text: turn < 2 ? "Pick 18" : "Pick 18 (half of it from behind)" });
      const t = asShown({ ...f, payload: "" });
      expect([picks(t), t.lost]).toEqual([[[block, 18]], 18]);
      f = { ...f, s: t.next, payload: "" };
    }
  });

  // Regression (2026-12-22): the block was drawn in ice and called frozen, as any block no card could be laid on was.
  it("the block his pick lies in is shut, not frozen", () => {
    const v = observe(game, fight([]).s).screen;
    const { blocks } = (v.view === "encounter" ? v.mech!["course"] : null) as unknown as CourseView;
    expect(blocks.map((b) => [b.shut, b.rime])).toEqual([0, 1, 2, 3, 4, 5].map((i) => [i === 3 ? "King's Miner" : undefined, false]));
  });

  it.each([
    ["nothing before it", [], 12, 18],
    ["a Cairn on block 1", ["cairn"], 16, 24],
    ["a Chisel on block 3", [null, null, "chisel"], 16, 24],
    ["a bluesilver Muffle on block 3, past the most it can be", [null, null, { kind: "muffle", tier: 4 }, null], 28, 30],
    ["a Cairn on block 5, after it", [null, null, null, null, "cairn"], 12, 18],
    ["an Anvil on block 1, which lifts edges", ["anvil"], 20, 30],
  ] as const)("what raises a card there raises it: %s", (_say, row, regular, hard) => {
    const cells = (row as Row).filter((c, i) => !(i === 3 && c === null));
    // The fourth block is his: the row goes on after it.
    const laid = row.length > 4 ? (row as Row) : cells;
    for (const [on, n] of [[false, regular], [true, hard]] as const) {
      const t = asShown(fight(laid, { hard: on }));
      expect(picks(t)).toEqual([[4, n]]);
      expect(t.lost).toBe(n);
      expect(headOf(fight(laid, { hard: on }))?.text).toBe(`Pick ${n}`);
    }
  });

  it("a word that has the next card fire twice has it fire twice, and a Temper raises it and does not count it", () => {
    const swing = asShown(fight([null, null, "swing"], { hard: false }));
    expect([picks(swing), swing.lost]).toEqual([[[4, 24]], 24]);
    const row = [{ stands: "temper" }, "pick"] as const;
    const t = asShown(fight(row));
    const lift = (next: typeof t.next): number => courseIn(next, game).built[0]!.n;
    expect(lift(t.next), "as with no Miner there").toBe(lift(press(fight(row, { foes: [{ key: "tender" }] })).next));
    expect(picks(t)).toEqual([[4, Math.min(30, 18 + 6 * lift(t.next))]]); // 30 is the most his pick can be
  });

  // Regression (2026-12-22): fired twice at its most each time it was 80, and killed from full health on turn 1.
  it("the most it can be is the whole Work's, however often it fires: Double Shift with an Anvil before it, and his Rise in it", () => {
    for (const [on, most] of [[false, 30], [true, 30]] as const) {
      const f = fight(["anvil", "doubleshift"], { hard: on });
      const t = asShown(f);
      expect([picks(t), t.lost, headOf(f)?.text]).toEqual([[[4, most]], most, `Pick ${most}`]);
      const risen = edit(f.s, (es) => void changeStacks(es, { unit: "enemy", uid: es.enc.enemies[0]!.uid }, RISE, 5), game);
      expect(asShown({ ...f, s: risen }).lost).toBe(most);
    }
  });

  it("Guard and walls before it meet it, and his Rise is in the most it can be", () => {
    expect(asShown(fight([{ kind: "brace", tier: 4 }])).lost).toBe(0);
    expect(asShown(fight([{ kind: "wall", tier: 4 }])).lost).toBe(0);
    const risen = (row: Row) => {
      const f = fight(row);
      return asShown({ ...f, s: edit(f.s, (es) => void changeStacks(es, { unit: "enemy", uid: es.enc.enemies[0]!.uid }, RISE, 5), game) });
    };
    expect(picks(risen([]))).toEqual([[4, 23]]);
    expect(picks(risen([null, null, { kind: "muffle", tier: 4 }]))).toEqual([[4, 30]]);
  });

  // Regression (2026-12-24): with his Rise past the most his pick struck for nothing, turn after turn, and his sign said
  // the Rise: 255, 511, 1023. Whoever only protected herself stood before the last of The Miners for ever.
  it("with his Rise past the most it can be it strikes for the most, and his sign says that number", () => {
    for (const [on, from] of [[false, 12], [true, 18]] as const)
      for (const rise of [30 - from - 1, 30 - from, 29, 30, 31, 255]) {
        const f = foeFight([MINER], [], { hard: on, len: 6, before: (es) => void changeStacks(es, { unit: "enemy", uid: es.enc.enemies[0]!.uid }, RISE, rise) });
        const n = Math.min(30, from + rise), t = asShown(f);
        expect([headOf(f)?.text, picks(t), t.lost], `Rise ${rise}`).toEqual([`Pick ${n}`, [[4, n]], n]);
      }
  });

  // Regression (2026-12-24): nine cards that make walls and Guard held 30 a turn, and the fight at The Miners had no end on Regular.
  it("on Regular the most it can be grows by the dark's own steps once it has drawn in, and on Hard it stays", () => {
    for (const [still, most] of [[5, 30], [6, 31], [7, 33], [8, 37], [9, 45]] as const)
      for (const hard of [false, true]) {
        const f = foeFight([MINER], [], { hard, len: 6, before: (es) => {
          (es.enc.mech![NOISE] as { still?: number }).still = still;
          changeStacks(es, { unit: "enemy", uid: es.enc.enemies[0]!.uid }, RISE, 255);
        } });
        const n = hard ? 30 : most, t = asShown(f);
        expect([headOf(f)?.text, picks(t), t.lost], `${still} Works`).toEqual([`Pick ${n}`, [[4, n]], n]);
      }
  });

  // Regression (2026-12-24): a Hard Hat took 3 off his sign and nothing off his blow, and so did a Pocket Mirror.
  it("a keepsake that makes a foe's hit smaller makes his smaller by as much as his sign says, at the most it can be too", () => {
    for (const [rise, plain] of [[0, 18], [255, 30]] as const) {
      const f = foeFight([MINER], [], { hard: true, len: 6, lit: true, before: (es) => {
        es.run.relics.push(relicId(keepsakeId("hardhat")));
        if (rise > 0) changeStacks(es, { unit: "enemy", uid: es.enc.enemies[0]!.uid }, RISE, rise);
      } });
      const n = plain - KEEP.hardhat.every, t = asShown(f);
      expect([headOf(f)?.text, picks(t), t.lost]).toEqual([`Pick ${n}`, [[4, n]], n]);
    }
  });

  it("felled or stilled before the Work comes to it, it does not fire, and the Miner behind makes his own move until he is the first", () => {
    const f = fight(["pick"], { foes: [{ ...MINER, hp: 1 }, { ...MINER, move: "Two Blows" }] });
    const t = asShown(f);
    expect([picks(t), t.lost]).toEqual([[], 20]);
    expect(stateOfFoe(t.next, f.foes[1]!)?.at, "he lays it for the next turn").toBe(2);
    const still = asShown(fight([], { foes: [{ ...MINER, stilled: true }] }));
    expect([picks(still), still.lost]).toEqual([[], 0]);
  });

  it("where his block is not free he takes the nearest that is, the one further right of two as near, and with none he makes his own move", () => {
    const on = (...built: readonly number[]) => {
      const row = Array.from({ length: 6 }, (_, b) => (built.includes(b + 1) ? { stands: "wall" as const } : null));
      const f = fight(row);
      return { f, at: stateOfFoe(f.s, f.foes[0]!)?.at };
    };
    expect(on(4).at).toBe(4);
    expect(on(4, 5).at).toBe(2);
    const full = on(1, 2, 3, 4, 5, 6);
    expect(full.at).toBeUndefined();
    expect(headOf(full.f)?.name).toBe("Strike");
  });

  // 2026-12-22, asked for Act 3's rooms that cost nothing: "one thing its foes do that changes what she lays on turn two or three".
  describe("in the Old Country he digs under a wall of hers on her second turn and on her fourth, and on no other", () => {
    const thick = { stands: { kind: "wall", tier: 4, health: 60 } } as const, thin = { stands: { kind: "wall", health: 9 } } as const;
    const his = (f: ReturnType<typeof hall>) => { const me = stateOfFoe(f.s, f.foes[0]!); return [me?.at, me?.mines]; };

    it("under the thickest, which does not meet his pick; her Guard and every other wall do", () => {
      const f = hall([null, thick]);
      expect(his(f)).toEqual([1, f.uids[1]]);
      const c = courseIn(f.s, game);
      expect([hasOf(read(f.s, game), c, f.foes[0]!), rowView(read(f.s, game), c).free]).toEqual(["His pick is under your Drystone Wall+++, which does not meet it.", [true, false, true, true, true, true]]);
      const t = asShown(f);
      expect([picks(t), t.lost, courseIn(t.next, game).built.map((b) => b.health >= 60)]).toEqual([[[2, 18]], 18, [true]]);
      expect(asShown(hall([{ kind: "brace", tier: 4 }, thick])).lost, "Guard laid before it").toBe(0);
      expect(asShown(hall([null, thick, thin])).lost, "a thin wall beside it").toBe(9);
    });

    it("the turn before he says so, and on every other turn he lays it on a free block, which every wall meets, but for what comes from behind her", () => {
      let f = hall([null, thick], 1);
      for (const [turn, at, mines] of [[1, 3, "next"], [2, 1, f.uids[1]], [3, 4, "next"], [4, 1, f.uids[1]], [5, 2, undefined], [6, 4, undefined]] as const) {
        expect(his(f), `turn ${turn}`).toEqual([at, mines]);
        if (mines === "next") expect(hasOf(read(f.s, game), courseIn(f.s, game), f.foes[0]!)).toBe("Next turn he digs under your thickest wall.");
        const t = asShown({ ...f, payload: "" });
        expect(t.lost, `turn ${turn}`).toBe(typeof mines === "number" ? 18 : turn < 3 ? 0 : 9);
        f = { ...f, s: t.next, payload: "" };
      }
    });

    it("where two open a fight he lays none on turns 2 and 4, says nothing of it before, and makes his move; with one of them down he digs", () => {
      const two = [MINER, MINER] as const;
      let f = hall([null, thick], 1, two);
      for (const [turn, at, move] of [[1, 3, "household_4"], [2, undefined, "household_2"], [3, 4, "household_4"], [4, undefined, "household_1"]] as const) {
        expect([his(f), read(f.s, game).enc.enemies[0]!.intent!.action], `turn ${turn}`).toEqual([[at, undefined], move]);
        const t = asShown({ ...f, payload: "" });
        expect(picks(t).length, `turn ${turn}`).toBe(at === undefined ? 0 : 1);
        f = { ...f, s: t.next, payload: "" };
      }
      const one = hall([null, thick, "pick"], 1, [MINER, { ...MINER, hp: 1 }]);
      const next = press({ ...one, s: edit(one.s, (es) => void (es.enc.enemies = es.enc.enemies.slice(0, 1)), game) }).next;
      expect(his({ ...one, s: next })).toEqual([1, one.uids[1]]);
    });

    it("of two as thick the one further right; with none standing, block 3", () => {
      const two = hall([thick, null, thick]);
      expect(his(two)).toEqual([2, two.uids[2]]);
      expect([his(hall([])), his(hall(["cairn"]))]).toEqual([[2, undefined], [2, undefined]]);
    });

    it("felled before the Work comes to it, he strikes nothing; and in the caves he digs under none", () => {
      expect(picks(asShown(hall(["pick", null, thick], 2, [{ ...MINER, hp: 1 }, { key: "tender", stilled: true }])))).toEqual([]);
      expect(asShown(foeFight([MINER], [null, thick], { hard: true, len: 6, before: (es) => void (es.enc.turn = 2) })).lost, "what comes from behind her, and nothing from under the wall").toBe(9);
    });
  });

  it("a fight saved before he had one gives him his pick as the next turn starts", () => {
    const f = fight([]);
    const old = edit(f.s, (_es, c) => void delete c.foes, game);
    expect(stateOfFoe(press({ ...f, s: old }).next, f.foes[0]!)?.at).toBe(2);
  });

  it("two who come in together open apart, the second in the Menders' Yard on Close Ranks, and in the dark his pick shows and the moves of those behind him do not", () => {
    const s = encounterState(game, { caseId: act3FightId(18), difficulty: "hard", soured: false, deck: [{ card: kindId("lamp"), upgraded: false }], relics: [], flags: [], hp: 70 }, 7);
    const line = (x: GameState) => {
      const o = observe(game, x).screen;
      if (o.view !== "encounter") throw new Error("the fight is over");
      return o.enemies.map((e) => [e.intentHidden === true ? null : e.intent?.name, e.moves?.instead ?? null, e.moves?.next]);
    };
    expect(line(s)).toEqual([["Pick", "Pick", undefined], [null, null, 2], [null, null, 0]]);
    const lit = press({ ...fight(["lamp"], { foes: [MINER, MINER, { key: "tender" }] }), s }).next;
    // Then one more of them comes in, as Hard has it (content/second.ts).
    expect(line(lit)).toEqual([["Two Blows", null, 1], ["Strike", null, 0], ["Hammer", null, 1], ["Strike", null, 0]]);
  });
});
