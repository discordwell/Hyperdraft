// Blows from behind (mechanics/course/behind.ts; 2026-12-23, as asked): on Hard, in the fights of Acts 2 and 3 that are no
// boss's, a part of each blow comes from behind Wren from the fight's third turn on. It meets her Guard and no wall. Each
// turn is played as it was shown (`asShown`), so what the page forecasts is what lands.

import { describe, expect, it } from "vitest";
import type { EncSim } from "../../../packages/core/src/index.ts";
import { FIGHTS_TWO } from "../content/act2/fights.ts";
import { act3FightId } from "../content/act3/fights.ts";
import { fightId } from "../content/fights.ts";
import { game } from "../content/index.ts";
import type { CourseTuning } from "../mechanics/types.ts";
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
/** What the walls take of the turn's blows. */
const struck = (f: ReturnType<typeof at>): number => flat(work(f.s, f.payload, f.game).events).reduce((n, e) => (e.e === "mech" && e.ev === "walled" ? n + e.n : n), 0);

describe("a part of each blow comes from behind", () => {
  it("in Acts 2 and 3 from the second turn: half of it, rounded down, past every wall, and the walls take the rest", () => {
    for (const act of [2, 3] as const)
      for (const turn of [2, 3, 9]) {
        const f = at(BITE, [wall(200)], { act, turn });
        expect(asShown(f).lost, `Act ${act}, turn ${turn}`).toBe(REAR);
        expect(struck(f)).toBe(BLOW - REAR);
        expect(headOf(f)?.text).toBe(`Bite ${BLOW} (half of it from behind)`);
      }
  });
});
