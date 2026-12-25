// Fault Line passes on the Cracks of every foe that falls, and not only of one the Work fells (2026-12-22): to the front
// foe, or to the next to come in where none stands. Played with the pack's own foes, each turn as it is shown before Work.

import { describe, expect, it } from "vitest";
import type { EncSim, GameState } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import type { CourseState } from "../../mechanics/types.ts";
import { read } from "../helpers/course-fixture.ts";
import type { FoePut, Row } from "../helpers/foe-fight.ts";
import { asShown, foeFight } from "../helpers/foe-fight.ts";

type Held = Record<string, number>;
const cracksOf = (s: GameState): number[] => read(s, game).enc.enemies.map((e) => (e.statuses as Held)["cracks"] ?? 0);
/** The front foes' Cracks, in the line's order. */
const cracked = (...ns: number[]) => (es: EncSim): void => ns.forEach((n, i) => void ((es.enc.enemies[i]!.statuses as Held)["cracks"] = n));

const STANDS: Row = [{ stands: "faultline" }];
const fight = (foes: readonly FoePut[], row: Row, before: (es: EncSim, c: CourseState) => void) => foeFight(foes, row, { lit: true, before });

describe("Fault Line: a foe its own Cracks fell as its turn starts", () => {

  // Regression (2026-12-22, seen in a Cracks deck's Crawlers): nobody stood in the line, so the Cracks lay there until the next wave.
  it("leaves them to a Crawler, which stands in no line, felled by the Cracks or by the Work", () => {
    const crawlers = (row: Row) => asShown(fight([{ key: "crawler", hp: 5, full: 40 }, { key: "crawler", full: 40 }], row, (es, c) => {
      cracked(6)(es);
      es.enc.enemies.forEach((e, i) => void (c.foes![e.uid]!.at = [3, 4][i]!));
    }));
    expect(cracksOf(crawlers(STANDS).next)).toEqual([6]);
    expect(cracksOf(crawlers([...STANDS, null, null, "pick"]).next)).toEqual([6]);
  });
});
