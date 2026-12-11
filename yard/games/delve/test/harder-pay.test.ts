// What a harder fight pays (LN117, 2026-12-11, the maintainer; LN45 (3), the owner: "It's cool that you have some fights
// that are harder than others but does that give you any reward?"): each place's harder fight, won, pays ore beyond what
// was dug there, in its place's metal, about one raise at the forge; a plain fight and a boss pay what was dug and no
// more; the close says it; and the tuning's `harderOre` sets it, with 0 paying none.
//
// The fights are the pack's own, each foe at 1 health so the engine's quick player wins them in a Work or two: what a
// fight pays does not read a foe's health.

import { describe, expect, it } from "vitest";
import type { Game, GameEvent, GameState, LogEntry } from "../../../packages/core/src/index.ts";
import { legalAction, observe, step } from "../../../packages/core/src/index.ts";
import { fightPays, makeBot, payWords, publicModel } from "../../../packages/sim/src/index.ts";
import { game as pack } from "../content/index.ts";
import { fightId } from "../content/fights.ts";
import { STARTER, kindId } from "../mechanics/course/kinds.ts";
import { courseFaults } from "../mechanics/course/data.ts";
import { course } from "../mechanics/course/index.ts";
import { forgePrice, harderPay, harderPayWords, oreOf } from "../mechanics/course/forge.ts";
import { courseTuning } from "../mechanics/course/tuning.ts";
import type { CourseState, CourseTuning, DelveTuning } from "../mechanics/types.ts";
import { COURSE } from "../mechanics/types.ts";
import { fightStart } from "../players/record.ts";

const weak = (g: Game): Game => ({ ...g, content: { ...g.content, enemies: Object.fromEntries(Object.entries(g.content.enemies).map(([k, v]) => [k, { ...v, hp: 1 }])) as Game["content"]["enemies"] } });

function withCourse(change: Partial<CourseTuning>, g: Game = pack): Game {
  const tuning = g.content.tuning as DelveTuning;
  return { ...g, content: { ...g.content, tuning: { ...tuning, mech: { ...tuning.mech, course: { ...courseTuning(g), ...change } } } as Game["content"]["tuning"] } };
}

const flat = (entries: readonly LogEntry[]): GameEvent[] => entries.flatMap((x) => ("block" in x ? flat(x.children) : [x]));

/** One of the pack's fights, won: the ore dug in it, the ore the pack holds after it, and what the close said. */
function won(n: number, g: Game = pack): { readonly dug: number; readonly metal: number; readonly ore: Readonly<Record<number, number>>; readonly said: readonly string[] } {
  const game = weak(g);
  const bot = makeBot(game, { bot: "t2", t2: { beam: 4 } });
  let state: GameState = fightStart(game, { caseId: fightId(n), seed: 7, deck: STARTER.map((k) => ({ card: kindId(k), tier: 1 })), hp: 70, maxHp: 70, mech: null });
  let dug = 0;
  let metal = 0;
  const said: string[] = [];
  for (let i = 0; i < 200 && state.screen.screen === "encounter"; i++) {
    const c = state.screen.enc.mech![COURSE] as unknown as CourseState;
    const key = bot.decide(observe(game, state), publicModel(game, state)).key;
    const r = step(game, state, legalAction(game, state, key)!.action, { events: true });
    if (!r.ok) throw new Error(`fight ${n}: ${key} was refused`);
    // The course as the fight's last step left it: its last Work's digs are in the step's own events.
    const digs = flat(r.events).reduce((a, e) => (e.e === "mech" && e.by === COURSE && (e.ev === "dug" || e.ev === "quiet" || e.ev === "loosed") ? a + e.n : a), 0);
    dug = c.dug + c.loose + digs;
    metal = c.seam.metal;
    for (const e of flat(r.events)) if (e.e === "mech" && e.by === COURSE && e.ev === "harder") said.push(e.told ?? "");
    state = r.state;
  }
  expect(state.screen.screen, `fight ${n} is won`).toBe("reward");
  return { dug, metal, ore: oreOf(state.run.mech?.[COURSE] ?? null), said };
}

