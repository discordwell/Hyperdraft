// The Lamp-eater's question (mechanics/course/foes/hungry.ts; 2026-12-22): "Each turn it eats your newest light and does
// nothing else. With none to eat, it grabs you." Each turn is played as it was shown (`asShown`).

import { describe, expect, it } from "vitest";
import type { EnemyUid, GameState } from "../../../packages/core/src/index.ts";
import { defeatEnemies } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { dataFn } from "../mechanics/course/data.ts";
import { fedCount, lightsLit } from "../mechanics/course/ops/counts.ts";
import { kindId } from "../mechanics/course/kinds.ts";
import { takeLight } from "../mechanics/course/ops/lights.ts";
import { courseIn, edit, read } from "./helpers/course-fixture.ts";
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

describe("the Lamp-eater eats her newest light", () => {
  it("of two set in one Work the one further right, then the other, and does nothing else those turns; then it grabs her", () => {
    const f = fight(["lamp", null, "lamp"]);
    const [first, , second] = f.uids as readonly number[];
    expect(headOf(f)).toMatchObject({ name: "Feed", nothing: null, text: "Feed: eats your newest light" });
    const one = asShown(f);
    expect([eaten(one), one.lost, beside(one.next), lit(one.next)]).toEqual([[second], 0, [first], 1]);
    const two = asShown({ ...f, s: one.next, payload: "" });
    expect([eaten(two), two.lost, beside(two.next), lit(two.next)]).toEqual([[first], 0, [], 0]);
    expect(stateOfFoe(two.next, f.foes[0]!)?.holds).toEqual([second, first]);
    const three = { ...f, s: two.next, payload: "" };
    expect(headOf(three)).toMatchObject({ name: "Reach", text: "Reach 28 (reaches past your walls)" });
    expect(asShown(three).lost).toBe(28);
  });

  it.each([["Reach", 22, 28], ["Grasp", 22, 28]] as const)("with no light its %s reaches her past a wall", (move, regular, hard) => {
    for (const [on, n] of [[false, regular], [true, hard]] as const) {
      const t = asShown(fight([{ kind: "wall", tier: 4 }], { hard: on, foes: [{ ...EATER, move }] }));
      expect([eaten(t), t.lost]).toEqual([[], n]);
    }
  });

  it("a light does its work in the turn it is set: Light the Room lifts the row, and it eats the Lampstone set after it", () => {
    const f = fight(["lightroom", "lamp", "pick"]);
    const t = asShown(f);
    expect(eaten(t)).toEqual([f.uids[1]]);
    expect(t.hits).toEqual(asShown(fight(["lightroom", "lamp", "pick"], { foes: [{ key: "tender" }] })).hits);
  });

  it("the moment it falls every light it ate is lit again beside the course, and the rest of that Work counts it", () => {
    // Behind it a foe that gets nobody up again: a Mender would.
    const f = fight([{ stands: "lamp" }, "pick", "ineyes"], { foes: [{ ...EATER, hp: 1 }, { key: "gnawer" }] });
    const lamp = f.uids[0]!;
    const ate = edit(f.s, (_es, c) => void (c.foes![f.foes[0]!] = { ask: "hungry", holds: [lamp], own: { held: [takeLight(c, dataFn(game), c.built[0]!)] as never } }), game);
    expect([beside(ate), lit(ate)]).toEqual([[], 0]);
    const t = asShown({ ...f, s: ate });
    // The Mender gets it up again in the same turn, with nothing in it (2026-12-22, course/foes/tender.ts).
    expect([given(t), beside(t.next), lit(t.next), stateOfFoe(t.next, f.foes[0]!)]).toEqual([[lamp], [lamp], 1, { ask: "hungry" }]);
    const none = press({ ...f, s: edit(ate, (_es, c) => void (c.foes![f.foes[0]!] = { ask: "hungry" }), game) });
    const onSecond = (turn: { readonly hits: readonly (readonly [number, number])[] }) => turn.hits.filter(([foe]) => foe === f.foes[1]).length;
    expect([onSecond(t), onSecond(none)], "Lamp in the Eyes strikes once for each light").toEqual([1, 0]);
  });

  it("a Waymark's light goes out and the Cairn stays and counts; it burns there again when the eater falls", () => {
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
    expect([eaten(t), t.lost, courseIn(t.next, game).built.map((b) => [b.uid, b.lamp]), lit(t.next)]).toEqual([[f.uids[0]], 0, [[f.uids[0], undefined]], 0]);
  });

  it("the light of a fight lit from the start cannot be eaten, and one that has lost its move eats nothing", () => {
    expect(asShown(fight([], { lit: true })).lost).toBe(28);
    const still = asShown(fight(["lamp"], { foes: [{ ...EATER, stilled: true }] }));
    expect([eaten(still), still.lost, lit(still.next)]).toEqual([[], 0, 1]);
  });

  it("a Dry Fountain, the design's first turn, with a light lit before it: the pick is lifted to 24, the Miner falls, and the eater, at 59, spends its turn on the Lampstone", () => {
    const f = foeFight([{ key: "household" }, EATER], [{ kind: "lightroom", tier: 2 }, "lamp", { kind: "ineyes", tier: 3 }, null, { kind: "swing", tier: 2 }, { kind: "hail", tier: 2 }], {
      hard: true,
      before: (_es, c) => void c.built.push({ uid: 9001, card: kindId("lamp"), tier: 1, at: -1, width: 0, health: 0, flat: false, n: 0 }),
    });
    const t = asShown(f);
    expect([t.lost, eaten(t), read(t.next, game).enc.enemies.map((e) => [e.enemy, e.hp])]).toEqual([24, [f.uids[1]], [["delve_hungry", 59]]]);
  });

  it("a fight saved before it had a question goes on: it eats the light that stands", () => {
    const f = fight([{ stands: "lamp" }]);
    const old = edit(f.s, (_es, c) => void (delete c.foes, delete c.lightsSet), game);
    const one = press({ ...f, s: old });
    const two = press({ ...f, s: one.next, payload: "" });
    expect([...eaten(one), ...eaten(two)]).toEqual([f.uids[0]]);
  });
});
