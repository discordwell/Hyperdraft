// The fight log's run time and Habits on whole T2 runs (the rest of the fight log is fight-log-runs.soak.test.ts). The slow
// tier (loops-game, 2026-12-05): four T2 runs, each with two Habits added to the deck.

import { describe, expect, it } from "vitest";
import { noir as noirAsWritten } from "@yard/content-noir";
import { FightLog, fightTable, gameFromEnv, makeBot, newStats, playMeasuredRun, seedsOf } from "../src/index.ts";
import type { FightRunRow } from "../src/index.ts";

/** The game under YARD_TUNING's tuning (`pnpm game:soak --tuning NAME`), the default without it. */
const noir = gameFromEnv(noirAsWritten);

describe("a run's time and Habits", () => {
  it("books each run's wall time and each Habit's draws and plays as the run's own stats count them, and the table sums them", () => {
    const game = noir;
    const log = new FightLog(game);
    const bot = makeBot(game, { bot: "t2" });
    const rows: FightRunRow[] = [];
    const total = newStats();
    for (const sd of seedsOf("dev", 2, 900)) {
      log.begin();
      const stats = newStats();
      // Two Habits in every starting deck, so each run draws them.
      const row = playMeasuredRun(game, sd, bot, stats, { difficulty: "regular", cap: 20_000, tier0: "off", onStep: log.onStep, cards: ["filing_system", "mean_drunk"] });
      const r = log.finish(row, stats);
      expect(r.seconds).toBe(row.seconds);
      for (const id of ["filing_system", "mean_drunk"]) expect(r.habits[id], id).toEqual({ drawn: stats.cards[id]!.drawn, played: stats.cards[id]!.played });
      expect(Object.keys(r.habits).every((id) => game.content.cards[id as keyof typeof game.content.cards]!.type === "habit")).toBe(true);
      playMeasuredRun(game, sd, makeBot(game, { bot: "t2" }), total, { difficulty: "regular", cap: 20_000, tier0: "off", cards: ["filing_system", "mean_drunk"] });
      rows.push(r);
    }
    const t = fightTable(rows);
    const fs = t.runs.habits.find(([id]) => id === "filing_system")![1];
    expect(fs).toEqual({ drawn: total.cards["filing_system"]!.drawn, played: total.cards["filing_system"]!.played });
    expect(fs.drawn).toBeGreaterThan(0);
    expect(t.runs.seconds.max).toBe(Math.max(...rows.map((r) => r.seconds)));
  }, 1_800_000);
});
