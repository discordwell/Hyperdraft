// The rules data is the bible's section 2, complete and current.

import { describe, expect, it } from "vitest";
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
