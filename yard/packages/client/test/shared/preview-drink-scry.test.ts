// The play preview (SPEC §6.4) runs the real step on a public sample and stops at the first reveal, saying what it
// stopped at ("then draws", "then scries"). Form F6 of the doubled pool: a relic makes a Drink card's play end with a
// scry its own text does not show (the owner, 2026-12-19: "every time you drink you scry 2"), so the preview shows the
// play's energy and Drunk and stops at that scry, as at a card's own.

import { describe, expect, it } from "vitest";
import type { RelicDef } from "@yard/core";
import { cardUid, relicId } from "@yard/core";
import { caseOf, gameWith, start, symbolsGoal } from "../../../content-noir/test/verify/helpers.ts";
import { eventsOf, previewAction } from "../../src/shared/preview/preview.ts";

const BOOTH: RelicDef = { id: relicId("f6_corner_booth"), name: "Corner Booth", rarity: "uncommon", passives: { triggers: [], statics: [{ mod: "drinkScries", n: 2 }] } };
const POST_CASE = caseOf("f6_post", { enemies: ["verify_post"] as never, steps: [{ key: "big", goals: [symbolsGoal(40, "boot", "lens", "lips", "key", "book")] as never }] });
const game = gameWith({ cases: [POST_CASE], relics: [BOOTH] });
const DECK = ["shot_of_rye", "jab", "jab", "duck", "snoop", "jab", "jab", "duck", "duck", "jab"];

describe("a scry in the play preview", () => {
  // Found with F6: a scry's cards come from the unseen pile, so the preview read every scry as a draw and its words said
  // "then draws" where the play stopped at a scry.
  it("Snoop's preview stops at its scry, not at a draw", () => {
    const snoop = { t: "play", card: cardUid(5), target: null } as const;
    expect(previewAction(game, start(game, { case: "f6_post", deck: DECK }), snoop)!.cut).toBe("scry");
  });
});

describe("F6 in the play preview", () => {
  it("Shot of Rye beside the relic: its energy and Drunk, then the scry it stops at", () => {
    const rye = { t: "play", card: cardUid(1), target: null } as const;
    const p = previewAction(game, start(game, { case: "f6_post", deck: DECK, relics: ["f6_corner_booth"] }), rye)!;
    expect(p.cut).toBe("scry");
    const seen = [...eventsOf(p.events)].flatMap(({ e }) => (e.e === "energy" || e.e === "drunk" ? [`${e.e} ${e.after}`] : []));
    expect(seen).toEqual(["energy 4", "drunk 1"]);
    // Without the relic the play has no reveal.
    expect(previewAction(game, start(game, { case: "f6_post", deck: DECK }), rye)!.cut).toBe(null);
  });
});
