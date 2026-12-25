// R7 with K6 (story v2 BUILD K6; story v3 10.3; Her Mark stage 4, wave a, 2026-12-09): an optional step pays something
// small when it fills, and its words say what it pays and no more. Regression: its tooltip ended "The case never needs
// it.", and the clue glyph's line was "The story remembers this." for every flag.

import { describe, expect, it } from "vitest";
import { createElement } from "react";
import { renderToStaticMarkup } from "react-dom/server";
import type { EncounterView, RewardGrant } from "@yard/core";
import { grantText } from "@yard/core";
import { noir } from "@yard/content-noir";
import { firstTurnSession } from "../../src/shared/hooks/fixtures.ts";
import { bandOf } from "../../src/encounter/band.ts";
import { grantMark } from "../../src/shared/theme/symbols.ts";
import { Given } from "../../src/run/parts.tsx";

function optionalOf(caseId: string) {
  const o = firstTurnSession(noir, caseId).obs();
  if (o.screen.view !== "encounter") throw new Error("not an encounter");
  const e: EncounterView = o.screen;
  const band = bandOf(e, { shown: [], meter: null, landing: () => 0, preview: null, meanings: o.run.flagMeanings });
  return { e, tile: band.optional! };
}

describe("an optional step's pay, of each kind", () => {

  // Regression (a first half hour, 2026-12-24): the wheel asked 3, was filled, and stood there asking 4 without a word.
  it("says of a step that comes back once filled that it asks 1 more, by its pencil and in its words", () => {
    const { tile } = optionalOf("taken_for_a_ride");
    expect(tile.reward.map((r) => [r.sym, r.n])).toContainEqual(["rewrite", "+1"]);
    expect(tile.tip.line).toMatch(/next time it asks 1 more\.$/);
    expect(optionalOf("mrs_toths_furniture").tile.reward.map((r) => [r.sym, r.n])).toContainEqual(["rewrite", "+1"]);
    expect(optionalOf("rosa_hears_things").tile.reward.map((r) => r.sym)).not.toContain("rewrite");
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
});
