// The King and his Hall Miners (mechanics/course/foes/stowe.ts, hallminer.ts; 2026-12-22): "Each turn he takes the card
// that hurt most, and its block. A Hall Miner carries them off." Each turn is played as it was shown (`asShown`).

import { describe, expect, it } from "vitest";
import type { CardUid, EncSim, GameState } from "../../../packages/core/src/index.ts";
import { toHandOrDiscard } from "../../../packages/core/src/index.ts";
import { KING as NUMBERS } from "../content/act3/index.ts";
import { game } from "../content/index.ts";
import { KIT } from "../content/kit.ts";
import { CRACKS } from "../content/statuses.ts";
import type { CourseState } from "../mechanics/types.ts";
import { courseIn, edit, read } from "./helpers/course-fixture.ts";
import type { FoeFight, FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight, press, stateOfFoe } from "./helpers/foe-fight.ts";

const MINER = "hallminer";
const KING: FoePut = { key: "stowe" };
const RANK: readonly FoePut[] = [{ key: MINER, move: "Strike" }, { key: MINER, move: "Close Ranks" }];
const KING_PARTS = NUMBERS.parts;
type Opts = { readonly foes?: readonly FoePut[]; readonly len?: number; readonly hard?: boolean; readonly before?: (es: EncSim, c: CourseState) => void };
const fight = (row: Row, o: Opts = {}): FoeFight => foeFight(o.foes ?? [...RANK, KING], row, { len: 6, hard: true, ...o });
const uid = (f: FoeFight, i: number): number => f.uids[i] as number;
/** What the foes hold as the next turn starts, by their place at the start: the cards and the blocks. */
const held = (s: GameState, f: FoeFight, i: number) => {
  const me = stateOfFoe(s, f.foes[i]!);
  return [me?.holds ?? [], me?.n ?? 0];
};
const keys = (s: GameState): string[] => read(s, game).enc.enemies.map((e) => e.enemy.replace("delve_", ""));
const hand = (s: GameState): number[] => read(s, game).enc.piles.hand.map((h) => h.uid);
/** Wren with health for many turns. */
const tough = (es: EncSim): void => void (es.run.hp = es.run.maxHp = 500);
/** Both of his rank with something in their arms already. */
const laden = (_es: EncSim, c: CourseState): void => void Object.values(c.foes!).filter((me) => me.ask === MINER).forEach((me) => (me.n = 1));

