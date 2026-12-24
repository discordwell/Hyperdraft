// The rules data is the bible's section 2, complete and current.

import { describe, expect, it } from "vitest";
import { cardId, caseId, observe, spendAction, step } from "@yard/core";
import { noir } from "@yard/content-noir";
import { renderObservation } from "@yard/protocol";
import { encounterState } from "@yard/sim";
import { extractFromBible, extractRules, loadRules, numberingProblems } from "../src/rules.ts";

describe("rules extraction", () => {
  // The count grows as the bible gains rules; what must hold is every number from 1 to the last, once each.
  it("finds every numbered rule of the bible, 1 to the last, each once, in 15 sections", () => {
    const book = extractFromBible();
    expect(book.rules.length).toBeGreaterThanOrEqual(164);
    expect(book.rules.map((r) => r.n)).toEqual(Array.from({ length: book.rules.length }, (_, i) => i + 1));
    expect(book.sections.map((s) => s.id)).toEqual(Array.from({ length: 15 }, (_, i) => `2.${i + 1}`));
    expect(numberingProblems(book)).toEqual([]);
  });

  it("data/rules.json is the bible as it stands (run `pnpm --filter @yard/wiki rules` after a rules change)", () => {
    expect(loadRules()).toEqual(extractFromBible());
  });

  it("reads order marks, bold terms and citations", () => {
    const book = extractRules(
      [
        "## 2. The rules",
        "### 2.1 Things",
        "1. **Exhaust:** after you play this card, it leaves (rule 3).",
        "2. **(order)** First this, then rules 3 to 4.",
        "### 2.2 More",
        "3. A rule.",
        "4. **Fill N** puts N wilds.",
        "## 3. The numbers",
        "5. Not a rule.",
      ].join("\n"),
    );
    expect(book.rules.map((r) => [r.n, r.section, r.order, r.terms, r.cites])).toEqual([
      [1, "2.1", false, ["Exhaust"], [3]],
      [2, "2.1", true, [], [3, 4]],
      [3, "2.2", false, [], []],
      [4, "2.2", false, ["Fill N"], []],
    ]);
    expect(book.rules[1]!.text).toBe("First this, then rules 3 to 4.");
  });

  it("reports gaps and repeats", () => {
    const book = extractRules(["## 2. R", "### 2.1 A", "1. a", "3. c", "3. c again"].join("\n"));
    expect(numberingProblems(book)).toEqual(["rule 2 is missing", "rule 3 appears 2 times"]);
  });
});

// Regression: rule 155 said an action that does nothing shows no intent, while the screen has named that action since
// 4e6af76c. The maintainer's decision 1 (2026-12-04) made it one sentence: the action shows, dashed with 0. This holds
// the rule and the screen together.
describe("rule 155 against the screen", () => {
  const rule = loadRules().rules.find((r) => r.n === 155)!.text;
  // Big Sal's Back Office: two Ducks' keys fill Talk terms, so Sal stands beside his boy on turn 1 (encounter v2 6.4; one
  // boy since tune-fights, 2026-12-06), just in: he sits enemy turn 1 out (rule 54, 2026-12-06), opens with Shakedown on
  // turn 2, and his Call the Boys on turn 3 brings no one (rule 55).
  const deck = Array.from({ length: 10 }, () => ({ card: cardId("duck"), upgraded: false }));
  const opening = encounterState(noir, { caseId: caseId("big_sals_back_office"), difficulty: "regular", soured: false, deck, relics: [], flags: [], hp: 70 }, 1);
  const hand = opening.screen.screen === "encounter" ? opening.screen.enc.piles.hand.map((h) => h.uid) : [];
  const turn2 = step(noir, opening, spendAction(hand.slice(0, 2)), { events: false });
  if (!turn2.ok) throw new Error("ending turn 1 was refused");
  const turn3 = step(noir, turn2.state, spendAction([]), { events: false });
  if (!turn3.ok) throw new Error("ending turn 2 was refused");
  const lines = renderObservation(observe(noir, turn3.state)).split("\n");

  // A pause, whatever the reason (2026-12-24; client chips.ts `pause`): it was his move's own glyph, dashed, with 0.
  it("shows whoever does nothing now with a pause, as the rule says, and the text screen names the move", () => {
    expect(rule).toContain("whoever does nothing if you end your turn now shows a pause, whatever the reason");
    const v = observe(noir, turn3.state).screen;
    const sal = v.view === "encounter" ? v.enemies.find((e) => e.name === "Big Sal") : undefined;
    expect(sal?.intent).toMatchObject({ nothing: "noEffect", parts: [{ part: "arrives", arrivals: [{ name: "Goon", count: 0 }] }] });
    expect(lines.find((l) => l.startsWith("  Big Sal"))).toContain("; “Call the Boys: 1 Goon arrives, up to 1 Goon” does nothing now");
  });

  it("an action with no glyph, a Scene with no pattern, shows nothing", () => {
    // Sal's room by the words table's name (2026-12-09).
    expect(lines).toContain("Scene: Sal's Office; does nothing");
  });
});
