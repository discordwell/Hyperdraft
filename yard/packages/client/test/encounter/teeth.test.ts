// Teeth on screen (gameplay-client-asks.md, 2026-12-07; the owner, BRIEF 5.10 and 5.11: a fight that can be outlasted
// for ever is the conservative play winning, and a strong deck takes more risk and gains more power): the loft's
// countdown is a clock with its number and its interest a Grit chip; a Scene's action that lands nothing yet is the
// clock, its name the tooltip's, never greyed as doing nothing; an elite's lead says its take.

import { describe, expect, it } from "vitest";
import type { IntentView } from "@yard/core";
import { intentChips } from "../../src/encounter/chips.ts";

const ctx = { actor: null, you: { grit: 0, exposed: 0, shaken: 0, bleeding: 0 }, meter: null, steps: [] } as unknown as Parameters<typeof intentChips>[1];
const intent = (action: string, name: string, text: string, parts: IntentView["parts"] = []): IntentView => ({ action: action as IntentView["action"], name, text, hesitate: false, nothing: null, parts });

describe("a Scene's action that lands nothing yet", () => {
  it("the loft's countdown is the clock and its number, the last word of its text", () => {
    const [c] = intentChips(intent("interest_due_3", "Interest due", "Interest due in 3"), ctx);
    expect(c).toMatchObject({ sym: "clock", n: "3", family: "board", nothing: false });
    expect([c!.tip.title, c!.tip.line]).toEqual(["Interest due in 3", "In 3 turns the Ragman starts to gain Grit: 2, and 1 more every turn."]);
  });

  it("any other is the clock with its name as the tooltip's title, no number, never struck or greyed", () => {
    for (const name of ["Laying bets", "Boarded up"]) {
      const [c] = intentChips(intent(name.toLowerCase(), name, name), ctx);
      expect(c).toMatchObject({ sym: "clock", n: null, family: "board", nothing: false });
      expect(c!.tip.title).toBe(name);
    }
  });

  it("the interest itself is a Grit chip and its number", () => {
    const chips = intentChips(intent("interest", "Interest", "Interest: the Ragman gains 3 Grit", [{ part: "status", status: "grit", stacks: 3, on: "enemies" } as unknown as IntentView["parts"][number]]), ctx);
    expect(chips.map((c) => [c.sym, c.n])).toEqual([["grit", "+3"]]);
    expect(chips[0]!.tip.line).toBe("The Ragman gains 3 Grit. Next turn it is 4.");
  });
});

// The take's name on the reward screen is the engine's (RewardView.choice.take): test/run/read-by-eye.test.ts reads it there.
