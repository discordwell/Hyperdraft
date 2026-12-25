// DESIGN.md 4.2, item 3: a claim can hold on held-out fights and be a habit of the pilot that read it. On the probe
// game the lab twice flagged a card that can never be played as a pair with a plain card; it held on held-out fights,
// and with the rollout pilot the pair was gone (yard/notes/discover-verify.md, section 1.4). Every lab claim that holds
// on the held-out fights is now read again by a second pilot.
//
// The proof plants a habit: the lab's pilot never plays one card (a usage rule, a mask on the game it plays). To that
// pilot the card's play is worth nothing, so it reads the card's weak text on being spent as the card's best use, and
// that reading holds on its own held-out fights. The second pilot, the rollout pilot with no such habit, plays the card
// for its hit and drops the claim. The planted game's real spend card holds by both pilots. Two workers.

import { join } from "node:path";
import { beforeAll, describe, expect, it } from "vitest";
import { PLANT_FIGHTS } from "@yard/content-plant";
import { BUDGETS, ROLLOUT_PILOT, discover } from "../src/index.ts";
import type { Finding, Report } from "../src/index.ts";
import { habitCard, spendCard } from "./fixtures/habit.ts";

const game = { module: join(import.meta.dirname, "fixtures", "habit.ts"), export: "habit2" };
const spendOf = (r: Report, card: string): Finding | undefined => r.findings.find((f) => f.kind === "spend" && f.subject[0] === card);

describe("a habit of one pilot", () => {
  let report: Report;
  beforeAll(async () => {
    report = await discover({
      game,
      difficulty: "regular",
      act: 1,
      reference: { bot: "t2" },
      pilot: { bot: { bot: "t2" }, rules: [{ card: habitCard, mode: "noPlay" }] },
      second: ROLLOUT_PILOT,
      workers: 2,
      budget: BUDGETS.small,
      seed: 3,
      fights: PLANT_FIGHTS.map((c) => ({ case: c, difficulty: "regular", hp: 40 })),
      // The claims in the shell are the proof; the best build's stages are given up.
      deadlineMinutes: 0,
    });
  }, 1_800_000);

  it("is a claim the habit's pilot makes and keeps on its own held-out fights", () => {
    const f = spendOf(report, habitCard);
    expect(f, JSON.stringify(report.findings)).toBeDefined();
    expect(f!.confirm!.lo).toBeGreaterThan(0);
  });

  // Promise: a claim that is one player's habit is not told as the game's (2026-12-07, DESIGN 4.2 item 3).
  it("is dropped when the second pilot reads it", () => {
    const f = spendOf(report, habitCard)!;
    expect(f.second).not.toBeNull();
    expect(f.holds).toBe(false);
    expect(f.failed).toBe("second pilot");
  });

  it("a real claim of the same kind holds by both pilots", () => {
    const f = spendOf(report, spendCard);
    expect(f, JSON.stringify(report.findings)).toBeDefined();
    expect(f!.second).not.toBeNull();
    expect(f!.holds).toBe(true);
  });
});
