// Whole runs on the planted game: recorded, forced, and read into a gauntlet and bounds.

import { describe, expect, it } from "vitest";
import { makeBot } from "@yard/sim";
import { noir } from "@yard/content-noir";
import { plantGame } from "@yard/content-plant";
import { legalActions, newRun, seed } from "@yard/core";
import { boundsFrom, decoyReadings, estimate, gauntletFrom, kindOf, numbers, plantVerdict, recordRun, shrink, startOf } from "../src/index.ts";
import type { Finding, Force, Report, RunRecord } from "../src/index.ts";

const { game, answers } = plantGame(1);
const spec = { bot: "greedy" as const };
const bot = makeBot(game, spec);
const play = (force: readonly Force[], s = 11): RunRecord => recordRun(game, bot, spec, { difficulty: "regular", act: 1, force, guide: null, uses: true }, s);

describe("a recorded run", () => {
  const plain = play([]);

  // Promise: the same seed and player give the same run (2026-12-06).
  it("is the same run for the same seed", () => {
    expect(play([])).toEqual(plain);
  });

});
