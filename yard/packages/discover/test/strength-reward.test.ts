// A reward card's work in the starter it joins (HQ's not-built 1): a reward card that does most of the starter's work
// with nothing arranged fails as a starter card does (the second game's Drive Home: 58% of the damage for 28% of the
// effort). Judged by the measure's own line on planted readings, and read on the fixture's fights.

import { describe, expect, it } from "vitest";
import { caseId } from "@yard/core";
import { makeBot } from "@yard/sim";
import { walkStep } from "../../../harness/stop/balance.ts";
import type { StarterWork, StrengthLine, StrengthMeasured } from "../src/strength.ts";
import { STRENGTH_SHAPE, judgeStrength, rewardWorkOf } from "../src/strength.ts";
import type { Gauntlet } from "../src/types.ts";
import { fixture } from "../../sim/test/contract/fixture.ts";

const LINE: StrengthLine = { times: 2, bound: 1.5, share: 0.05, group: 2, work: 0.18 };

/** Fights in which the cards named take the damage and spend the effort given, with a little noise. */
function work(cards: readonly string[], dealt: readonly number[], effort: readonly number[]): StarterWork {
  const fights = 60;
  const noise = (i: number, k: number) => 1 + 0.1 * Math.sin(17 * i + 5 * k);
  return {
    fights,
    dealt: Array.from({ length: fights }, (_, i) => Object.fromEntries(cards.map((c, k) => [c, dealt[k]! * noise(i, k)]))),
    effort: Array.from({ length: fights }, (_, i) => Object.fromEntries(cards.map((c, k) => [c, effort[k]! * noise(i, k + 3)]))),
    cards: cards.map((c) => ({ card: c, name: c, copies: 1 })),
  };
}

const STARTER = ["Strike", "Guard", "Chisel", "Pick"];
const measured = (rewardWork: StrengthMeasured["rewardWork"]): StrengthMeasured => ({
  tool: "discover:strength", game: "test", contentHash: "", engineHash: "", difficulty: "hard", pilot: "t2", shape: STRENGTH_SHAPE, seed: 1, cases: [], hp: 70, starter: [], pool: [], drafts: [], cards: [],
  work: work(STARTER, [10, 9, 11, 10], [5, 5, 5, 5]), ...(rewardWork === undefined ? {} : { rewardWork }), spent: { fights: 0, threadHours: 0 },
});

describe("a reward card's work in the starter it joins", () => {
  it("a reward that takes most of the damage for little effort fails, named as a reward card", () => {
    const j = judgeStrength(measured([{ card: "Drive", work: work([...STARTER, "Drive"], [6, 5, 6, 5, 60], [5, 5, 5, 5, 3]) }]), LINE);
    expect(j.workFails.map((x) => [x.card, x.reward])).toEqual([["Drive", true]]);
    expect(j.rewardWork[0]!.dealt).toBeGreaterThan(0.6);
  });

  it("an ordinary reward passes; the starter's own reading is as it was", () => {
    const j = judgeStrength(measured([{ card: "Brace", work: work([...STARTER, "Brace"], [10, 9, 11, 10, 9], [5, 5, 5, 5, 5]) }]), LINE);
    expect(j.workFails).toEqual([]);
    expect(j.rewardWork.map((x) => x.card)).toEqual(["Brace"]);
    expect(judgeStrength(measured(undefined), LINE).rewardWork).toEqual([]);
  });

  it("is read on real fights: each reward card the starter does not hold, one copy added", () => {
    const starter = { deck: fixture.content.starterDeck.map((c) => [c, false] as const), relics: [] };
    const gauntlet: Gauntlet = { fights: [{ case: caseId("scaffold_first"), difficulty: "regular", hp: 60 }], shuffles: 10, seedBase: 4_200_000, death: 24 };
    const rows = rewardWorkOf({ game: fixture, bot: makeBot(fixture, { bot: "greedy" }), starter, gauntlet, credit: walkStep as never, cards: ["scaffold_heavy", fixture.content.starterDeck[0]!], fights: 4 });
    expect(rows.map((r) => r.card)).toEqual(["scaffold_heavy"]);
    expect(rows[0]!.work.fights).toBe(4);
    expect(rows[0]!.work.cards.map((c) => c.card)).toContain("scaffold_heavy");
  });
});
