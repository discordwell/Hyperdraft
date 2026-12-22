// The King and his Hall Miners (mechanics/course/foes/stowe.ts, hallminer.ts; 2026-12-22): "Each turn he takes the card
// that hurt most, and its block. A Hall Miner carries them off." Each turn is played as it was shown (`asShown`).

import { describe, expect, it } from "vitest";
import type { CardUid, EncSim, GameState } from "../../../packages/core/src/index.ts";
import { toHandOrDiscard } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { KIT } from "../content/kit.ts";
import type { CourseState } from "../mechanics/types.ts";
import { courseIn, edit, read } from "./helpers/course-fixture.ts";
import type { FoeFight, FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight, press, stateOfFoe } from "./helpers/foe-fight.ts";

const MINER = "hallminer";
const KING: FoePut = { key: "stowe" };
const RANK: readonly FoePut[] = [{ key: MINER, move: "Strike" }, { key: MINER, move: "Close Ranks" }];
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
  it.each([[false, 750, [24, 38, 10, 26], 80, 14], [true, 1000, [34, 48, 14, 38], 90, 20]] as const)("on Hard %s: %i health and blows of %j; his Hall Miners %i and %i", (hard, hp, blows, minerHp, strike) => {
    const f = fight([], { hard });
    expect(read(f.s, game).enc.enemies.map((e) => e.hp)).toEqual([minerHp, minerHp, hp]);
    expect(["Call the Rows", "The Great Blow", "Stand in the Dark", "Blow"].map((move) => asShown(fight([], { hard, foes: [{ ...KING, move }] })).lost)).toEqual(blows);
    expect(asShown(fight([], { hard, foes: [RANK[0]!, { ...KING, stilled: true }] })).lost).toBe(strike);
  });

  // The design's own fight 22, turn 1.
  it("the Pick that hurt most and block 5: the course closes up to five, two of them free, and the Hall Miner nearest Wren carries both", () => {
    const f = fight([{ kind: "cairn", tier: 2 }, { kind: "capstone", tier: 2 }, { kind: "wall", tier: 2 }, { kind: "chisel", tier: 2 }, { kind: "pick", tier: 3 }, "lamp"]);
    const turn = asShown(f);
    expect(turn.hits.reduce((n, [, amount]) => n + amount, 0)).toBe(72);
    expect(turn.signs).toEqual([
      { foe: f.foes[2], kind: "takes", on: { card: uid(f, 4) } },
      { foe: f.foes[2], kind: "takes", on: { block: 4 } },
      { foe: f.foes[2], kind: "hands", on: { foe: f.foes[0] } },
    ]);
    const c = courseIn(turn.next, game);
    expect([c.len, c.built.filter((b) => b.at >= 0).map((b) => b.at)]).toEqual([5, [0, 1, 2]]);
    expect([held(turn.next, f, 0), held(turn.next, f, 1)]).toEqual([[[uid(f, 4)], 1], [[], 0]]);
    expect(hand(turn.next)).not.toContain(uid(f, 4));
  });

  it("a small striker laid as bait is what he takes, and of two alike the one further right; what stands to its right moves one block left", () => {
    const bait = fight([{ kind: "turf", tier: 3 }, null, null, null, null, { kind: "chisel", tier: 2 }]);
    expect([held(press(bait).next, bait, 0), courseIn(press(bait).next, game).len]).toEqual([[[uid(bait, 5)], 1], 5]);
    const two = fight(["pick", "pick", null, { stands: "cairn" }]);
    const turn = asShown(two);
    expect(held(turn.next, two, 0)).toEqual([[uid(two, 1)], 1]);
    expect(courseIn(turn.next, game).built.map((b) => b.at)).toEqual([2]);
  });

  it("with no harm done he takes the standing thing furthest right, and with nothing standing nothing", () => {
    const f = fight([{ stands: "cairn" }, null, { stands: "cairn" }, "brace"]);
    expect(held(asShown(f).next, f, 0)).toEqual([[uid(f, 2)], 1]);
    const none = fight(["brace"]);
    expect(asShown(none).signs).toEqual([]);
  });

  it("at three blocks he takes the card and leaves the block; a used-up card has gone, so he takes its block alone; a wide card loses one", () => {
    const three = fight(["pick"], { before: (_es, c) => void (c.len = 3) });
    const kept = asShown(three);
    expect([held(kept.next, three, 0), courseIn(kept.next, game).len]).toEqual([[[uid(three, 0)], 0], 3]);
    const used = fight([null, "crust"], { before: (_es, c) => void (c.lost = 9) });
    const spent = asShown(used);
    expect([held(spent.next, used, 0), courseIn(spent.next, game).len]).toEqual([[[], 1], 5]);
    const wide = fight([null, "mattock"]);
    const turn = asShown(wide);
    expect([held(turn.next, wide, 0), courseIn(turn.next, game).len]).toEqual([[[uid(wide, 1)], 1], 5]);
  });

  it("with no arms empty he takes nothing, and one more comes in front of him after his blow, up to four, and none with the horn", () => {
    const full = fight(["pick"], { before: (es, c) => (tough(es), laden(es, c)) });
    const turn = asShown(full);
    expect(turn.signs).toEqual([{ foe: full.foes[2], kind: "calls", on: { foe: full.foes[2] } }]);
    expect(keys(turn.next)).toEqual([MINER, MINER, MINER, "stowe"]);
    const next = asShown({ ...full, s: turn.next, payload: "" });
    expect(keys(next.next), "the new one has empty arms, so nobody comes").toHaveLength(4);
    const four = fight([], { foes: [...RANK, ...RANK, KING], before: (es, c) => (tough(es), laden(es, c)) });
    expect(keys(asShown(four).next)).toHaveLength(5);
    const horn = fight([], { before: (es, c) => (tough(es), laden(es, c), void es.run.flags.push(KIT.song)) });
    expect(keys(asShown(horn).next)).toHaveLength(3);
  });

  it("a carrier only closes ranks, and when he falls the card is in her next hand and the block at the right end", () => {
    const f = fight(["pick", null, "pick"], { before: tough });
    const first = press(f);
    const [taken, other] = [uid(f, 2), uid(f, 0)];
    expect(held(first.next, f, 0)).toEqual([[taken], 1]);
    expect(read(first.next, game).enc.enemies[0]!.intent!.action, "his second move").toBe("hallminer_2");
    // The other Pick is in her hand, and it fells him.
    const s = edit(first.next, (es) => {
      es.enc.enemies[0]!.hp = 1;
      toHandOrDiscard(es, other as CardUid);
    }, game);
    const turn = asShown({ ...f, s, payload: `${other}@0` });
    expect(turn.signs).toEqual([
      { foe: f.foes[0], kind: "gives", on: { card: taken } },
      { foe: f.foes[0], kind: "gives", on: { foe: f.foes[0] } },
      { foe: f.foes[2], kind: "takes", on: { card: other } },
      { foe: f.foes[2], kind: "takes", on: { block: 0 } },
      { foe: f.foes[2], kind: "hands", on: { foe: f.foes[1] } },
      { foe: f.foes[2], kind: "calls", on: { foe: f.foes[2] } },
    ]);
    // One block came back and one went.
    expect(courseIn(turn.next, game).len).toBe(5);
    expect(hand(turn.next)).toContain(taken);
  });

  it("a fight saved before he took anything opens and goes on", () => {
    const f = fight(["pick"], { before: tough });
    const first = press({ ...f, s: edit(f.s, (_es, c) => void delete c.foes, game) });
    expect([courseIn(first.next, game).len, stateOfFoe(first.next, f.foes[2]!)?.ask]).toEqual([6, "stowe"]);
    const cairn = fight([{ stands: "cairn" }], { before: tough });
    const next = press({ ...cairn, s: press({ ...cairn, s: edit(cairn.s, (_es, c) => void delete c.foes, game), payload: "" }).next, payload: "" });
    expect(held(next.next, cairn, 0)).toEqual([[uid(cairn, 0)], 1]);
  });
});
