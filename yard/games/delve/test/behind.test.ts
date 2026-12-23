// Blows from behind (mechanics/course/behind.ts; 2026-12-23, as asked): on Hard, in the fights of Acts 2 and 3 that are no
// boss's, a part of each blow comes from behind Wren from the fight's third turn on. It meets her Guard and no wall. Each
// turn is played as it was shown (`asShown`), so what the page forecasts is what lands.

import { describe, expect, it } from "vitest";
import type { EncSim } from "../../../packages/core/src/index.ts";
import { cloneState, observe } from "../../../packages/core/src/index.ts";
import { FIGHTS_TWO } from "../content/act2/fights.ts";
import { act3FightId } from "../content/act3/fights.ts";
import { fightId } from "../content/fights.ts";
import { game } from "../content/index.ts";
import { fromBehind } from "../mechanics/course/behind.ts";
import { COURSE_TUNING } from "../mechanics/course/tuning.ts";
import type { CourseView } from "../mechanics/course/words.ts";
import { courseLines } from "../mechanics/course/words.ts";
import type { CourseTuning } from "../mechanics/types.ts";
import { COURSE } from "../mechanics/types.ts";
import { flat, withTuning, work } from "./helpers/course-fixture.ts";
import type { FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight, headOf } from "./helpers/foe-fight.ts";

type At = { readonly act?: keyof typeof ROOMS; readonly turn?: number; readonly hard?: boolean; readonly tuning?: Partial<CourseTuning>; readonly lit?: boolean };
/** A room of each act that is no boss's, the last act's boss, and the one room whose data says it has no hole. */
const ROOMS = { 1: fightId(4), 2: fightId(9), 3: act3FightId(304), boss: game.content.acts[2]!.boss.fallback, foreman: FIGHTS_TWO.find((f) => f.key === "a2.foreman")!.id } as const;
/** A fight at a turn of an act: Hard, Act 3 and turn 3 where nothing else is said. */
const at = (foes: readonly FoePut[], row: Row, o: At = {}) =>
  foeFight(foes, row, {
    hard: o.hard !== false,
    len: 6,
    lit: o.lit !== false,
    room: ROOMS[o.act ?? 3],
    game: o.tuning === undefined ? game : withTuning(o.tuning, game),
    before: (es: EncSim) => {
      es.enc.turn = o.turn ?? 3;
    },
  });
const BITE = [{ key: "eel", move: "Bite" }] as const;
/** What the eel's Bite is on Hard, and the part of it from behind. */
const BLOW = 17, REAR = 8;
const wall = (health: number) => ({ stands: { kind: "wall", tier: 4, health } }) as const;
const viewOf = (f: { readonly s: Parameters<typeof observe>[1] }): CourseView => {
  const o = observe(game, f.s).screen;
  if (o.view !== "encounter") throw new Error("no fight");
  return o.mech![COURSE] as unknown as CourseView;
};
/** What the walls take of the turn's blows. */
const struck = (f: ReturnType<typeof at>): number => flat(work(f.s, f.payload, f.game).events).reduce((n, e) => (e.e === "mech" && e.ev === "walled" ? n + e.n : n), 0);

