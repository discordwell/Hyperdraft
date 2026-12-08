// Teeth on screen (gameplay-client-asks.md, 2026-12-07; the owner, BRIEF 5.10 and 5.11: a fight that can be outlasted
// for ever is the conservative play winning, and a strong deck takes more risk and gains more power): the loft's
// countdown is a clock with its number and its interest a Grit chip; a Scene's action that lands nothing yet is the
// clock, its name the tooltip's, never greyed as doing nothing; an elite's lead says its take, and the take's reward screen is titled by its case.

import { describe, expect, it } from "vitest";
import type { CaseId, IntentView } from "@yard/core";
import { noir } from "@yard/content-noir";
import { intentChips } from "../../src/encounter/chips.ts";
import { takeTitle } from "../../src/run/Reward.tsx";
import type { JournalEntry } from "../../src/shared/session/journal.ts";

const ctx = { actor: null, you: { grit: 0, exposed: 0, shaken: 0, bleeding: 0 }, meter: null, steps: [] } as unknown as Parameters<typeof intentChips>[1];
const intent = (action: string, name: string, text: string, parts: IntentView["parts"] = []): IntentView => ({ action: action as IntentView["action"], name, text, hesitate: false, nothing: null, parts });

describe("a Scene's action that lands nothing yet", () => {
  it("the loft's countdown is the clock and its number, the last word of its text", () => {
    const [c] = intentChips(intent("interest_due_3", "Interest due", "Interest due in 3"), ctx);
    expect(c).toMatchObject({ sym: "clock", n: "3", family: "board", nothing: false });
    expect(c!.tip.title).toBe("Interest due in 3");
  });

  it("any other is the clock with its name as the tooltip's title, no number, never struck or greyed", () => {
    for (const name of ["Bets", "Scratching"]) {
      const [c] = intentChips(intent(name.toLowerCase(), name, name), ctx);
      expect(c).toMatchObject({ sym: "clock", n: null, family: "board", nothing: false });
      expect(c!.tip.title).toBe(name);
    }
  });

  it("the interest itself is a Grit chip and its number", () => {
    const chips = intentChips(intent("interest", "Interest", "Interest: the Ragman gains 1 Grit", [{ part: "status", status: "grit", stacks: 1, on: "enemies" } as unknown as IntentView["parts"][number]]), ctx);
    expect(chips.map((c) => [c.sym, c.n])).toEqual([["grit", "+1"]]);
  });
});

describe("an elite's take", () => {
  const sal = Object.values(noir.content.cases).find((c) => c.name === "Big Sal's Back Office")!.id as CaseId;
  const entry = (t: string, caseName: string | null): JournalEntry => ({ key: t, name: t, t: t as JournalEntry["t"], act: 1, day: 5, caseName, lines: [], hp: 50 });

  it("titles the card choice after the case's own card by the elite's name, and no other", () => {
    const blow = entry("play", "Big Sal's Back Office");
    expect(takeTitle(noir.content, sal, [blow, entry("takeRelic", null)], false)).toBeNull();
    expect(takeTitle(noir.content, sal, [blow, entry("takeRelic", null), entry("takeCard", null)], false)).toBe("Big Sal's take");
    expect(takeTitle(noir.content, sal, [blow, entry("takeRelic", null), entry("skipCard", null)], false)).toBe("Big Sal's take");
    // A soured lead pays no card, so the take is the first card choice.
    expect(takeTitle(noir.content, sal, [blow, entry("takeRelic", null)], true)).toBe("Big Sal's take");
    const normal = Object.values(noir.content.cases).find((c) => c.tier === "normal")!.id as CaseId;
    expect(takeTitle(noir.content, normal, [blow, entry("takeCard", null)], false)).toBeNull();
  });
  // The lead's take is checked on the case file's leads in test/run/read-by-eye.test.ts.
});
