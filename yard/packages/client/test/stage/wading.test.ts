// Sluice Gate Nine's strikers stand in the water by the far wall until Get the men out fills (act2.pictures.md: "the
// striking miners waist-deep by the far wall"). Regression (the Her Mark 4b look, finding 5): they stood raised onto the
// gate's wheel, small and dry above the water the stage draws from the fight line. Now they stand on the floor a step
// further back, and the stage draws each of them down to their own waterline, the waist at least, and no further.

import { describe, expect, it } from "vitest";
import { noir } from "@yard/content-noir";
import { Store } from "../../src/shared/app/store.ts";
import { firstTurnSession } from "../../src/shared/hooks/fixtures.ts";
import { ManualClock } from "../../src/shared/timeline/clock.ts";
import { STAGE } from "../../src/shared/layout/stand.ts";
import { WADE, WATER } from "../../src/stage/look.ts";
import { sceneNow } from "./stage-harness.ts";

function gate(): Store {
  const store = new Store({ game: noir, clock: new ManualClock(), storage: null, strict: true, randomSeed: () => 1 });
  store.setSettings({ speed: "instant" });
  store.load(firstTurnSession(noir, "sluice_gate_nine"));
  return store;
}

describe("the strikers in the flood", () => {
  it("stand in the water by the far wall, drawn down to their waist at least, and nobody else is cut", () => {
    const scene = sceneNow(gate())!;
    const pic = scene.picture;
    const strikers = scene.people.find((p) => p.who === "strikers")!;
    const level = scene.look.level!;
    expect(level.kind).toBe("water");
    // Upstage of the fight line, above the water drawn from it, and on the floor: their feet lower than the wheel's hub
    // (about half the plate's height), where the painted water stands.
    expect(strikers.feet.y).toBeLessThan(level.top);
    expect((strikers.feet.y - pic.y) / pic.h).toBeGreaterThan(0.6);
    expect((strikers.feet.y - pic.y) / pic.h).toBeLessThan(STAGE.feet);
    // Drawn to their waterline: everything of them below it is cut.
    const line = Math.max(...strikers.clip!.map((p) => p.y));
    expect(line).toBeCloseTo(strikers.feet.y - Math.max(WADE, WATER[level.boxes]!) * strikers.height, 6);
    expect(Math.min(...strikers.clip!.map((p) => p.y))).toBeLessThanOrEqual(strikers.feet.y - strikers.height);
    expect(scene.people.filter((p) => p.who !== "strikers").every((p) => p.clip === null || p.clip !== strikers.clip)).toBe(true);
  });
});
