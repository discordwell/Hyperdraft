// Acceptance: planted content (audit-players test 1). The tool is handed a generated game and must report its three
// plants (a two-card combination, a card whose spending beats its play, an upgrade worth far more than the others)
// and flag none of its decoys. PLANT_SEED picks another planted game (1 to 6); bin/plant-check.ts runs several.
// Two workers: the machine is shared.

import { describe, expect, it } from "vitest";
import { answers, plantGame } from "@yard/content-plant";
import { BUDGETS, ROLLOUT_PILOT, bossesOf, discover, renderReport } from "../src/index.ts";
import { plantVerdict } from "../src/plant.ts";

const SEED = Number(process.env["PLANT_SEED"] ?? 2);

describe(`discovery on planted game ${SEED}`, () => {
  // Promise: what the lab says of a game is so: what was planted is found, what was not is not told (2026-12-06).
  it("finds the pair, the spend card and the upgrade, and flags no decoy", async () => {
    const report = await discover({
      game: { module: "@yard/content-plant", export: `plant${SEED}` },
      difficulty: "regular",
      act: 1,
      reference: { bot: "t2" },
      second: ROLLOUT_PILOT,
      workers: 2,
      budget: BUDGETS.small,
      seed: SEED,
      fights: ["f_brute", "f_twins", "f_grower", "f_wall"].map((c) => ({ case: c, difficulty: "regular", hp: 40 })),
    });
    const v = plantVerdict(report, answers(SEED));
    expect(v.missed, JSON.stringify(v)).toEqual([]);
    expect(v.decoysFlagged, JSON.stringify(v)).toEqual([]);
    expect(v.pass).toBe(true);
  }, 900_000);

});
