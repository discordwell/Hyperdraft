// The Lamp-eater's question (mechanics/course/foes/hungry.ts; 2026-12-22): "Each turn it eats your newest light and grabs
// you. With none to eat, it grabs twice as hard." Each turn is played as it was shown (`asShown`).

import { describe, expect, it } from "vitest";
import type { EnemyUid, GameState } from "../../../packages/core/src/index.ts";
import { changeStacks, defeatEnemies, observe } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { act3FightId } from "../content/act3/fights.ts";
import { game } from "../content/index.ts";
import { CRACKS } from "../content/statuses.ts";
import { dataFn } from "../mechanics/course/data.ts";
import { fedCount, lightsLit } from "../mechanics/course/ops/counts.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import { takeLight } from "../mechanics/course/ops/lights.ts";
import { alone } from "./helpers/alone.ts";
import { courseIn, edit, read } from "./helpers/course-fixture.ts";
import { bareTurn } from "./helpers/first-turn.ts";
import type { FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight, headOf, press, stateOfFoe } from "./helpers/foe-fight.ts";

const EATER = { key: "hungry" } as const;
const fight = (row: Row, opts: { readonly hard?: boolean; readonly foes?: readonly FoePut[]; readonly lit?: boolean } = {}) => foeFight(opts.foes ?? [EATER], row, { hard: opts.hard !== false, len: 6, ...(opts.lit === true ? { lit: true } : {}) });
type Said = { readonly signs: readonly { readonly kind: string; readonly on: object }[] };
const lightsOf = (kind: "eats" | "gives") => (t: Said) => t.signs.filter((s) => s.kind === kind).map((s) => (s.on as { light: number }).light);
const eaten = lightsOf("eats");
const given = lightsOf("gives");
const lit = (s: GameState): number => lightsLit(courseIn(s, game), dataFn(game));
const beside = (s: GameState): readonly number[] => courseIn(s, game).built.filter((b) => b.at < 0).map((b) => b.uid);

