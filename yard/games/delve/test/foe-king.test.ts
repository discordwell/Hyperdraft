// The King and his Hall Miners (mechanics/course/foes/stowe.ts, hallminer.ts; 2026-12-22): "Each turn he takes the card
// that hurt most, and its block. A Hall Miner carries them off." Each turn is played as it was shown (`asShown`).

import { describe, expect, it } from "vitest";
import type { CardUid, EncSim, GameState } from "../../../packages/core/src/index.ts";
import { observe, toHandOrDiscard } from "../../../packages/core/src/index.ts";
import { KING as NUMBERS } from "../content/act3/index.ts";
import { game } from "../content/index.ts";
import { KIT } from "../content/kit.ts";
import { CRACKS, RISE } from "../content/statuses.ts";
import { worksLeft } from "../mechanics/course/foes/index.ts";
import type { CourseState } from "../mechanics/types.ts";
import { courseIn, edit, read } from "./helpers/course-fixture.ts";
import type { FoeFight, FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight, press, stateOfFoe } from "./helpers/foe-fight.ts";

const MINER = "hallminer";
const KING: FoePut = { key: "stowe" };
const RANK: readonly FoePut[] = [{ key: MINER, move: "Strike" }, { key: MINER, move: "Close Ranks" }];
const KING_PARTS = NUMBERS.parts;
/** The notch he comes to first. */
const TOP = KING_PARTS - 1;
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
  it.each([[false, 980, [0, 38, 10, 26], 80, 14], [true, 3690, [0, 48, 14, 38], 171, 20]] as const)("on Hard %s: %i health and blows of %j; his Hall Miners %i and %i", (hard, hp, blows, minerHp, strike) => {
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
      { foe: f.foes[2], kind: "sets", on: { block: 4 } },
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
    expect(asShown(none).signs.filter((s) => s.kind !== "sets")).toEqual([]);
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
    /** The King `above` health over a notch, the `k`th from the bottom of his bar, behind these. */
    const over = (row: Row, k: number, above: number, foes: readonly FoePut[] = [KING], more: (es: EncSim, max: number) => void = () => {}) =>
      fight(row, { foes, before: (es) => {
        tough(es);
        const king = es.enc.enemies.at(-1)!;
        king.hp = Math.floor((king.maxHp * k) / KING_PARTS) + above;
        more(es, king.maxHp);
      } });
    const men = (s: GameState): number => keys(s).filter((k) => k === MINER).length;

    it("a hit past it brings a Hall Miner in front of him, and the next card meets the Miner", () => {
      const f = over(["pick", "pick"], TOP, 1);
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
        const f = over(["pick", "pick", null, null, null, "pick"], TOP, 1);
        const turn = asShown(f);
        const man = turn.signs[2]!.foe;
        expect(turn.signs.slice(0, 3)).toEqual([
          { foe: f.foes[0], kind: "calls", on: { foe: f.foes[0] } },
          { foe: man, kind: "steps", on: { block: 5 }, by: uid(f, 0) },
          { foe: man, kind: "stops", on: { card: uid(f, 5) }, n: 0 },
        ]);
        expect(turn.hits.map(([foe]) => foe)).toEqual([f.foes[0], man]);
        const empty = asShown(over(["pick", "pick", "pick"], TOP, 1));
        expect([steps(empty), empty.hits.length]).toEqual([[5], 3]);
      });

      it("past two notches at once two of them take the last two blocks", () => {
        const f = over(["pick", null, null, null, "pick", "pick"], TOP, 1, [RANK[0]!, KING], (es, max) => void Object.assign(es.enc.enemies[0]!, { hp: 1, maxHp: Math.ceil(max / KING_PARTS) + 5 }));
        const turn = asShown(f);
        expect([steps(turn), turn.hits.length]).toEqual([[5, 4], 2]);
      });

      // 2026-12-23, as asked: "at the cap of three a man already standing steps down onto the course, so three notches at once cost the last three blocks that have not fired."
      it("past two notches at one blow the last two blocks are taken, though two of his men stand already: the one called, then of those in front of him the last", () => {
        const row: Row = ["chisel", null, "pick", "pick", "pick", "pick"];
        const strikes = asShown(fight(row, { before: tough })).hits[0]![1];
        // One blow of the Chisel, which finds the farthest, takes him past two.
        const f = fight(row, { before: (es) => {
          tough(es);
          const part = strikes - 1;
          Object.assign(es.enc.enemies.at(-1)!, { hp: part * TOP + 1, maxHp: part * KING_PARTS });
        } });
        const turn = asShown(f);
        expect([steps(turn), men(turn.next)]).toEqual([[5, 4], 3]);
        // He takes the Chisel and its block, so each of them is one further left, the one hits come to first the furthest.
        expect(blocks(turn.next)).toEqual([null, 3, 4]);
        expect(turn.hits.map(([foe]) => f.foes.indexOf(foe))).toEqual([2, 0, 0]);
      });

      it("called by the last card, or by Cracks in his own turn, he takes the last block for the next Work", () => {
        expect(steps(asShown(over([null, null, null, null, null, "pick"], TOP, 1)))).toEqual([5]);
        const bitten = asShown(over([], TOP, 5, [KING], (es) => void Object.assign(es.enc.enemies[0]!.statuses, { [CRACKS]: 40 })));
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
        expect(blocks(asShown(over([null, null, null, null, null, "pick"], TOP, 1)).next)).toEqual([4]);
      });
    });

    it("one who falls onto him past it brings the next, whom the next card meets", () => {
      const f = over(["pick", "pick"], TOP, 20, [RANK[0]!, KING], (es) => void (es.enc.enemies[0]!.hp = 1));
      const turn = asShown(f);
      expect(turn.signs.slice(0, 2).map((s) => s.kind)).toEqual(["topples", "calls"]);
      expect(turn.hits.map(([foe]) => f.foes.indexOf(foe))).toEqual([0, 1, -1]);
    });

    it("past two at once two come, and no more than three ever stand", () => {
      const fall = (foes: readonly FoePut[]) => men(asShown(over(["pick"], TOP, 1, foes, (es, max) => void Object.assign(es.enc.enemies[0]!, { hp: 1, maxHp: Math.ceil(max / KING_PARTS) + 5 }))).next);
      expect([fall([RANK[0]!, KING]), fall([...RANK, RANK[1]!, KING])]).toEqual([2, 3]);
    });

    it("what the Cracks take counts as his turn comes, and what he mends back is ahead of him again", () => {
      const f = over([], TOP, 5, [KING], (es) => void Object.assign(es.enc.enemies[0]!.statuses, { [CRACKS]: 40 }));
      expect(men(asShown(f).next)).toBe(1);
      const mended = over([], TOP, 1 - NUMBERS.mends);
      expect(stateOfFoe(press(mended).next, mended.foes[0]!)!.own!["past"]).toBe(0);
    });
  });

  // 2026-12-23, as asked: "something he DOES each turn that a strong deck has to answer, seen on the stage a turn before it lands."
  describe("his staff", () => {
    const BLOWS = { "Stand in the Dark": 14, Blow: 19, "The Great Blow": 20, "Call the Rows": 17 } as const;
    /** His staff on block `at`, with nobody else there, and her Guard up. */
    const staffed = (row: Row, at: number, o: Opts & { readonly move?: string; readonly guard?: number } = {}) =>
      fight(row, { foes: [{ ...KING, move: o.move ?? "Blow" }], ...o, before: (es, c) => {
        tough(es);
        es.enc.player.block = o.guard ?? 0;
        c.foes![es.enc.enemies.at(-1)!.uid]!.at = at;
        o.before?.(es, c);
      } });
    const at = (s: GameState, f: FoeFight) => stateOfFoe(s, f.foes.at(-1)!)?.at;
    const did = (t: ReturnType<typeof press>, ...kinds: string[]) => t.signs.filter((x) => kinds.includes(x.kind));

    it("none in her first turn; as it ends it stands on the block that slides into the place of the one he took, or the last there is; with nothing taken it stays, the first time on the last", () => {
      const opened = (row: Row) => fight(row, { foes: [KING], before: tough });
      const mid = opened([null, null, "pick"]);
      expect([at(mid.s, mid), did(asShown(mid), "heaves", "holds", "sets")]).toEqual([undefined, [{ foe: mid.foes[0], kind: "sets", on: { block: 2 } }]]);
      expect([at(press(mid).next, mid), asShown(mid).lost]).toEqual([2, 0]);
      const last = opened([null, null, null, null, null, "pick"]), none = opened([]), stays = staffed([], 1);
      expect([at(press(last).next, last), at(press(none).next, none), at(press(stays).next, stays)]).toEqual([4, 5, 1]);
    });

    it.each(Object.entries(BLOWS))("%s: its first hit, %i on Hard, comes up through the block past her walls and any Guard, and the others go over the course as ever", (move, n) => {
      const bare = staffed([{ stands: { kind: "wall", health: 500 } }], 3, { move, guard: 500, ...(move === "Call the Rows" ? { before: (es) => void Object.assign(es.enc.enemies.at(-1)!.intent!, { action: "stowe_3" }) } : {}) });
      const turn = asShown(bare);
      expect([turn.lost, did(turn, "heaves")]).toEqual([n, [{ foe: bare.foes[0], kind: "heaves", on: { block: 3 }, n }]]);
      // What he strikes for in the turn is what it was without the staff.
      const all = (f: FoeFight) => asShown(f).lost;
      const open = (o: number | undefined) => staffed([], 3, { move, before: (es, c) => {
        if (move === "Call the Rows") Object.assign(es.enc.enemies.at(-1)!.intent!, { action: "stowe_3" });
        if (o === undefined) delete c.foes![es.enc.enemies.at(-1)!.uid]!.at;
      } });
      expect(all(open(3))).toBe(all(open(undefined)));
    });

    it("what stands there holds off its share, a wall its health where that is more, and any other thing is thrown down; what is laid there and does not stand holds nothing, nor does what lies flat", () => {
      const on = (row: Row, foes: readonly FoePut[] = [], guard = 500) => {
        const f = staffed(row, 0, { guard, foes: [...foes, { ...KING, move: "Blow" }] });
        const turn = asShown(f), c = courseIn(turn.next, game);
        return { lost: turn.lost, signs: did(turn, "heaves", "holds", "throws").map((x) => [x.kind, x.on, x.n, x.by].map((v) => (v === f.uids[0] ? "it" : typeof v === "object" && "card" in v && v.card === f.uids[0] ? "it" : v))), stands: c.built.map((b) => b.health) };
      };
      // What a wall gains each Work is there before his blow.
      const [WALL, GAINS] = [60, 5];
      expect(on([{ stands: { kind: "wall", health: WALL } }, "pick"])).toEqual({ lost: 0, signs: [["holds", { block: 0 }, 19, "it"]], stands: [WALL + GAINS - 19] });
      const HELD = NUMBERS.held, LEFT = 19 - HELD;
      expect(on([{ stands: { kind: "wall", health: 1 } }, "pick"])).toEqual({ lost: LEFT, signs: [["holds", { block: 0 }, HELD, "it"], ["heaves", { block: 0 }, LEFT, "it"]], stands: [] });
      expect(on([{ stands: "cairn" }, "pick"])).toEqual({ lost: LEFT, signs: [["holds", { block: 0 }, HELD, "it"], ["throws", "it", undefined, undefined], ["heaves", { block: 0 }, LEFT, "it"]], stands: [] });
      expect(on([{ kind: "wall", tier: 3 }]).lost, "one she lays there this turn").toBe(0);
      expect(on(["pick"])).toEqual({ lost: 19, signs: [["heaves", { block: 0 }, 19, undefined]], stands: [] });
      const turf = [{ stands: { kind: "turf", health: 5 } }] as const;
      expect([on(turf, [], 0), on(turf, [RANK[0]!], 0)].map((t) => t.signs[0]![0]), "a Hall Miner's strike has laid it flat before his blow").toEqual(["holds", "heaves"]);
    });

    // 2026-12-23, as asked: "he takes 30 and more from the ones that win, by things one can see coming and answer".
    it("each time he sets it again that hit gains as much, on Regular and on Hard, and a turn he loses gains it nothing", () => {
      const wall = [{ stands: { kind: "wall", health: 900 } }] as const;
      for (const hard of [false, true]) {
        const deeper = NUMBERS.deeper[hard ? 1 : 0], ups: number[] = [];
        const f = staffed(wall, 3, { hard });
        let s = f.s;
        for (let k = 0; k < 3; k++) {
          const turn = asShown({ ...f, s });
          ups.push(did(turn, "heaves", "holds")[0]!.n!);
          s = turn.next;
        }
        const [blow, dark] = hard ? [19, 14] : [13, 10];
        expect(ups).toEqual([blow, dark! + deeper, blow! + 2 * deeper]);
      }
      const deepOf = (s: GameState, f: FoeFight) => stateOfFoe(s, f.foes.at(-1)!)?.own?.["deep"];
      const first = fight([], { foes: [KING], before: tough }), once = press(first).next, lost = staffed([], 2, { foes: [{ ...KING, stilled: true }] });
      expect([deepOf(once, first), deepOf(press({ ...first, s: once }).next, first), deepOf(press(lost).next, lost)]).toEqual([undefined, 1, undefined]);
    });

    it("what is left of it is hers past any Guard, as Work says", () => {
      const deep = (row: Row, k: number) => staffed(row, 0, { guard: 500, before: (es, c) => void (c.foes![es.enc.enemies.at(-1)!.uid]!.own = { deep: k }) });
      const up = 19 + 2 * NUMBERS.deeper[1], GAINS = 5;
      const holds = (row: Row) => {
        const turn = asShown(deep(row, 2));
        return [turn.lost, ...did(turn, "holds", "heaves").map((x) => x.n)];
      };
      for (const row of [[{ stands: "cairn" }], [{ stands: { kind: "wall", health: 1 } }]] as const) expect(holds(row)).toEqual([up - NUMBERS.held, NUMBERS.held, up - NUMBERS.held]);
      expect(holds([{ stands: { kind: "wall", health: up - 1 - GAINS } }])).toEqual([1, up - 1, 1]);
      expect(holds([{ stands: { kind: "wall", health: up } }])).toEqual([0, up]);
      expect(asShown(deep([], 2)).lost).toBe(up);
    });

    it("the number over his head is what comes over the course, and his Rise is in both", () => {
      const f = staffed([], 2, { before: (es) => void Object.assign(es.enc.enemies.at(-1)!.statuses, { [RISE]: 5 }) });
      const parts = (s: GameState) => observe(game, s).screen as Extract<ReturnType<typeof observe>["screen"], { view: "encounter" }>;
      expect(parts(f.s).enemies.at(-1)!.intent!.parts.flatMap((p) => (p.part === "hit" ? [[p.perHit, p.hits]] : []))).toEqual([[24, 1]]);
      expect(did(asShown(f), "heaves")[0]!.n).toBe(24);
    });

    // Regression (2026-12-23, seen on the page before it went out): in the dark the slab said 14 and Work said that nothing would be lost.
    it("in the dark his move shows from the first crack on, so what it takes is in what the turn says she will lose; before it, it is as dark as ever", () => {
      const screen = (s: GameState) => observe(game, s).screen as Extract<ReturnType<typeof observe>["screen"], { view: "encounter" }>;
      const hall = (_es: EncSim, c: CourseState) => void Object.assign(c, { place: "hall" });
      const dark = staffed([], 2, { guard: 500, before: hall }), first = fight([], { foes: [KING], before: hall });
      expect([screen(dark.s).enemies.at(-1)!.intentHidden, screen(dark.s).incoming.afterBlock, asShown(dark).lost]).toEqual([undefined, 19, 19]);
      expect(screen(first.s).enemies.at(-1)!.intentHidden).toBe(true);
    });

    it("a man of his on that block is in its way, one who steps there in this Work too; and he sets it under none of them", () => {
      const man = staffed([], 3, { foes: [RANK[1]!, { ...KING, move: "Blow" }], before: (es, c) => void (c.foes![es.enc.enemies[0]!.uid]!.at = 3) });
      const turn = asShown(man);
      expect([did(turn, "heaves", "holds"), turn.lost, at(turn.next, man)]).toEqual([[], 19, 2]);
    });

    it("a move he has lost leaves it standing for the next, and so does the shawl's turn, in which nothing comes up", () => {
      const lost = staffed([], 2, { foes: [{ ...KING, stilled: true }] });
      const turn = asShown(lost);
      expect([turn.lost, did(turn, "heaves", "sets"), at(turn.next, lost)]).toEqual([0, [], 2]);
      const warm = asShown(staffed([], 2, { move: "Stand in the Dark", before: (es) => void es.run.flags.push(KIT.warmth) }));
      expect([warm.lost, did(warm, "heaves")]).toEqual([0, []]);
    });

    it("it stands where the course still is as blocks go, and a fight saved before he had it opens and goes on", () => {
      const f = staffed([null, null, null, null, null, "pick"], 5);
      const first = press(f);
      expect(at(first.next, f)).toBe(4);
      const old = staffed([], 2, { guard: 500, before: (es, c) => void delete c.foes![es.enc.enemies.at(-1)!.uid]!.at });
      expect([asShown(old).lost, at(asShown(old).next, old)]).toEqual([0, 5]);
    });

    it("the wiki's player knows how long a thing there has", () => {
      const f = staffed([{ stands: "cairn" }, { stands: { kind: "wall", health: 60 } }], 0);
      const works = read(f.s, game), left = worksLeft(works, courseIn(f.s, game))!;
      expect(courseIn(f.s, game).built.map(left)).toEqual([1, Infinity]);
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
      // Stand in the Dark's first hit, through the block his staff was on.
      { foe: f.foes[2], kind: "heaves", on: { block: 2 }, n: 14 },
      { foe: f.foes[2], kind: "takes", on: { card: other } },
      { foe: f.foes[2], kind: "takes", on: { block: 0 } },
      { foe: f.foes[2], kind: "sets", on: { block: 0 } },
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
      { foe: king, kind: "heaves", on: { block: 2 }, n: 14 },
      { foe: king, kind: "takes", on: { card: other } },
      { foe: king, kind: "takes", on: { block: 0 } },
      { foe: king, kind: "calls", on: { foe: king } },
      { foe: king, kind: "sets", on: { block: 0 } },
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
    expect(turn.signs.filter((x) => x.kind === "gives")).toEqual([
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
