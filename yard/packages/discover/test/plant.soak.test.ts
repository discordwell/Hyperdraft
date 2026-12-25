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

  it("with whole runs: takes its fights and bounds from the reference's runs, forces each kind of action, and still finds the plants", async () => {
    const report = await discover({
      game: { module: "@yard/content-plant", export: `plant${SEED}` },
      difficulty: "regular",
      act: 1,
      reference: { bot: "t2" },
      second: null,
      workers: 2,
      budget: { ...BUDGETS.small, fights: 24, confirmFights: 32, harvest: 30, armRuns: 12, regret: 6, refit: true },
      seed: SEED,
    });
    // The gauntlet holds every boss of the act, from runs on seeds of their own.
    expect(report.gauntletFrom).toBe("bosses and deaths");
    for (const boss of bossesOf(plantGame(SEED).game, 1)) expect(report.gauntlet.fights.map((f) => f.case)).toContain(boss);
    expect(report.bounds.length).toBeGreaterThan(0);
    expect(report.bounds[0]!.bounds.adds).toBeGreaterThan(0);
    // Whole runs: every kind of action that was forced has an arm, and the gap names decisions.
    expect(report.runs).not.toBeNull();
    expect(report.runs!.actions.length).toBeGreaterThan(2);
    expect(report.runs!.actions.some((a) => a.never !== null)).toBe(true);
    expect(report.runs!.guided).not.toBeNull();
    expect(report.runs!.gap.length).toBeGreaterThan(0);
    // The pilot was looked at: a ladder and a regret, each a number with its interval.
    expect(report.refit!.ladder.length).toBeGreaterThan(0);
    expect(report.regret!.positions).toBeGreaterThan(0);
    expect(Number.isFinite(report.regret!.mean.mean)).toBe(true);
    // Every best build is one a run could reach.
    for (const b of report.builds) expect(b.reachedBy.length, b.text).toBeGreaterThan(0);
    const v = plantVerdict(report, answers(SEED));
    expect(v.decoysFlagged, JSON.stringify(v)).toEqual([]);
    expect(v.found, JSON.stringify(v)).toContain("spend");
    expect(v.found, JSON.stringify(v)).toContain("upgrade");
    // The report renders, with every section.
    const text = renderReport(report);
    for (const head of ["## Findings", "## (a)", "## (b)", "## (c)", "## (e)", "## Cost"]) expect(text).toContain(head);
  }, 1_200_000);

  it("past its deadline, skips the stages that can be given up and still reports", async () => {
    const report = await discover({
      game: { module: "@yard/content-plant", export: `plant${SEED}` },
      difficulty: "regular",
      act: 1,
      reference: { bot: "t2" },
      second: null,
      workers: 2,
      budget: { ...BUDGETS.small, fights: 24, confirmFights: 32, refit: true, regret: 6, laterStress: 1.5 },
      seed: SEED,
      fights: ["f_brute", "f_twins", "f_grower", "f_wall"].map((c) => ({ case: c, difficulty: "regular", hp: 40 })),
      deadlineMinutes: 0,
    });
    expect(report.skipped).toHaveLength(3);
    expect(report.best.out).toEqual([]);
    expect(report.refit).toBeNull();
    expect(report.regret).toBeNull();
    // What cannot be given up is there: card values, the search's builds, the horizon, the findings.
    expect(report.cards.length).toBe(13);
    expect(report.builds.length).toBeGreaterThan(0);
    expect(report.later!.mechanics.length).toBeGreaterThan(0);
    expect(report.findings.some((f) => f.holds)).toBe(true);
    const text = renderReport(report);
    expect(text).toContain("**Not run**");
    expect(text).toContain("The horizon");
  }, 900_000);
});