describe("the Lamp-eater eats her newest light and grabs her", () => {
  it("of two set in one Work the one further right, then the other, with a grasp of 14, and 4 more for the one in it; then, with none, 28 and 8", () => {
    const f = fight(["lamp", null, "lamp"]);
    const [first, , second] = f.uids as readonly number[];
    expect(headOf(f)).toMatchObject({ name: "Feed", nothing: null, text: "Feed: 14 damage (reaches past your walls) and eats your newest light" });
    const one = asShown(f);
    expect([eaten(one), one.lost, beside(one.next), lit(one.next)]).toEqual([[second], 14, [first], 1]);
    const two = asShown({ ...f, s: one.next, payload: "" });
    expect([eaten(two), two.lost, beside(two.next), lit(two.next)]).toEqual([[first], 18, [], 0]);
    expect(stateOfFoe(two.next, f.foes[0]!)?.holds).toEqual([second, first]);
    const three = { ...f, s: two.next, payload: "" };
    expect(headOf(three)).toMatchObject({ name: "Reach", text: "Reach 36 (reaches past your walls)" });
    expect(asShown(three).lost).toBe(36);
  });

  it("two of them eat a light each, the first in the line the newest; with one light between them the second makes its whole move, and says so", () => {
    const pair = (row: Row, first: Partial<FoePut> = {}) => fight(row, { foes: [{ ...EATER, ...first }, EATER] });
    const heads = (f: ReturnType<typeof fight>) => f.foes.map((uid) => headOf(f, uid)?.name);
    const both = pair(["lamp", "lamp"]);
    const t = asShown(both);
    expect([heads(both), eaten(t), t.lost]).toEqual([["Feed", "Feed"], [both.uids[1], both.uids[0]], 28]);
    const one = pair(["lamp"]);
    const u = asShown(one);
    expect([heads(one), eaten(u), u.lost]).toEqual([["Feed", "Reach"], [one.uids[0]], 42]);
    // The first has lost its move, or falls to its Cracks as its turn starts: the light is the second's.
    const still = asShown(pair(["lamp"], { stilled: true }));
    expect([eaten(still), still.lost]).toEqual([[one.uids[0]], 14]);
    const cracked = pair(["lamp"], { hp: 1 });
    const v = asShown({ ...cracked, s: edit(cracked.s, (es) => void changeStacks(es, { unit: "enemy", uid: cracked.foes[0]! as EnemyUid }, CRACKS, 5), game) });
    expect([eaten(v), v.lost]).toEqual([[one.uids[0]], 14]);
  });

  it.each([["Reach", 22, 28], ["Grasp", 22, 28]] as const)("with no light its %s reaches her past a wall", (move, regular, hard) => {
    for (const [on, n] of [[false, regular], [true, hard]] as const) {
      const t = asShown(fight([{ kind: "wall", tier: 4 }], { hard: on, foes: [{ ...EATER, move }] }));
      expect([eaten(t), t.lost]).toEqual([[], n]);
    }
  });

  it("creeps in, eating nothing and striking nobody, whatever burns, and Feeds the turn after", () => {
    const f = fight([{ stands: "lamp" }], { foes: [{ ...EATER, move: "Creep In" }] }), t = asShown(f);
    expect([eaten(t), t.lost]).toEqual([[], 0]);
    expect(eaten(asShown({ ...f, s: t.next, payload: "" }))).toEqual([f.uids[0]]);
  });

  it("a light does its work in the turn it is set: Light the Room lifts the row, and it eats the Lampstone set after it", () => {
    const f = fight(["lightroom", "lamp", "pick"]);
    const t = asShown(f);
    expect(eaten(t)).toEqual([f.uids[1]]);
    expect(t.hits).toEqual(asShown(fight(["lightroom", "lamp", "pick"], { foes: [{ key: "tender" }] })).hits);
  });

  it("the moment it falls every light it ate is lit again beside the course, and the rest of that Work counts it", () => {
    const f = fight([{ stands: "lamp" }, "pick", "ineyes"], { foes: [{ ...EATER, hp: 1 }, { key: "tender" }] });
    const lamp = f.uids[0]!;
    const ate = edit(f.s, (_es, c) => void (c.foes![f.foes[0]!] = { ask: "hungry", holds: [lamp], own: { held: [takeLight(c, dataFn(game), c.built[0]!)] as never } }), game);
    expect([beside(ate), lit(ate)]).toEqual([[], 0]);
    const t = asShown({ ...f, s: ate });
    // The Mender gets it up again in the same turn, with nothing in it (2026-12-22, course/foes/tender.ts).
    expect([given(t), beside(t.next), lit(t.next), stateOfFoe(t.next, f.foes[0]!)]).toEqual([[lamp], [lamp], 1, { ask: "hungry" }]);
    const none = press({ ...f, s: edit(ate, (_es, c) => void (c.foes![f.foes[0]!] = { ask: "hungry" }), game) });
    const onMender = (turn: { readonly hits: readonly (readonly [number, number])[] }) => turn.hits.filter(([foe]) => foe === f.foes[1]).length;
    expect([onMender(t), onMender(none)], "Lamp in the Eyes strikes once for each light").toEqual([1, 0]);
  });

  it("a Lamp Cairn's light goes out and the Cairn stays and counts; it burns there again when the eater falls", () => {
    const f = fight([{ stands: "waymark" }], { foes: [EATER, { key: "tender" }] });
    const cairns = (s: GameState) => fedCount(courseIn(s, game), dataFn(game), "cairn");
    const t = asShown(f);
    expect([eaten(t), lit(f.s), lit(t.next), cairns(t.next)]).toEqual([[f.uids[0]], 1, 0, cairns(f.s)]);
    const fell = edit(t.next, (es) => void defeatEnemies(es, [f.foes[0]! as EnemyUid], "killed"), game);
    expect([lit(fell), beside(fell), courseIn(fell, game).built.map((b) => [b.uid, b.at])]).toEqual([1, [], [[f.uids[0], 0]]]);
  });

  it("a wall with a Lamp Niche's light goes dark and stands on", () => {
    const f = fight([{ stands: { kind: "wall", tier: 3 } }]);
    const s = edit(f.s, (_es, c) => void (c.built[0]!.lamp = true), game);
    const t = asShown({ ...f, s });
    expect([eaten(t), t.lost, courseIn(t.next, game).built.map((b) => [b.uid, b.lamp]), lit(t.next)]).toEqual([[f.uids[0]], 14, [[f.uids[0], undefined]], 0]);
  });

  it("the light of a fight lit from the start cannot be eaten, and one that has lost its move eats nothing", () => {
    expect(asShown(fight([], { lit: true })).lost).toBe(28);
    const still = asShown(fight(["lamp"], { foes: [{ ...EATER, stilled: true }] }));
    expect([eaten(still), still.lost, lit(still.next)]).toEqual([[], 0, 1]);
  });

  it("a Dry Fountain, the design's first turn, with two lights lit before it: the pick is lifted to 24, the Miner falls, and the eater, at 59, eats the Lampstone and grabs for 14", () => {
    const f = foeFight([{ key: "household", full: 100 }, { ...EATER, full: 155 }], [{ kind: "lightroom", tier: 2 }, "lamp", null, { kind: "ineyes", tier: 3 }, { kind: "swing", tier: 2 }, { kind: "hail", tier: 2 }], {
      hard: true,
      before: (_es, c) => void c.built.push(...[9001, 9002].map((uid) => ({ uid, card: kindId("lamp"), tier: 1 as const, at: -1, width: 0 as const, health: 0, flat: false, n: 0 }))),
    });
    const t = asShown(f);
    expect([t.lost, eaten(t), read(t.next, game).enc.enemies.map((e) => [e.enemy, e.hp])]).toEqual([24 + 14, [f.uids[1]], [["delve_hungry", 59]]]);
  });

  it("a fight saved before it had a question goes on: it eats the light that stands", () => {
    const f = fight([{ stands: "lamp" }]);
    const old = edit(f.s, (_es, c) => void (delete c.foes, delete c.lightsSet), game);
    const one = press({ ...f, s: old });
    const two = press({ ...f, s: one.next, payload: "" });
    expect([...eaten(one), ...eaten(two)]).toEqual([f.uids[0]]);
  });

  // 2026-12-22 (the first turn): both at once were 28 on turn one with nothing laid.
  it("in Lamp-eaters, where two stand together, the second sits turn one out; from then each strikes half as hard, on its head as it lands, and the one left standing goes on so", () => {
    const heads = (difficulty: "regular" | "hard", deck: "lamp" | "brace") => {
      const opens = alone(encounterState(game, { caseId: act3FightId(17), difficulty, soured: false, deck: [{ card: kindId(deck), upgraded: false }], relics: [], flags: [], hp: 70 }, 7));
      const s = bareTurn(opens);
      const f = { ...fight([]), s, payload: deck === "lamp" ? `${read(s, game).enc.piles.hand[0]!.uid}@0` : "", foes: read(s, game).enc.enemies.map((e) => e.uid as number) };
      const t = asShown(f);
      return { first: opens.run.hp - s.run.hp, said: f.foes.map((uid) => headOf(f, uid)!.text), lost: t.lost, f, t };
    };
    expect(heads("regular", "brace")).toMatchObject({ first: 11, said: ["Grasp 6x2 (reaches past your walls)", "Reach 11 (reaches past your walls)"], lost: 23 });
    const hard = heads("hard", "brace");
    expect(hard).toMatchObject({ first: 14, said: ["Grasp 7x2 (reaches past your walls)", "Reach 14 (reaches past your walls)"], lost: 28 });
    expect(heads("hard", "lamp")).toMatchObject({ said: ["Feed: 7 damage (reaches past your walls) and eats your newest light", "Reach 14 (reaches past your walls)"], lost: 21 });
    const one = { ...hard.f, s: edit(hard.f.s, (es) => void defeatEnemies(es, [hard.f.foes[0]! as EnemyUid], "killed"), game) };
    expect(asShown(one).lost).toBe(14);
  });

  it("Lamp-eaters, saved when the second came after the first, goes on: with the first felled the room is cleared", () => {
    const s = alone(encounterState(game, { caseId: act3FightId(17), difficulty: "hard", soured: false, deck: [{ card: kindId("pick"), upgraded: false }], relics: [], flags: [], hp: 70 }, 7));
    expect(read(s, game).enc.enemies.map((e) => e.enemy)).toEqual(["delve_hungry", "delve_hungry"]);
    const old = edit(s, (es) => void (es.enc.enemies.splice(1), (es.enc.enemies[0]!.hp = 1), es.enc.waves.push({ came: 0, due: null })), game);
    expect(observe(game, old).screen.view).toBe("encounter");
    expect(press({ ...fight([]), s: old, payload: `${read(old, game).enc.piles.hand[0]!.uid}@0` }).next.screen.screen).toBe("reward");
  });
});
