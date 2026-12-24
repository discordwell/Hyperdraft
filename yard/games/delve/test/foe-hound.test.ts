// The Stone Hound's question (mechanics/course/foes/hound.ts, its line in `says`; 2026-12-22). Each turn is played as it
// was shown (`asShown`).

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { addEnemy, arrivalOrigin, changeStacks, enemyId } from "../../../packages/core/src/index.ts";
import { BLINDED, RISE } from "../content/statuses.ts";
import { game } from "../content/index.ts";
import { hasOf } from "../mechanics/course/foes/index.ts";
import { courseIn, edit, read } from "./helpers/course-fixture.ts";
import { bareTurn, opening } from "./helpers/first-turn.ts";
import type { FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight, headOf, press, stateOfFoe } from "./helpers/foe-fight.ts";

const HOUND = "hound";
const three = (move?: string): FoePut[] => Array.from({ length: 3 }, () => ({ key: HOUND, ...(move === undefined ? {} : { move }) }));
const fight = (foes: readonly FoePut[], row: Row, hard = true) => foeFight(foes, row, { hard, len: 6 });
const bites = (t: { readonly signs: readonly { readonly kind: string; readonly on: object; readonly n?: number }[] }) => t.signs.filter((s) => s.kind === "bite").map((s) => [(s.on as { block: number }).block + 1, s.n]);

