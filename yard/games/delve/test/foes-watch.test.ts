// The Stair Watch's question (2026-12-22, the foes' round): a card laid in his lamplight draws his spear.

import { describe, expect, it } from "vitest";
import type { EncSim } from "../../../packages/core/src/index.ts";
import { changeStacks, observe } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { fightId } from "../content/fights.ts";
import { RISE } from "../content/statuses.ts";
import { saysOf } from "../mechanics/course/foes/index.ts";
import { LOWERS } from "../mechanics/course/foes/watch.ts";
import type { CourseView } from "../mechanics/course/words.ts";
import type { CourseState } from "../mechanics/types.ts";
import { read } from "./helpers/course-fixture.ts";
import type { FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight, stateOfFoe } from "./helpers/foe-fight.ts";

const WATCH: FoePut = { key: "watch" };
/** His lamp on block `on`, from 1. */
const lampOn = (...on: number[]) => (es: EncSim, c: CourseState): void => es.enc.enemies.forEach((e, i) => void (on[i] !== undefined && (c.foes![e.uid]!.at = on[i]! - 1)));
const turn = (row: Row, opts: Parameters<typeof foeFight>[2] = {}, foes: readonly FoePut[] = [WATCH]) => {
  const f = foeFight(foes, row, { hard: true, ...opts });
  const t = asShown(f);
  return { spears: t.signs.filter((s) => s.kind === "spear").map((s) => ("card" in s.on ? [f.uids.indexOf(s.on.card as never) + 1, s.n] : s)), lamps: t.signs.flatMap((s) => (s.kind === "lamp" && "block" in s.on ? [s.on.block + 1] : [])), lost: t.lost, next: t.next, foes: f.foes };
};
const STRIKE = 22;

describe("the Stair Watch's spear", () => {
  it("answers the card laid on the lit block once it has fired, 12 past walls on Hard and 8 on Regular, and Guard gained by then meets it", () => {
    expect(turn(["pick", null, null, null, "pick"])).toMatchObject({ spears: [[5, 12]], lost: 12 + STRIKE });
    expect(turn(["pick", null, null, null, "pick"], { hard: false })).toMatchObject({ spears: [[5, 8]], lost: 8 + 13 });
    expect(turn(["pick", null, null, "pick", null])).toMatchObject({ spears: [], lost: STRIKE });
    // A wall that holds takes the Strike and none of the spear; a Brace to its left takes some of it.
    expect(turn([{ kind: "wall", tier: 4 }, null, null, null, "pick"]).lost).toBe(12);
    expect(turn([{ stands: { kind: "wall", tier: 4, health: 60 } }, "brace", null, null, "pick"]).lost).toBeLessThan(12);
  });

  it("comes once for a card however wide and however often it fires, and for nothing that stood there already", () => {
    expect(turn([null, null, "sledge"], { before: lampOn(4) }).spears).toEqual([[3, 12]]);
    expect(turn([null, null, "swing", "chisel"], { before: lampOn(4) }).spears).toHaveLength(1);
    expect(turn([null, null, null, null, { stands: "cairn" }]).spears).toEqual([]);
  });

  // 2026-12-22: on Hard two in five of his fights cost the strongest player nothing, for he fell in the Work he came in.
  it("comes as he falls too on Hard, once, for a card in his light, whichever card felled him and whether that one has fired; on Regular it does not", () => {
    const low = [{ ...WATCH, hp: 9 }, { key: "hod", move: "Shore Up" }];
    const lit = { before: lampOn(4) };
    expect(turn(["pick", null, null, "pick"], lit, low)).toMatchObject({ spears: [[4, 12]], lost: 12 });
    expect(turn(["pick", "pick", null, "brace"], lit, low), "felled by the second card, with a third in his light").toMatchObject({ spears: [[4, 12]], lost: 12 });
    expect(turn(["pick", null, null, "pick"], { ...lit, hard: false }, low)).toMatchObject({ spears: [], lost: 0 });
    // What it asks is how the row is laid: nothing in his light, or Guard laid before it.
    expect(turn(["pick", null, "pick"], lit, low)).toMatchObject({ spears: [], lost: 0 });
    expect(turn(["pick", "brace", null, "pick"], lit, low).lost).toBeLessThan(12);
    // The card in his light has had its spear when a later one fells him.
    expect(turn(["pick", "pick"], { before: lampOn(1) }, low)).toMatchObject({ spears: [[1, 12]], lost: 12 });
  });

  it("does not come from one that has lost its move, standing or falling, and his lamp stays where it is", () => {
    expect(turn([null, null, null, null, { kind: "chisel", tier: 4 }], {}, [{ ...WATCH, hp: 9, stilled: true }, { key: "hod", move: "Shore Up" }])).toMatchObject({ spears: [], lost: 0 });
    const still = turn([null, null, null, null, "pick"], {}, [{ ...WATCH, stilled: true }]);
    expect(still).toMatchObject({ spears: [], lamps: [], lost: 0 });
    expect(stateOfFoe(still.next, still.foes[0]!)).toMatchObject({ at: 4, next: 3 });
  });

  it("is up while he lowers it, his opening in A Lamp on the Stair: a card in his light draws nothing, standing or falling, and one does from the turn after", () => {
    const opens = [{ ...WATCH, move: LOWERS }];
    const first = turn(["pick", null, null, null, "pick"], {}, opens);
    expect(first).toMatchObject({ spears: [], lamps: [4], lost: 0 });
    expect(stateOfFoe(first.next, first.foes[0]!)).toMatchObject({ at: 3, next: 2 });
    expect(stateOfFoe(first.next, first.foes[0]!)?.up).toBeUndefined();
    expect(turn(["pick", null, null, "pick"], { before: lampOn(4) }, [{ ...opens[0]!, hp: 9 }, { key: "hod", move: "Shore Up" }])).toMatchObject({ spears: [], lost: 0 });
    const lamp = game.content.cases["delve_a2_lamp" as never]!;
    const shows = (hard: boolean) => read(encounterState(game, { caseId: lamp.id, difficulty: hard ? "hard" : "regular", soured: false, deck: [], relics: [], flags: [], hp: 70 }, 1)).enc.enemies.map((e) => game.content.enemies[e.enemy]!.pattern.actions.find((x: { readonly id: string }) => x.id === e.intent!.action)!.name);
    expect([shows(false), shows(true)]).toEqual([[LOWERS, "Bite"], [LOWERS, "Bite"]]);
  });

  it("has his Rise in it", () => {
    expect(turn([null, null, null, null, "pick"], { before: (es) => changeStacks(es, { unit: "enemy", uid: es.enc.enemies[0]!.uid }, RISE, 2) })).toMatchObject({ spears: [[5, 14]], lost: 14 + STRIKE + 2 });
  });
});

