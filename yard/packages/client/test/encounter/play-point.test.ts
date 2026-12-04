// Regression (2026-12-03): a played card hung at the midpoint of Augie's feet
// and the intent lane, over his punching arm, so the pose a play causes (SPEC
// §8.2) was hidden behind the card at 1440 and at 1024. The play point now
// hangs right of Augie's body and left of every enemy's intent chips, inside the stage.

import { describe, expect, it } from "vitest";
import { encounterModel } from "../../src/encounter/model.ts";
import { assets, cellar, frameAt, s1 } from "./helpers.ts";

describe("the play point", () => {
  for (const [w, h] of [
    [1440, 900],
    [1024, 768],
  ] as const) {
    for (const [name, open] of [
      ["one Ragpicker", s1],
      ["six Sewer Rats", cellar],
    ] as const) {
      it(`clears Augie and the intents with ${name} at ${w} by ${h}`, async () => {
        await assets();
        const { store } = open();
        const m = encounterModel(store.getSnapshot(), frameAt(w, h), store.game.content)!;
        const p = m.playPoint;
        const { augie, stage, chips } = m.layout;
        // Augie's punching arm reaches about 0.4 of his height right of his feet.
        expect(p.x).toBeGreaterThan(augie.feet.x + augie.height * 0.4);
        expect(p.x + p.w).toBeLessThanOrEqual(chips[0]!.x);
        expect(p.y).toBeGreaterThanOrEqual(stage.y);
        expect(p.y + p.h).toBeLessThan(augie.feet.y - augie.height * 0.4);
      });
    }
  }
});