describe("a part of each blow comes from behind", () => {
  it("in Acts 2 and 3 from the third turn: half of it, rounded down, past every wall, and the walls take the rest", () => {
    for (const act of [2, 3] as const)
      for (const turn of [3, 4, 9]) {
        const f = at(BITE, [wall(200)], { act, turn });
        expect(asShown(f).lost, `Act ${act}, turn ${turn}`).toBe(REAR);
        expect(struck(f)).toBe(BLOW - REAR);
        expect(headOf(f)?.text).toBe(`Bite ${BLOW} (half of it from behind)`);
      }
  });

  it.each<[string, At]>([
    ["on the first turn", { turn: 1 }],
    ["on the second turn", { turn: 2 }],
    ["on Regular", { hard: false }],
    ["in Act 1", { act: 1 }],
    ["at a boss", { act: "boss" }],
    ["in the Foreman's fight", { act: "foreman" }],
  ])("nothing does %s: a wall takes the whole blow", (_say, o) => {
    const f = at(BITE, [wall(200)], o);
    expect(asShown(f).lost).toBe(0);
    expect(struck(f)).toBe(o.hard === false ? 11 : BLOW);
    expect(headOf(f)?.text).toBe(`Bite ${o.hard === false ? 11 : BLOW}`);
  });

  it("is a part of the blow and never on top of it: with nothing standing she loses what she would have lost", () => {
    for (const turn of [2, 3]) expect(asShown(at(BITE, [], { turn })).lost).toBe(BLOW);
  });

  it("her Guard meets the part from behind first, and what is left of it the front part before her walls do", () => {
    // A Brace gives 6: 8 of the blow come from behind and 9 from the front.
    for (const [braces, lost, walls] of [[1, 2, 9], [2, 0, 5], [3, 0, 0]] as const) {
      const f = at(BITE, [wall(200), ...Array.from({ length: braces }, () => "brace" as const)]);
      expect([asShown(f).lost, struck(f)], `${braces} Braces`).toEqual([lost, walls]);
    }
  });

  it("each hit of a blow is split by itself", () => {
    // Skitter: three hits of 7, so 3 of each from behind.
    const f = at([{ key: "crawler", move: "Skitter" }], [wall(200)]);
    expect(asShown(f).lost).toBe(9);
    expect(struck(f)).toBe(12);
  });

  it("Get Behind the Wall has her walls meet all of it", () => {
    const f = at(BITE, [wall(200), "getbehind"]);
    expect(asShown(f).lost).toBe(0);
  });

  it("a hit that reaches past walls comes whole, as its own words say", () => {
    const f = at([{ key: "climber", move: "Grab" }], [wall(200)]);
    expect(asShown(f).lost).toBe(29);
    expect(headOf(f)?.text).toBe("Grab 29 (reaches past your walls)");
  });

  it("the King's Miner's pick in her own Work is split, and a Stone Hound's bite is not", () => {
    expect(asShown(at([{ key: "household" }], [wall(200)])).lost).toBe(9);
    const bite = at([{ key: "hound" }], [wall(200)]);
    expect([asShown(bite).lost, headOf(bite)?.text]).toEqual([0, "Bite 16"]);
  });

  it("a blow that comes down on one wall is that wall's: the Fieldstone's Roll", () => {
    expect(asShown(at([{ key: "pebble", move: "Roll" }], [null, null, null, null, null, wall(200)])).lost).toBe(0);
  });
});

describe("the hole behind her", () => {
  it("shows from the first turn, one board gone on the second and both on the third, with its one line", () => {
    const says = "From turn 3 half of each blow comes from behind you. Walls do not stop it, Guard does.";
    for (const [turn, boards] of [[1, 2], [2, 1], [3, 0], [7, 0]] as const) expect(viewOf(at(BITE, [], { turn })).behind).toEqual({ from: 3, part: 1 / 2, boards, says });
    expect(courseLines(viewOf(at(BITE, [], { turn: 1 })) as never)).toContain(`  ${says}`);
    for (const o of [{ hard: false }, { act: 1 }, { act: "boss" }, { act: "foreman" }] as const) expect(viewOf(at(BITE, [], o)).behind).toBeUndefined();
  });

  it("the log says how much of a blow came from behind", () => {
    const f = at(BITE, [wall(200)]);
    const told = flat(work(f.s, f.payload, game).events).flatMap((e) => (e.e === "mech" && e.ev === "behind" ? [[e.n, e.told, e.about?.foe]] : []));
    expect(told).toEqual([[REAR, `${REAR} of Lake Eel's blow comes from behind you.`, f.foes[0]]]);
  });

  it("the act has its own turn and part, by the tuning", () => {
    const tuning: Partial<CourseTuning> = { behindFrom: [0, 0, 2], behindPart: [0, 1 / 2, 1 / 3] };
    expect(asShown(at(BITE, [wall(200)], { act: 2, tuning })).lost).toBe(0);
    const f = at(BITE, [wall(200)], { turn: 2, tuning });
    expect([asShown(f).lost, headOf(f)?.text]).toEqual([5, `Bite ${BLOW} (a third of it from behind)`]);
    expect([fromBehind(30, 1 / 3), fromBehind(1, 1 / 2), fromBehind(0, 1 / 2)]).toEqual([10, 0, 0]);
    expect([COURSE_TUNING.behindFrom, COURSE_TUNING.behindPart]).toEqual([[0, 3, 3], [0, 1 / 2, 1 / 2]]);
  });

  it("a fight saved before there was such a rule goes on, and the hole is as open as its turn has it", () => {
    const f = at(BITE, [wall(200)]);
    const saved = cloneState(JSON.parse(JSON.stringify(f.s)));
    expect(viewOf({ s: saved }).behind?.boards).toBe(0);
    expect(asShown({ ...f, s: saved }).lost).toBe(REAR);
  });
});
