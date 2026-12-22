// The Ravine Climber (mechanics/course/foes/climber.ts; 2026-12-22, the foes' round): each turn played as it was shown,
// with the design's own numbers.

import { describe, expect, it } from "vitest";
import type { EncSim } from "../../../packages/core/src/index.ts";
import { changeStacks } from "../../../packages/core/src/index.ts";
import { CRACKS } from "../content/statuses.ts";
import type { FoePut, Row } from "./helpers/foe-fight.ts";
import { asShown, foeFight } from "./helpers/foe-fight.ts";

const CLIMBER: FoePut = { key: "climber" };
const HARD = { hard: true, lit: true } as const;
const lost = (foes: readonly FoePut[], row: Row, opts: Parameters<typeof foeFight>[2] = HARD): number => asShown(foeFight(foes, row, opts)).lost;

describe("Ravine Climber", () => {
  it("Grabs for 24 past her walls when nothing of hers hit it this Work, and Scratches for 12 when something did", () => {
    expect(lost([CLIMBER], [{ stands: { kind: "wall", health: 50 } }])).toBe(24);
    expect(lost([CLIMBER], ["pick"])).toBe(12);
    expect(lost([CLIMBER], [{ stands: { kind: "wall", health: 50 } }, "pick"])).toBe(0);
    expect(lost([CLIMBER], [], { lit: true })).toBe(15);
    expect(lost([CLIMBER], ["pick"], { lit: true })).toBe(8);
  });

  it("one great blow on the first leaves the other its arm; a hit that only strikes off its Guard counts, and Cracks do not", () => {
    expect(lost([CLIMBER, CLIMBER], ["pick"])).toBe(12 + 24);
    expect(lost([CLIMBER, CLIMBER], ["pick", "chisel"])).toBe(12 + 12);
    expect(lost([CLIMBER], ["pick"], { ...HARD, before: (es: EncSim) => void (es.enc.enemies[0]!.block = 30) })).toBe(12);
    expect(lost([CLIMBER], [], { ...HARD, before: (es: EncSim) => changeStacks(es, { unit: "enemy", uid: es.enc.enemies[0]!.uid }, CRACKS, 3) })).toBe(24);
  });

  it("does neither when it has lost its move", () => {
    expect(lost([{ ...CLIMBER, stilled: true }], [])).toBe(0);
  });
});