describe("the Stone Hound bites as the Work comes to its block", () => {
  it.each([
    ["Bite", 11, 16, 1],
    ["Worry", 6, 8, 2],
    ["Bay", 6, 8, 1],
  ] as const)("%s: three stand over blocks 3, 4 and 5 and bite at empty blocks too, and make no move after", (move, regular, hard, times) => {
    for (const [on, n] of [[false, regular], [true, hard]] as const) {
      const turn = asShown(fight(three(move), [], on));
      expect(bites(turn)).toEqual([[3, n * times], [4, n * times], [5, n * times]]);
      expect(turn.lost).toBe(3 * n * times);
    }
  });

  it("bites nothing in the turn it Growls, and 2 harder from the next: the second of the two who open Stone Hounds, and a third is there by turn two", () => {
    const turn = asShown(fight([{ key: HOUND }, { key: HOUND, move: "Growl" }], []));
    expect([bites(turn), turn.lost]).toEqual([[[3, 16]], 16]);
    const kennel = opening("delve_fight_304" as never, { deck: [], relics: [], flags: [] }, 1);
    const lost = (a: typeof kennel, b: typeof kennel) => a.run.hp - b.run.hp;
    const second = bareTurn(kennel);
    expect([lost(kennel, second), lost(second, bareTurn(second))]).toEqual([16, 8 * 2 + 18 + 16]);
  });

  it("Guard on block 1 meets it, and Guard on block 6 is too late", () => {
    const early = asShown(fight([{ key: HOUND }], [{ kind: "brace", tier: 4 }]));
    expect(early.lost).toBe(0);
    expect(asShown(fight([{ key: HOUND }], [null, null, null, null, null, { kind: "brace", tier: 4 }])).lost).toBe(16);
  });

  it("one felled before the Work comes to its block does not bite, and one felled there or after has bitten", () => {
    const weak = [{ key: HOUND, hp: 1 }, { key: HOUND }] as const;
    expect(bites(asShown(fight(weak, [null, "pick"])))).toEqual([[4, 16]]);
    expect(bites(asShown(fight(weak, [null, null, "pick"])))).toEqual([[3, 16], [4, 16]]);
  });

  it("a wall laid before its block stands before the bite, one laid on it or after does not", () => {
    const wall = { kind: "wall", tier: 4 } as const;
    expect(asShown(fight([{ key: HOUND }], [null, wall])).lost).toBe(0);
    expect(asShown(fight([{ key: HOUND }], [null, null, wall])).lost).toBe(16);
  });

  it("one that has lost its move does not bite, and neither does it in the foes' turn", () => {
    const turn = asShown(fight([{ key: HOUND }, { key: HOUND, stilled: true }], []));
    expect(bites(turn)).toEqual([[3, 16]]);
    expect(turn.lost).toBe(16);
  });

  it("its Rise adds to each hit of the bite, Blinded takes a third off, and Bay raises it for the turns after", () => {
    const f = fight([{ key: HOUND, move: "Worry" }], []);
    const has = (status: typeof RISE, n: number) => ({ ...f, s: edit(f.s, (es) => void changeStacks(es, { unit: "enemy", uid: es.enc.enemies[0]!.uid }, status, n), game) });
    expect(asShown(has(RISE, 4)).lost).toBe(24);
    expect(asShown(has(BLINDED, 1)).lost).toBe(10);
    const bays = fight([{ key: HOUND, move: "Bay" }], []);
    expect(headOf(bays), "its head says the bite, not the bite with the Rise it gives").toMatchObject({ name: "Bay", nothing: null, text: expect.stringContaining("8 damage") });
    const bay = press(bays);
    expect(asShown({ ...f, s: bay.next, payload: "" }).lost).toBe(20);
  });

  it("a bite that takes her last health ends the fight there, before its block fires", () => {
    const f = fight([{ key: HOUND }], [null, null, { kind: "pick", tier: 4 }]);
    const low = { ...f, s: edit(f.s, (es) => void (es.run.hp = 10), game) };
    expect(press(low).hits).toEqual([]);
  });

  // 2026-12-22: over blocks 3, 4 and 5 for good, three of them cost nothing in 13 fights of 18 on Hard.
  it("runs a block nearer in the foes' turn, from block 1 back to the last, and stays where it lost its move", () => {
    const over = (s: GameState) => read(s, game).enc.enemies.map((e) => stateOfFoe(s, e.uid)).map((me) => [me!.at! + 1, me!.next! + 1]);
    const f = fight(three(), []);
    expect(over(f.s), "the row shows where each is and where it will be").toEqual([[3, 2], [4, 3], [5, 4]]);
    let s = f.s;
    const seen = Array.from({ length: 3 }, () => {
      const t = press({ ...f, s, payload: "" });
      s = edit(t.next, (es) => void (es.run.hp = 70), game);
      return over(s).map(([at]) => at);
    });
    expect(seen).toEqual([[2, 3, 4], [1, 2, 3], [6, 1, 2]]);
    const still = press(fight([{ key: HOUND, stilled: true }], []));
    expect(over(still.next)).toEqual([[3, 2]]);
  });

  it("the Guard that met it on turn one is too late on turn two", () => {
    const f = fight([{ key: HOUND }], [null, { kind: "brace", tier: 4 }]);
    const t = asShown(f);
    expect(t.lost).toBe(0);
    const second = edit(t.next, (es) => void (es.enc.piles.hand = [{ uid: f.uids[1]!, paired: false }]), game);
    expect(asShown({ ...f, s: second }).lost).toBe(16);
  });

  it("a wall meets its bite from its left or from its own block, and not once it has run past it", () => {
    const f = fight([{ key: HOUND }], [null, { kind: "wall", tier: 4 }]);
    const lost: number[] = [];
    let s = f.s;
    for (const payload of [f.payload, "", ""]) {
      const t = asShown({ ...f, s, payload });
      lost.push(t.lost);
      s = edit(t.next, (_es, c) => void c.built.forEach((b) => (b.health = 40)), game);
    }
    expect(lost, "over block 3, over the wall on block 2, and past it on block 1, a Bay of 8").toEqual([0, 0, 8]);
  });

  it("one the noise brings takes the first block from 2 to 6 that no Hound has, and bites from her next Work", () => {
    const f = fight([{ key: HOUND }], [], false);
    const come = (n: number) => edit(f.s, (es) => {
      const id = enemyId("delve_hound");
      for (let i = 0; i < n; i++) addEnemy(es, id, { origin: arrivalOrigin(es, id), cast: null, ownStep: null, from: null });
    }, game);
    const two = { ...f, s: come(2) };
    const first = asShown(two);
    expect([bites(first), first.lost], "in the Work of the turn they came they do nothing").toEqual([[[3, 11]], 11]);
    expect(bites(asShown({ ...f, s: first.next, payload: "" })).map(([b]) => b), "the one of the fight runs on past the block one has just come to").toEqual([1, 2, 4]);
    // Six of them: the sixth has no block, and bites in the foes' turn.
    const six = asShown({ ...f, s: come(5) });
    expect(bites(six)).toEqual([[3, 11]]);
    const next = asShown({ ...f, s: edit(six.next, (es) => void (es.run.hp = 70), game), payload: "" });
    expect([bites(next).map(([b]) => b), next.lost > bites(next).reduce((n, [, hit]) => n + hit!, 0)]).toEqual([[1, 2, 4, 5, 6], true]);
  });

  // 2026-12-23, asked of Miner, Hound and Mender: "a question of whom to fell first and where to stand".
  describe("where a Miner digs under a wall of hers, it goes in after him", () => {
    const thick = { stands: { kind: "wall", tier: 4, health: 60 } } as const, thin = { stands: { kind: "wall", health: 9 } } as const;
    const MINER = { key: "household", full: 100 } as const, BOTH = [MINER, { key: HOUND }] as const;
    const hall = (row: Row, foes: readonly FoePut[] = BOTH, turn = 2) =>
      foeFight(foes, row, { hard: true, len: 6, lit: true, before: (es, c) => { es.enc.turn = turn; Object.assign(c, { place: "hall" }); } });
    const its = (f: ReturnType<typeof hall>, n = 1) => { const me = stateOfFoe(f.s, f.foes[n]!); return [me?.at, me?.mines]; };

    it("it bites at his block, and that wall meets neither; her Guard does, and a wall left of it as any blow", () => {
      const f = hall([null, thick]);
      expect(its(f)).toEqual([1, f.uids[1]]);
      expect(hasOf(read(f.s, game), courseIn(f.s, game), f.foes[1]!)).toBe("It has gone in under your Drystone Wall, which does not meet its bite, and bites for 12 more.");
      const t = asShown(f);
      expect([bites(t), t.lost, t.signs.filter((s) => s.kind === "past").map((s) => s.foe)]).toEqual([[[2, 28]], 18 + 28, [...f.foes]]);
      expect(courseIn(t.next, game).built.map((b) => b.health >= 60)).toEqual([true]);
      expect(asShown(hall([{ kind: "brace", tier: 4 }, { kind: "brace", tier: 4 }, thick])).lost, "Guard laid before it").toBe(0);
      expect(asShown(hall([{ stands: { kind: "wall", tier: 4, health: 50 } }, thick])).lost, "a wall left of it: all but the half of his pick that comes from behind her").toBe(9);
      expect(asShown(hall([null, thick, thin])).lost, "a thin wall right of it takes what comes from the front of his pick, and nothing of the bite").toBe(9 + 28);
    });

    it("on the turn after it runs on from there, with him felled or standing", () => {
      const f = hall([null, null, null, thick, "pick"], [{ ...MINER, hp: 1 }, { key: HOUND }]);
      expect(its(f)).toEqual([3, f.uids[3]]);
      expect(its({ ...f, s: press(f).next })).toEqual([2, undefined]);
      const both = hall([null, null, null, thick]);
      expect(its({ ...both, s: press({ ...both, payload: "" }).next }), "and with him standing: he digs so once a fight").toEqual([2, undefined]);
    });

    it("with him felled, with no wall standing, or on any other turn it keeps to its own block, and one the noise brings always does", () => {
      expect(its(hall([null, thick], [{ key: "tender" }, { key: HOUND }]))).toEqual([2, undefined]);
      expect(its(hall([]))).toEqual([2, undefined]);
      expect(its(hall([null, thick], BOTH, 1))).toEqual([2, undefined]);
      const f = hall([null, thick], [MINER], 1);
      const come = edit(f.s, (es) => {
        const id = enemyId("delve_hound");
        addEnemy(es, id, { origin: arrivalOrigin(es, id), cast: null, ownStep: null, from: null });
      }, game);
      const two = press({ ...f, s: come, payload: "" }).next;
      expect(read(two, game).enc.enemies.map((e) => stateOfFoe(two, e.uid)).map((me) => [me?.at, me?.mines])).toEqual([[1, f.uids[1]], [1, undefined]]);
    });
  });

  it("a fight saved before it had a block gives it one as the next turn starts", () => {
    const f = fight([{ key: HOUND }], []);
    const old = edit(f.s, (_es, c) => void delete c.foes, game);
    const turn = press({ ...f, s: old });
    expect(turn.lost).toBe(16);
    expect(stateOfFoe(turn.next, f.foes[0]!)?.at).toBe(2);
  });
});