describe("the King takes the card that hurt most, and its block", () => {
  // His opening Call the Rows, the first by that name, has no blow (2026-12-22).
  it.each([[false, 980, [0, 38, 10, 26], 80, 14], [true, 2706, [0, 48, 14, 38], 171, 20]] as const)("on Hard %s: %i health and blows of %j; his Hall Miners %i and %i", (hard, hp, blows, minerHp, strike) => {
    const f = fight([], { hard });
    expect(read(f.s, game).enc.enemies.map((e) => e.hp)).toEqual([minerHp, minerHp, hp]);
    expect(["Call the Rows", "The Great Blow", "Stand in the Dark", "Blow"].map((move) => asShown(fight([], { hard, foes: [{ ...KING, move }] })).lost)).toEqual(blows);
    expect(asShown(fight([], { hard, foes: [RANK[0]!, { ...KING, stilled: true }] })).lost).toBe(strike);
  });

  // The design's own fight 22, turn 1.
  it("the Pick that hurt most and block 5: the course closes up to five, two of them free, and he holds both; her draw stays as it was", () => {
    const f = fight([{ kind: "cairn", tier: 2 }, { kind: "capstone", tier: 2 }, { kind: "wall", tier: 2 }, { kind: "chisel", tier: 2 }, { kind: "pick", tier: 3 }, "lamp"]);
    const turn = asShown(f);
    expect(turn.hits.reduce((n, [, amount]) => n + amount, 0)).toBe(72);
    expect(turn.signs).toEqual([
      { foe: f.foes[2], kind: "takes", on: { card: uid(f, 4) } },
      { foe: f.foes[2], kind: "takes", on: { block: 4 } },
    ]);
    const c = courseIn(turn.next, game);
    expect([c.len, c.built.filter((b) => b.at >= 0).map((b) => b.at)]).toEqual([5, [0, 1, 2]]);
    expect([held(turn.next, f, 0), held(turn.next, f, 2)]).toEqual([[[], 0], [[uid(f, 4)], 1]]);
    expect(hand(turn.next)).not.toContain(uid(f, 4));
    // Two more than the four blocks the course had, not the three it has.
    expect(hand(asShown(fight(["pick"], { len: 4 })).next)).toHaveLength(6);
  });

  it("a small striker laid as bait is what he takes, and of two alike the one further right; what stands to its right moves one block left", () => {
    const bait = fight([{ kind: "turf", tier: 3 }, null, null, null, null, { kind: "chisel", tier: 2 }]);
    expect([held(press(bait).next, bait, 2), courseIn(press(bait).next, game).len]).toEqual([[[uid(bait, 5)], 1], 5]);
    const two = fight(["pick", "pick", null, { stands: "cairn" }]);
    const turn = asShown(two);
    expect(held(turn.next, two, 2)).toEqual([[uid(two, 1)], 1]);
    expect(courseIn(turn.next, game).built.map((b) => b.at)).toEqual([2]);
  });

  it("with no harm done he takes the standing thing furthest right, and with nothing standing nothing", () => {
    const f = fight([{ stands: "cairn" }, null, { stands: "cairn" }, "brace"]);
    expect(held(asShown(f).next, f, 2)).toEqual([[uid(f, 2)], 1]);
    const none = fight(["brace"]);
    expect(asShown(none).signs).toEqual([]);
  });

  it("Cracks count for the card that laid them, so of a small strike and a Feather and Plug he takes the plug", () => {
    const f = fight([{ kind: "featherplug", tier: 3 }, null, "pick"], { foes: [KING], before: (es) => void Object.assign(es.enc.enemies[0]!.statuses, { [CRACKS]: 20 }) });
    expect(held(asShown(f).next, f, 0)).toEqual([[uid(f, 0)], 1]);
  });

  it("at three blocks he takes the card and leaves the block; a used-up card has gone, so he takes its block alone; a wide card loses one", () => {
    const three = fight(["pick"], { before: (_es, c) => void (c.len = 3) });
    const kept = asShown(three);
    expect([held(kept.next, three, 2), courseIn(kept.next, game).len]).toEqual([[[uid(three, 0)], 0], 3]);
    const used = fight([null, "crust"], { before: (_es, c) => void (c.lost = 9) });
    const spent = asShown(used);
    expect([held(spent.next, used, 2), courseIn(spent.next, game).len]).toEqual([[[], 1], 5]);
    const wide = fight([null, "mattock"]);
    const turn = asShown(wide);
    expect([held(turn.next, wide, 2), courseIn(turn.next, game).len]).toEqual([[[uid(wide, 1)], 1], 5]);
  });

  // 2026-12-22, as asked: "What falls in front of him falls on him."
  it("a Hall Miner felled goes over onto him for all the health he came with, his Guard first; what the Miner carried is hers, and the blow is no card's harm", () => {
    const f = fight(["pick", null, "pick"], { before: (es, c) => {
      tough(es);
      Object.assign(es.enc.enemies[0]!, { hp: 1, maxHp: 198 });
      es.enc.enemies[2]!.block = 30;
      c.foes![es.enc.enemies[0]!.uid]!.n = 1;
    } });
    const king = f.foes[2]!, his = (s: GameState) => read(s, game).enc.enemies.find((e) => e.enemy === "delve_stowe")!.hp;
    const turn = asShown(f);
    expect(turn.signs.slice(0, 2)).toEqual([
      { foe: f.foes[0], kind: "topples", on: { foe: king }, n: 198 },
      { foe: f.foes[0], kind: "gives", on: { foe: f.foes[0] } },
    ]);
    expect(turn.hits).toContainEqual([king, 198]);
    // He mends as he acts, and the second Pick strikes the Miner behind the first.
    expect(his(f.s) - his(turn.next)).toBe(198 - 30 - NUMBERS.mends);
    expect(turn.signs.filter((s) => s.kind === "takes")).toHaveLength(2);
  });

  // 2026-12-22, as asked: "Each time a hit takes him past a notch a Miner steps in front of him at once, in the middle of her Work, and the hits that follow meet the Miner."
  describe("at a notch of his health bar", () => {
    /** The King `above` health over a notch, `k` quarters up his bar, behind these. */
    const over = (row: Row, k: number, above: number, foes: readonly FoePut[] = [KING], more: (es: EncSim, max: number) => void = () => {}) =>
      fight(row, { foes, before: (es) => {
        tough(es);
        const king = es.enc.enemies.at(-1)!;
        king.hp = Math.floor((king.maxHp * k) / KING_PARTS) + above;
        more(es, king.maxHp);
      } });
    const men = (s: GameState): number => keys(s).filter((k) => k === MINER).length;

    it("a hit past it brings a Hall Miner in front of him, and the next card meets the Miner", () => {
      const f = over(["pick", "pick"], 3, 1);
      const turn = asShown(f);
      expect(turn.signs[0]).toEqual({ foe: f.foes[0], kind: "calls", on: { foe: f.foes[0] } });
      expect(turn.hits.map(([foe]) => foe === f.foes[0])).toEqual([true, false]);
      expect(keys(turn.next)).toEqual([MINER, "stowe"]);
    });

    // 2026-12-22, as asked: "he takes the block furthest right that has not fired yet in this Work, and what lies there does not fire until he is felled."
    describe("the man he calls steps onto her course", () => {
      /** Where the men stand, by their places in the line; null for one who stands in front of the King alone. */
      const blocks = (s: GameState): (number | null)[] => read(s, game).enc.enemies.filter((e) => e.enemy === "delve_hallminer").map((e) => stateOfFoe(s, e.uid)?.at ?? null);
      const steps = (t: ReturnType<typeof press>): number[] => t.signs.flatMap((x) => (x.kind === "steps" && "block" in x.on ? [x.on.block] : []));
      /** A Hall Miner on block `at` as her turn starts, with this health. */
      const on = (row: Row, at: number, hp: number, foes: readonly FoePut[] = [RANK[1]!, KING]) =>
        fight(row, { foes, before: (es, c) => {
          tough(es);
          es.enc.enemies[0]!.hp = hp;
          c.foes![es.enc.enemies[0]!.uid]!.at = at;
        } });

      it("onto the last block the Work has yet to come to, an empty one too, and what lies there does not fire", () => {
        const f = over(["pick", "pick", null, null, null, "pick"], 3, 1);
        const turn = asShown(f);
        const man = turn.signs[2]!.foe;
        expect(turn.signs.slice(0, 3)).toEqual([
          { foe: f.foes[0], kind: "calls", on: { foe: f.foes[0] } },
          { foe: man, kind: "steps", on: { block: 5 }, by: uid(f, 0) },
          { foe: man, kind: "stops", on: { card: uid(f, 5) }, n: 0 },
        ]);
        expect(turn.hits.map(([foe]) => foe)).toEqual([f.foes[0], man]);
        const empty = asShown(over(["pick", "pick", "pick"], 3, 1));
        expect([steps(empty), empty.hits.length]).toEqual([[5], 3]);
      });

      it("past two notches at once two of them take the last two blocks", () => {
        const f = over(["pick", null, null, null, "pick", "pick"], 3, 1, [RANK[0]!, KING], (es, max) => void Object.assign(es.enc.enemies[0]!, { hp: 1, maxHp: Math.ceil(max / KING_PARTS) + 5 }));
        const turn = asShown(f);
        expect([steps(turn), turn.hits.length]).toEqual([[5, 4], 2]);
      });

      // 2026-12-23, as asked: "at the cap of three a man already standing steps down onto the course, so three notches at once cost the last three blocks that have not fired."
      it("past three notches at once the last three blocks are taken, though two of his men stand already: the one called, then those in front of him from the back", () => {
        const row: Row = ["chisel", null, "pick", "pick", "pick", "pick"];
        const strikes = asShown(fight(row, { before: tough })).hits[0]![1];
        // One blow of the Chisel, which finds the farthest, takes him past all three.
        const f = fight(row, { before: (es) => {
          tough(es);
          const part = Math.floor((strikes - 1) / 2);
          Object.assign(es.enc.enemies.at(-1)!, { hp: part * 3 + 1, maxHp: part * KING_PARTS });
        } });
        const turn = asShown(f);
        expect([steps(turn), men(turn.next)]).toEqual([[5, 4, 3], 3]);
        // He takes the Chisel and its block, so each of them is one further left, the one hits come to first the furthest.
        expect(blocks(turn.next)).toEqual([2, 3, 4]);
        expect(turn.hits.map(([foe]) => f.foes.indexOf(foe))).toEqual([2, 0]);
      });

      it("called by the last card, or by Cracks in his own turn, he takes the last block for the next Work", () => {
        expect(steps(asShown(over([null, null, null, null, null, "pick"], 3, 1)))).toEqual([5]);
        const bitten = asShown(over([], 3, 5, [KING], (es) => void Object.assign(es.enc.enemies[0]!.statuses, { [CRACKS]: 40 })));
        expect(blocks(bitten.next)).toEqual([5]);
      });

      it("felled before the Work comes to his block it fires, and it digs where it lies on the seam; else it does neither", () => {
        const dug = (hp: number) => {
          const f = on(["pick", null, null, null, null, { kind: "pick", tier: 4 }], 5, hp);
          const turn = asShown(f);
          return [turn.signs.some((x) => x.kind === "stops"), courseIn(turn.next, game).dug > 0];
        };
        expect([dug(1), dug(500)]).toEqual([[false, true], [true, false]]);
      });

      it("a wall under him meets no blow, and works again once he has fallen", () => {
        const stood = (at: number) => courseIn(asShown(on([{ stands: { kind: "wall", health: 60 } }], at, 500, [RANK[0]!, { ...KING, stilled: true }])).next, game).built[0]!.health;
        expect(stood(0)).toBe(60);
        expect(stood(3)).toBeLessThan(60);
        const f = on(["pick", { stands: { kind: "wall", health: 60 } }], 1, 1);
        expect(courseIn(asShown(f).next, game).built.some((b) => b.under === true)).toBe(false);
      });

      it("goes with his block as the course closes up, and off one the King takes onto the last free", () => {
        expect(blocks(asShown(on(["pick"], 4, 500)).next)).toEqual([3]);
        // The King takes the last card, which called him, and its block.
        expect(blocks(asShown(over([null, null, null, null, null, "pick"], 3, 1)).next)).toEqual([4]);
      });
    });

    it("one who falls onto him past it brings the next, whom the next card meets", () => {
      const f = over(["pick", "pick"], 3, 20, [RANK[0]!, KING], (es) => void (es.enc.enemies[0]!.hp = 1));
      const turn = asShown(f);
      expect(turn.signs.slice(0, 2).map((s) => s.kind)).toEqual(["topples", "calls"]);
      expect(turn.hits.map(([foe]) => f.foes.indexOf(foe))).toEqual([0, 1, -1]);
    });

    it("past two at once two come, and no more than three ever stand", () => {
      const fall = (foes: readonly FoePut[]) => men(asShown(over(["pick"], 3, 1, foes, (es, max) => void Object.assign(es.enc.enemies[0]!, { hp: 1, maxHp: Math.ceil(max / KING_PARTS) + 5 }))).next);
      expect([fall([RANK[0]!, KING]), fall([...RANK, RANK[1]!, KING])]).toEqual([2, 3]);
    });

    it("what the Cracks take counts as his turn comes, and what he mends back is ahead of him again", () => {
      const f = over([], 3, 5, [KING], (es) => void Object.assign(es.enc.enemies[0]!.statuses, { [CRACKS]: 40 }));
      expect(men(asShown(f).next)).toBe(1);
      const mended = over([], 3, 1 - NUMBERS.mends);
      expect(stateOfFoe(press(mended).next, mended.foes[0]!)!.own!["past"]).toBe(0);
    });
  });

  it("one that goes over onto him at his last ends the fight", () => {
    const f = fight(["pick"], { foes: [RANK[0]!, KING], before: (es) => {
      es.enc.enemies[0]!.hp = 1;
      es.enc.enemies[1]!.hp = 100;
    } });
    expect(press(f).next.run.lastEncounter?.result).toBe("victory");
  });

  it("on his next turn the Hall Miner nearest Wren with empty arms carries it off, and he takes again", () => {
    const f = fight(["pick", null, "pick"], { before: tough });
    const first = press(f);
    const [taken, other] = [uid(f, 2), uid(f, 0)];
    expect(held(first.next, f, 2)).toEqual([[taken], 1]);
    const s = edit(first.next, (es) => toHandOrDiscard(es, other as CardUid), game);
    const turn = asShown({ ...f, s, payload: `${other}@0` });
    expect(turn.signs).toEqual([
      { foe: f.foes[2], kind: "hands", on: { foe: f.foes[0] } },
      { foe: f.foes[2], kind: "takes", on: { card: other } },
      { foe: f.foes[2], kind: "takes", on: { block: 0 } },
    ]);
    expect([held(turn.next, f, 0), held(turn.next, f, 1), held(turn.next, f, 2)]).toEqual([[[taken], 1], [[], 0], [[other], 1]]);
    expect(read(turn.next, game).enc.enemies[0]!.intent!.action, "his second move").toBe("hallminer_2");
  });

  it("with no arms empty he lets go, so it is hers again next turn, takes all the same, and one more comes after his blow while fewer than three stand, and none with the horn", () => {
    const f = fight(["pick", null, "pick"], { before: tough });
    const [taken, other] = [uid(f, 2), uid(f, 0)];
    const s = edit(press(f).next, (es, c) => (laden(es, c), toHandOrDiscard(es, other as CardUid)), game);
    const turn = asShown({ ...f, s, payload: `${other}@0` });
    const king = f.foes[2]!;
    expect(turn.signs).toEqual([
      { foe: king, kind: "gives", on: { card: taken } },
      { foe: king, kind: "gives", on: { foe: king } },
      { foe: king, kind: "takes", on: { card: other } },
      { foe: king, kind: "takes", on: { block: 0 } },
      { foe: king, kind: "calls", on: { foe: king } },
    ]);
    expect(hand(turn.next)).toContain(taken);
    // One block came back and one went.
    expect([held(turn.next, f, 2), courseIn(turn.next, game).len, keys(turn.next)]).toEqual([[[other], 1], 5, [MINER, MINER, MINER, "stowe"]]);
    const next = asShown({ ...f, s: turn.next, payload: "" });
    expect([held(next.next, f, 2), keys(next.next).length], "the new one carries the second Pick, and with three standing no other comes").toEqual([[[], 0], 4]);
    const horn = fight([], { before: (es, c) => (tough(es), laden(es, c), void es.run.flags.push(KIT.song)) });
    expect(keys(asShown(horn).next)).toHaveLength(3);
  });

  it("when a carrier falls the card is in her next hand and the block at the right end", () => {
    const f = fight(["pick"], { before: tough });
    const card = uid(f, 0);
    // The Hall Miner in front has the Pick and its block already, and Cracks fell him as his turn starts.
    const s = edit(press(f).next, (es, c) => {
      const [miner, king] = [c.foes![f.foes[0]!]!, c.foes![f.foes[2]!]!];
      Object.assign(miner, { holds: king.holds, n: king.n });
      Object.assign(king, { holds: [], n: 0 });
      es.enc.enemies[0]!.hp = 1;
      Object.assign(es.enc.enemies[0]!.statuses, { [CRACKS]: 5 });
    }, game);
    const turn = asShown({ ...f, s, payload: "" });
    expect(turn.signs.filter((x) => x.kind !== "topples")).toEqual([
      { foe: f.foes[0], kind: "gives", on: { card } },
      { foe: f.foes[0], kind: "gives", on: { foe: f.foes[0] } },
    ]);
    expect([hand(turn.next).includes(card), courseIn(turn.next, game).len]).toEqual([true, 6]);
  });

  it("a fight saved before he took anything opens and goes on", () => {
    const f = fight(["pick"], { before: tough });
    const first = press({ ...f, s: edit(f.s, (_es, c) => void delete c.foes, game) });
    expect([courseIn(first.next, game).len, stateOfFoe(first.next, f.foes[2]!)?.ask]).toEqual([6, "stowe"]);
    const cairn = fight([{ stands: "cairn" }], { before: tough });
    const next = press({ ...cairn, s: press({ ...cairn, s: edit(cairn.s, (_es, c) => void delete c.foes, game), payload: "" }).next, payload: "" });
    expect(held(next.next, cairn, 2)).toEqual([[uid(cairn, 0)], 1]);
  });
});
