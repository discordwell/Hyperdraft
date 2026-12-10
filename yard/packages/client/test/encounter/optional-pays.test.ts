// R7 with K6 (story v2 BUILD K6; story v3 10.3; Her Mark stage 4, wave a, 2026-12-09): an optional step pays something
// small when it fills, and its words say what it pays and no more. Regression: its tooltip ended "The case never needs
// it.", and the clue glyph's line was "The story remembers this." for every flag.

import { describe, expect, it } from "vitest";
import type { EncounterView, PartView } from "@yard/core";
import { noir } from "@yard/content-noir";
import { firstTurnSession } from "../../src/shared/hooks/fixtures.ts";
import { bandOf, partLine, rewardMarks } from "../../src/encounter/band.ts";
import { partSymbol, words } from "../../src/shared/theme/symbols.ts";

function optionalOf(caseId: string) {
  const o = firstTurnSession(noir, caseId).obs();
  if (o.screen.view !== "encounter") throw new Error("not an encounter");
  const e: EncounterView = o.screen;
  const band = bandOf(e, { shown: [], meter: null, landing: () => 0, preview: null, meanings: o.run.flagMeanings });
  return { e, tile: band.optional! };
}

describe("an optional step's pay, of each kind", () => {
  it.each([
    ["gold", "a_truck_off_pier_nine_act1", [["coin", "+10"]], "10 gold."],
    ["a heal", "coffee_in_the_jungle_act1", [["heal", "+4"]], "You get 4 HP back."],
    ["a card beside a flag", "the_jungle_under_the_viaduct", [["gift", null], ["clue", null]], "A card. In the casebook: "],
    ["the hot tip", "rosa_hears_things", [["tip", null]], "Tomorrow brings a lead ringed in red, for one day only."],
    ["gold beside a flag", "ashworth_study", [["coin", "+10"], ["clue", null]], "10 gold. In the casebook: "],
  ] as const)("%s: its glyphs after the tile, and 'If it fills:' its pay, never that the case never needs it", (_kind, caseId, marks, pay) => {
    const { e, tile } = optionalOf(caseId);
    expect(tile.reward.map((r) => [r.sym, r.n])).toEqual(marks);
    expect(tile.tip.title).toBe(`${e.optional!.name} · optional`);
    expect(tile.tip.line).toContain(`If it fills: ${pay}`);
    expect(tile.tip.line).not.toMatch(/never needs/i);
  });

  it("draws the hot tip with no elite left as its gold: the coin and +15", () => {
    const tip: PartView = { part: "tip", gold: 15 };
    expect(rewardMarks([tip])).toEqual([{ sym: "coin", n: "+15" }]);
    expect(partLine(tip, (k) => k)).toBe("15 gold.");
    expect(partSymbol(tip)).toBe("coin");
    const elite: PartView = { part: "tip", gold: null };
    expect(rewardMarks([elite])).toEqual([{ sym: "tip", n: null }]);
    expect(partSymbol(elite)).toBe("tip");
  });

  it("the clue glyph's line is its flag's casebook meaning, and the tip glyph's the story's words", () => {
    expect(words("clue", { meaning: "Augie has the letter." }).line).toBe("In the casebook: Augie has the letter.");
    expect(words("tip")).toMatchObject({ title: "Hot tip", line: "Tomorrow brings a lead ringed in red, for one day only." });
  });
});
