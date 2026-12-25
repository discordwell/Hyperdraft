// Part P-edge's tests (A3 r1): the smith's ops S15 on a fake fight (test/pool/kit.ts), and the smith's cards written.
// Temper's rule (B1, LN167 R1) is P-roads's; its data here.
//
// A4 r2 (2026-12-18; LN445, LN449, LN450, LN451, LN456): no card marks an edge "worked" any more. Temper, Edge on Edge
// and Two-Headed Hammer count the edges on the row (`temperBar`: every edge, or the edges raised past the starter's metal),
// and the smith's other cards lift what the row shows, so the forecast, which is the Work (forecast.ts), shows it. The
// words tests at the end fail on any player's word "worked", and on "work" said for anything but the Work.

import { describe, expect, it } from "vitest";
import { modulesOf } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { KEEPSAKE_WORDS } from "../../mechanics/course/keepsakes.ts";
import { cardText } from "../../mechanics/course/words.ts";
import { TIER_NAMES } from "../../mechanics/types.ts";

describe("A4 r2: the smith's words (LN445, LN449, LN450, LN451)", () => {

  // The regression for LN449 and LN451 (the owner: "We are overloading the word 'work' / I thought it was an upgraded
  // card"): before A4 r2, Keld's Mark, Hone, Keld's Stamp, Temper's rule and the "worked" keyword all said it.
  it("no card, rule or keepsake says 'worked', and 'work' is said only as the Work", () => {
    const tiers = Array.from({ length: TIER_NAMES.length + 1 }, (_, t) => t);
    const cards = Object.values(game.content.cards).flatMap((c) => tiers.map((t) => [`${c.name} at ${t}`, cardText(game, c, t) ?? ""] as const));
    const rules = modulesOf(game).flatMap((m) => (m.rules ?? []).map((r) => [r.id, r.text] as const));
    const keepsakes = Object.entries(KEEPSAKE_WORDS).map(([k, t]) => [k, t] as const);
    const relics = Object.values(game.content.relics).map((r) => [r.name, `${r.name} ${r.says ?? ""}`] as const);
    const said = [...cards, ...rules, ...keepsakes, ...relics, ...Object.values(game.content.cards).map((c) => [c.id, c.name] as const)];
    // "Work" and "Works" capitalised are the turn's act; any other form of the root is another meaning.
    const other = said.filter(([, text]) => /\bwork(ed|s|ing|er|ers)?\b/i.test(text.replace(/\bWorks?\b/g, "")));
    expect([said.length > 600, rules.length > 30, keepsakes.length > 30, relics.length > 30]).toEqual([true, true, true, true]);
    expect(other).toEqual([]);
  });
});
