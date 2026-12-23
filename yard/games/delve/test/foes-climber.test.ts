// The Ravine Climber (mechanics/course/foes/climber.ts; 2026-12-22, the foes' round): each turn played as it was shown,
// with the design's own numbers.

import { describe, expect, it } from "vitest";
import type { EncSim } from "../../../packages/core/src/index.ts";
import { changeStacks } from "../../../packages/core/src/index.ts";
import { encounterState } from "../../../packages/sim/src/index.ts";
import { game } from "../content/index.ts";
import { CRACKS } from "../content/statuses.ts";
import { read } from "./helpers/course-fixture.ts";
import { bareTurn } from "./helpers/first-turn.ts";
import type { FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight } from "./helpers/foe-fight.ts";

const CLIMBER: FoePut = { key: "climber" };
const HARD = { hard: true, lit: true } as const;
const lost = (foes: readonly FoePut[], row: Row, opts: Parameters<typeof foeFight>[2] = HARD): number => asShown(foeFight(foes, row, opts)).lost;

describe("Ravine Climber", () => {
  it("Grabs for 29 past her walls when nothing of hers hit it this Work, and Scratches for 14 when something did", () => {
    expect(lost([CLIMBER], [{ stands: { kind: "wall", health: 50 } }])).toBe(29);
    expect(lost([CLIMBER], ["pick"])).toBe(14);
    expect(lost([CLIMBER], [{ stands: { kind: "wall", health: 50 } }, "pick"])).toBe(0);
    expect(lost([CLIMBER], [], { lit: true })).toBe(15);
    expect(lost([CLIMBER], ["pick"], { lit: true })).toBe(8);
  });

  it("one great blow on the first leaves the other its arm; a hit that only strikes off its Guard counts, and Cracks do not", () => {
    expect(lost([CLIMBER, CLIMBER], ["pick"])).toBe(14 + 29);
    expect(lost([CLIMBER, CLIMBER], ["pick", "chisel"])).toBe(14 + 14);
    expect(lost([CLIMBER], ["pick"], { ...HARD, before: (es: EncSim) => void (es.enc.enemies[0]!.block = 30) })).toBe(14);
    expect(lost([CLIMBER], [], { ...HARD, before: (es: EncSim) => changeStacks(es, { unit: "enemy", uid: es.enc.enemies[0]!.uid }, CRACKS, 3) })).toBe(29);
  });

  it("climbs out as the Ravine opens, hit or not, and Grabs from the turn after", () => {
    const climbs: FoePut = { ...CLIMBER, move: "Climb Out" };
    expect([lost([climbs], []), lost([climbs], ["pick"])]).toEqual([6, 6]);
    const opens = asShown(foeFight([climbs], ["pick"], HARD));
    const shows = (s: typeof opens.next) => read(s).enc.enemies.map((e) => game.content.enemies[e.enemy]!.pattern.actions.find((x) => x.id === e.intent!.action)!.name);
    expect(shows(opens.next)).toEqual(["Grab"]);
    const ravine = encounterState(game, { caseId: "delve_a2_ravine" as never, difficulty: "hard", soured: false, deck: [], relics: [], flags: [], hp: 70 }, 1);
    expect(shows(ravine)).toEqual(["Climb Out", "Climb Out"]);
    expect(70 - bareTurn(ravine).run.hp).toBe(18);
  });

  it("does neither when it has lost its move", () => {
    expect(lost([{ ...CLIMBER, stilled: true }], [])).toBe(0);
  });
});
