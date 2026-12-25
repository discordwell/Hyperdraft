// R7 with K6 (story v2 BUILD K6; story v3 10.3; Her Mark stage 4, wave a, 2026-12-09): an optional step pays something
// small when it fills, and its words say what it pays and no more. Regression: its tooltip ended "The case never needs
// it.", and the clue glyph's line was "The story remembers this." for every flag.

import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { EncounterView, PartView, RewardGrant } from "@yard/core";
import { grantText } from "@yard/core";
import { noir } from "@yard/content-noir";
import { firstTurnSession } from "../../src/shared/hooks/fixtures.ts";
import { bandOf, partLine, rewardMarks, tabOf } from "../../src/encounter/band.ts";
import { grantMark, partSymbol, words } from "../../src/shared/theme/symbols.ts";
import { Given } from "../../src/run/parts.tsx";

function optionalOf(caseId: string) {
  const o = firstTurnSession(noir, caseId).obs();
  if (o.screen.view !== "encounter") throw new Error("not an encounter");
  const e: EncounterView = o.screen;
  const band = bandOf(e, { shown: [], meter: null, landing: () => 0, preview: null, meanings: o.run.flagMeanings });
  return { e, tile: band.optional! };
}

describe("an optional step's pay, of each kind", () => {
  it.each([
    ["gold", "a_truck_off_pier_nine_act1", [["coin", "+10"]], "$10."],
    ["a heal", "coffee_in_the_jungle_act1", [["heal", "+4"]], "You get 4 HP back."],
    ["a card beside a flag", "the_jungle_under_the_viaduct", [["pickOne", null], ["clue", null]], "A card. In the casebook: "],
    ["the hot tip", "rosa_hears_things", [["tip", null]], "Tomorrow brings a lead ringed in red, for one day only."],
    ["gold beside a flag", "ashworth_study", [["coin", "+10"], ["clue", null]], "$10. In the casebook: "],
  ] as const)("%s: its glyphs after the tile, and 'If it fills:' its pay, never that the case never needs it", (_kind, caseId, marks, pay) => {
    const { e, tile } = optionalOf(caseId);
    expect(tile.reward.map((r) => [r.sym, r.n])).toEqual(marks);
    expect(tile.tip.title).toBe(`${e.optional!.name} · optional`);
    expect(tile.tip.line).toContain(`If it fills: ${pay}`);
    // And what one does with it (a first half hour, 2026-12-23: "explained by nothing").
    expect(tile.tip.line).toMatch(/^Beside the case: spend \d of [^.]+ here before it closes\. /);
    expect(tile.tip.line).not.toMatch(/never needs/i);
  });

  // Regression (a first half hour, 2026-12-24): the wheel asked 3, was filled, and stood there asking 4 without a word.
  it("says of a step that comes back once filled that it asks 1 more, by its pencil and in its words", () => {
    const { tile } = optionalOf("taken_for_a_ride");
    expect(tile.reward.map((r) => [r.sym, r.n])).toContainEqual(["rewrite", "+1"]);
    expect(tile.tip.line).toMatch(/next time it asks 1 more\.$/);
    expect(optionalOf("mrs_toths_furniture").tile.reward.map((r) => [r.sym, r.n])).toContainEqual(["rewrite", "+1"]);
    expect(optionalOf("rosa_hears_things").tile.reward.map((r) => r.sym)).not.toContain("rewrite");
  });

  it("draws the hot tip with no elite left as its gold: the coin and +15", () => {
    const tip: PartView = { part: "tip", gold: 15 };
    expect(rewardMarks([tip])).toEqual([{ sym: "coin", n: "+15" }]);
    expect(partLine(tip, (k) => k)).toBe("$15.");
    expect(partSymbol(tip)).toBe("coin");
    const elite: PartView = { part: "tip", gold: null };
    expect(rewardMarks([elite])).toEqual([{ sym: "tip", n: null }]);
    expect(partSymbol(elite)).toBe("tip");
  });

  // Regression (a reader of every sign, 2026-12-24): the Night Exchange's steps pay max health, a card made better, a card
  // taken out and a rare card, and each wore the casebook's clipboard with no number.
  it("draws what a step pays as that thing, with its number, on the step's own tab", () => {
    const o = firstTurnSession(noir, "the_night_exchange").obs();
    if (o.screen.view !== "encounter") throw new Error("not an encounter");
    const tab = Object.fromEntries(o.screen.beats.flatMap((b) => b.steps).map((s) => [s.name, tabOf(s.onFillParts).map((t) => `${t.sym} ${t.n ?? ""}`.trim())]));
    expect([tab["Nell Pacek"], tab["The Ledger's night desk"], tab["Doc Hennessy"], tab["A line cut off in 1921"], tab["Gorski"], tab["Rosa"]]).toEqual([["maxHp +2"], ["upgrade"], ["remove"], ["pickOne"], ["owed"], ["coin 12"]]);
  });

  it("draws a reward alike wherever it is paid, and the casebook's clipboard only for what goes into it", () => {
    const { content } = noir;
    const grants: readonly RewardGrant[] = Object.values(content.cases).flatMap((c) => [
      ...c.beats.flatMap((b) => b.steps.flatMap((s) => s.onFill)), ...(c.optional?.reward ?? []), ...c.onClose,
    ]).flatMap((op) => (op.op === "reward" ? [op.grant] : [])).concat(Object.values(content.cases).flatMap((c) => (c.pays ?? []).flatMap((w) => w.gives ?? [])));
    expect(new Set(grants.map((g) => g.grant)).size).toBeGreaterThan(5);
    expect(grants.filter((g) => grantMark(g).sym === "clue" && g.grant !== "exhibit")).toEqual([]);
    // What a lead's card draws for the same words (run/parts.tsx).
    const there = (g: RewardGrant): string => /data-sym="([^"]*)"/.exec(renderToStaticMarkup(createElement(Given, { said: grantText(noir, g), size: 20 })))![1]!;
    const apart = grants.filter((g) => !["exhibit", "nextLead", "rest", "more", "upgraded"].includes(g.grant)).filter((g) => there(g) !== grantMark(g).sym);
    expect(apart).toEqual([]);
  });

  // Regression (a stranger, 2026-12-24): two cards to take were a card with a spark and a 2, read as two cards made better.
  it("draws the cards you may keep as cards taken up, and no number beside them, on a job as on a step", () => {
    const twice = { grant: "more", of: "picks", n: 1 } as const satisfies RewardGrant;
    expect(grantMark(twice)).toEqual({ sym: "pickTwo", n: null });
    const drawn = renderToStaticMarkup(createElement(Given, { said: grantText(noir, twice), size: 20 }));
    expect(drawn).toContain('data-sym="pickTwo"');
    expect(drawn.replace(/<[^>]+>/g, "")).toBe("");
  });

  it("puts the number of a status a step gives beside its ring", () => {
    const exposed = { part: "status", status: "exposed", stacks: 3, on: "enemies" } as const satisfies PartView;
    expect(tabOf([exposed])).toEqual([{ sym: "exposed", faces: [], n: "3" }]);
  });

  // Regression (seen on the Mayor's Special, 2026-12-24): what a step does there was nine glyphs long and ran into the next step's.
  it("says who turns on him and how many of them, and whose moves change, as one glyph with all their faces, so that no tag is much wider than its step", () => {
    const o = firstTurnSession(noir, "the_mayors_special").obs();
    if (o.screen.view !== "encounter") throw new Error("not an encounter");
    const parts = o.screen.beats[1]!.steps[0]!.onFillParts;
    const book = (crowd?: readonly string[]) => tabOf(parts, crowd as never).map((t) => [t.sym, t.n, t.faces.length]);
    expect(book(["bandsman", "committee_lady", "well_wisher", "well_wisher"])).toEqual([["fist", "4\u00d740", 3], ["swap", undefined, 1]]);
    expect(book([])).toEqual([["fist", "0", 0], ["swap", undefined, 1]]);
    expect(book()).toEqual([["fist", "40", 0], ["swap", undefined, 1]]);
  });

  it("the clue glyph's line is its flag's casebook meaning, and the tip glyph's the story's words", () => {
    expect(words("clue", { meaning: "Augie has the letter." }).line).toBe("In the casebook: Augie has the letter.");
    expect(words("tip")).toMatchObject({ title: "Hot tip", line: "Tomorrow brings a lead ringed in red, for one day only." });
  });
});