const total = (ore: Readonly<Record<number, number>>): number => Object.values(ore).reduce((a, b) => a + b, 0);

describe("a harder fight pays (LN117)", () => {
  const t = courseTuning(pack);

  it.each([
    [6, "the Ice Cave, on the meadow", 0],
    [13, "the Thing in the Lake, in the caves", 1],
    [19, "the Shield-bearer, in the Old Country", 2],
  ])("fight %i (%s) pays its place's ore beyond what was dug, in the place's metal, and says so", (n, _name, place) => {
    const pay = harderPay(pack, fightId(n));
    expect(pay).toEqual({ n: t.harderOre[place], metal: t.seamMetal[place] });
    const w = won(n);
    expect(w.metal).toBe(pay!.metal);
    expect(w.ore).toEqual({ [pay!.metal]: w.dug + pay!.n });
    expect(w.said).toEqual([`The harder fight pays ${harderPayWords(pay!)}.`]);
  });

  it("is about one raise at the forge: each place's pay is its forge price as first set", () => {
    for (const place of [0, 1, 2]) expect(t.harderOre[place]).toBe(forgePrice(t, t.seamMetal[place]!));
  });

  it.each([
    [2, "a plain fight"],
    [7, "the meadow's boss"],
  ])("fight %i (%s) pays what was dug and no more", (n) => {
    expect(harderPay(pack, fightId(n))).toBeNull();
    const w = won(n);
    expect(total(w.ore)).toBe(w.dug);
    expect(w.said).toEqual([]);
  });

  it("reads the tuning: another number is paid, and 0 pays none and says nothing", () => {
    const five = withCourse({ harderOre: [5, 4, 6] });
    const w5 = won(6, five);
    expect(total(w5.ore)).toBe(w5.dug + 5);
    const none = withCourse({ harderOre: [0, 0, 0] });
    expect(harderPay(none, fightId(6))).toBeNull();
    const w0 = won(6, none);
    expect(total(w0.ore)).toBe(w0.dug);
    expect(w0.said).toEqual([]);
  });

  // LN118 (2026-12-11, the maintainer): the course says as data what its close pays (core `Mechanic.pays`), read off the
  // same `harderPay`, so the harness's reading of a fight's pay (screen.harder-way, fights.harder-pays) counts the ore.
  // Without it the reading found the Ice Cave paying "nothing beyond a plain way that a word could draw".
  it.each([
    [6, 0],
    [13, 1],
    [19, 2],
    [2, null],
    [7, null],
  ])("says for fight %i what its close pays, and the harness reads it (LN118)", (n, place) => {
    const id = fightId(n);
    const said = course.pays?.(pack, id);
    expect(said, "the course states pays").toBeDefined();
    const w = won(n);
    const paidMore = total(w.ore) - w.dug;
    expect(paidMore, "the close pays what pays says").toBe(said!.reduce((a, p) => a + p.n, 0));
    const read = fightPays(pack).find((f) => f.case === id)!;
    if (place === null) {
      expect(said).toEqual([]);
      expect(read.pay.own ?? []).toEqual([]);
      return;
    }
    const pay = harderPay(pack, id)!;
    expect(said).toEqual([{ what: "ore", n: t.harderOre[place], words: harderPayWords(pay) }]);
    expect(read.pay.own).toEqual(said);
    expect(payWords(pack, read.pay)).toContain(harderPayWords(pay));
  });

  it("says what another tuning pays, as its close pays it (LN118)", () => {
    const five = withCourse({ harderOre: [5, 4, 6] });
    expect(course.pays?.(five, fightId(6))).toMatchObject([{ what: "ore", n: 5 }]);
    expect(course.pays?.(withCourse({ harderOre: [0, 0, 0] }), fightId(6))).toEqual([]);
  });

  it("is checked as the tuning's other lists are: three whole numbers, none below 0", () => {
    const faults = (g: Game) => courseFaults(g).filter((f) => f.path.endsWith("harderOre"));
    expect(faults(pack)).toEqual([]);
    expect(faults(withCourse({ harderOre: [3, 4] }))).not.toEqual([]);
    expect(faults(withCourse({ harderOre: [3, -1, 6] }))).not.toEqual([]);
  });
});