describe("the Stair Watch's lamp", () => {
  it("lights the last block as his fight opens, and the page is told that block and the next", () => {
    const s = encounterState(game, { caseId: fightId(11), difficulty: "hard", soured: false, deck: [], relics: [], flags: [], hp: 70 }, 1);
    const v = observe(game, s).screen;
    const c = (v.view === "encounter" ? v.mech!["course"] : null) as unknown as CourseView;
    expect(c.foes[0]).toMatchObject({ ask: "watch", at: c.len - 1, next: c.len - 2 });
    // His lamp is one of her lights.
    expect([c.lights, c.lit]).toEqual([1, true]);
  });

  it("goes one block nearer her as he has moved, and from block 1 back to the last", () => {
    const t = turn(["pick"]);
    expect(t.lamps).toEqual([4]);
    expect(stateOfFoe(t.next, t.foes[0]!)).toMatchObject({ at: 3, next: 2 });
    expect(turn([null, "pick"], { before: lampOn(1) }).lamps).toEqual([5]);
  });

  it("never lights a block another Watch lights: the second comes in beside the first, and gives way where one goes round or stands still", () => {
    const two = [WATCH, WATCH];
    const f = foeFight(two, [null], { hard: true });
    expect(f.foes.map((u) => stateOfFoe(f.s, u)?.at)).toEqual([4, 3]);
    expect(turn(["pick"], {}, two).lamps).toEqual([4, 3]);
    expect(turn(["pick"], { before: lampOn(1, 5) }, two).lamps).toEqual([5, 4]);
    expect(turn(["pick"], { before: lampOn(5, 4) }, [WATCH, { ...WATCH, stilled: true }]).lamps).toEqual([3]);
  });

  it("settles the caves' night things while he stands, and they are Ravenous once he falls", () => {
    const ravenous = (s: Parameters<typeof read>[0]) => read(s).enc.enemies.map((e) => (e.statuses as Record<string, number>)["ravenous"] ?? 0);
    const beside: readonly FoePut[] = [{ ...WATCH, hp: 9 }, { key: "eel", move: "Bite" }];
    expect(ravenous(turn(["brace"], {}, beside).next)).toEqual([0, 0]);
    const felled = turn([{ kind: "pick", tier: 4 }], {}, beside);
    expect(felled.lost, "17, and 3 more in the dark").toBe(20);
    expect(ravenous(felled.next)).toEqual([3]);
  });

  it("asks in the design's words", () => {
    expect([false, true].map((hard) => saysOf("delve_watch", hard))).toEqual([": 8", ", even as he falls: 12"].map((n) => `A card laid in his lamplight draws his spear${n}, past walls. The lamp moves one block each turn.`));
  });
});
