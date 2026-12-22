// The Stone Hound's question (mechanics/course/foes/hound.ts; 2026-12-22): "It bites as your Work comes to its block,
// unless it falls first." Each turn is played as it was shown (`asShown`).

import { describe, expect, it } from "vitest";
import { addEnemy, arrivalOrigin, changeStacks, enemyId } from "../../../packages/core/src/index.ts";
import { BLINDED, RISE } from "../content/statuses.ts";
import { game } from "../content/index.ts";
import { edit } from "./helpers/course-fixture.ts";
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

  it("bites nothing in the turn it Growls, and 2 harder from the next: two of the three who open Stone Hounds", () => {
    const turn = asShown(fight([{ key: HOUND }, { key: HOUND, move: "Growl" }], []));
    expect([bites(turn), turn.lost]).toEqual([[[3, 16]], 16]);
    const kennel = opening("delve_fight_304" as never, { deck: [], relics: [], flags: [] }, 1);
    const lost = (a: typeof kennel, b: typeof kennel) => a.run.hp - b.run.hp;
    const second = bareTurn(kennel);
    expect([lost(kennel, second), lost(second, bareTurn(second))]).toEqual([16, 8 * 2 + 18 + 18]);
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

  it("one the noise brings takes the first block from 2 to 6 that no Hound has, and bites from her next Work", () => {
    const f = fight([{ key: HOUND }], [], false);
    const come = (n: number) => edit(f.s, (es) => {
      const id = enemyId("delve_hound");
      for (let i = 0; i < n; i++) addEnemy(es, id, { origin: arrivalOrigin(es, id), cast: null, ownStep: null, from: null });
    }, game);
    const two = { ...f, s: come(2) };
    const first = asShown(two);
    expect([bites(first), first.lost], "in the Work of the turn they came they do nothing").toEqual([[[3, 11]], 11]);
    expect(bites(asShown({ ...f, s: first.next, payload: "" })).map(([b]) => b)).toEqual([2, 3, 4]);
    // Six of them: the sixth has no block, and bites in the foes' turn.
    const six = asShown({ ...f, s: come(5) });
    expect(bites(six)).toEqual([[3, 11]]);
    const next = asShown({ ...f, s: edit(six.next, (es) => void (es.run.hp = 70), game), payload: "" });
    expect([bites(next).map(([b]) => b), next.lost > bites(next).reduce((n, [, hit]) => n + hit!, 0)]).toEqual([[2, 3, 4, 5, 6], true]);
  });

  it("a fight saved before it had a block gives it one as the next turn starts", () => {
    const f = fight([{ key: HOUND }], []);
    const old = edit(f.s, (_es, c) => void delete c.foes, game);
    const turn = press({ ...f, s: old });
    expect(turn.lost).toBe(16);
    expect(stateOfFoe(turn.next, f.foes[0]!)?.at).toBe(2);
  });
});
