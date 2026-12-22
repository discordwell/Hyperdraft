// The newcomer's fight dial over random positions (bots-check's test gaps, 2026-12-04; the other fight halves of the
// presets are presets.test.ts). The slow tier (loops-game, 2026-12-05): 60 positions searched by T2.

import { describe, expect, it } from "vitest";
import { noir as noirAsWritten } from "@yard/content-noir";
import { legalActions, step } from "@yard/core";
import { enc } from "../../content-noir/test/verify/helpers.ts";
import { T2_DEFAULTS, botOptions, determinize, encounterState, gameFromEnv, parseFlags, pickNear, rand, randomEncounterSetup, randomPolicy, searchTurn, splitFlags } from "../src/index.ts";

/** The game under YARD_TUNING's tuning (`pnpm game:soak --tuning NAME`), the default without it. */
const noir = gameFromEnv(noirAsWritten);

describe("the newcomer's fight dial (bots-calibrate's fit, fallible 7)", () => {
  // The dial picks among turn plans within its epsilon of the best, at random by a keyed roll. Over random positions
  // the newcomer's picks give up up to 7 HP-equivalents, and some give up more than the stale 4 would allow.
  it("picks plans up to 7 below the best, some of them more than 4 below", () => {
    const spec = parseFlags(splitFlags("--skill newcomer")).spec;
    const w = botOptions(spec).t2.weights;
    const gaps: number[] = [];
    for (let i = 0; i < 60 && gaps.length < 40; i++) {
      const r = rand(43_000_000 + i);
      let s = encounterState(noir, randomEncounterSetup(noir, r), 43_000_000 + i);
      for (let m = 0; m < r.below(4) && s.screen.screen === "encounter"; m++) {
        const next = step(noir, s, randomPolicy(r, legalActions(noir, s)).action, { events: false });
        if (next.ok) s = next.state;
      }
      if (s.screen.screen !== "encounter" || enc(s).pending !== null || enc(s).outcome !== null) continue;
      const plans = searchTurn(noir, determinize(noir, s, 7), { ...T2_DEFAULTS, weights: w }, { steps: 0 }).plans;
      // The dial as the bot draws it (bots.ts SearchBot.decide), keyed by the position.
      const pick = pickNear(plans, (p) => p.value, spec.fallible!, 44_000_000 + i);
      gaps.push(plans[0]!.value - pick.value);
    }
    expect(gaps.length).toBeGreaterThan(30);
    expect(Math.max(...gaps)).toBeLessThanOrEqual(7);
    expect(gaps.some((g) => g > 4)).toBe(true);
  }, 600_000);
});
