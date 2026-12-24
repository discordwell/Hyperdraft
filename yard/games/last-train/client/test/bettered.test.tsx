// What the engine shed's work makes of each card, written on it in its place (packages/shell/src/ui/card/diff.ts
// `changeIn`): read from the card's own data, so a card added or tuned is written by itself. From yard/:
//   node_modules/.bin/vitest run --config games/last-train/client/vitest.config.ts test/bettered.test.tsx

import { describe, expect, it } from "vitest";
import { cardTextAt } from "../../../../packages/core/src/index.ts";
import { changeIn } from "../../../../packages/shell/src/ui/card/diff.ts";
import { BOTTLE_KEYS } from "../../content/bottles.ts";
import { game } from "../../content/index.ts";
import { cardSides } from "../sides.ts";

// Doctor Sulfur's bottles last one turn, and nothing betters them.
const bettered = Object.values(game.content.cards).flatMap((c) => (c.type === "junk" || (BOTTLE_KEYS as readonly string[]).includes(String(c.id)) ? [] : [c]));
const partsOf = (c: (typeof bettered)[number], tier: 0 | 1) => {
  const text = cardTextAt({ game, combat: null }, c, tier);
  return cardSides(text) ?? [{ name: "", mark: "", text }];
};

describe("every card as it is bettered", () => {
  it("says the whole of what the card will say, and shows on it where it changed", () => {
    expect(bettered.length).toBeGreaterThan(100);
    for (const c of bettered) {
      const [was, now] = [partsOf(c, 0), partsOf(c, 1)];
      const cheaper = c.base.cost !== c.upgraded.cost;
      let changes = cheaper ? 1 : 0;
      // The same parts: one that still costs what it did says so once the card's own cost is another.
      expect(now.length, c.id).toBe(was.length);
      const unnumbered = (parts: typeof now) => parts.map((s) => s.name.replace(/\d+/g, "#"));
      if (!cheaper) expect(unnumbered(now), c.id).toEqual(unnumbered(was));
      now.forEach((side, i) => {
        // A part's own cost is marked in its name (Milk It couples for 0 once it is bettered).
        if (!cheaper) changes += changeIn(was[i]!.name, side.name).flat().filter((p) => !("text" in p)).length;
        const runs = changeIn(was[i]!.text, side.text);
        const reads = runs.map((run) => run.map((p) => ("text" in p ? p.text : p.now)).join("")).filter((x) => x !== "").join(" ");
        expect(reads.replace(/ (?=[.,;:!?])/g, ""), `${c.id} ${side.name}`).toBe(side.text.trim());
        const at = runs.flat().filter((p) => !("text" in p));
        changes += at.length;
        // Read at a glance: a part of a card is marked in four places at the most.
        expect(at.length, `${c.id} ${side.name}`).toBeLessThanOrEqual(4);
      });
      expect(changes, c.id).toBeGreaterThan(0);
    }
  });
});
