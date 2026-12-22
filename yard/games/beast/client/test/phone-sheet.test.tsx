// A sheet a finger opens over a page between fights belongs to the step it was opened on (phone/sheet.ts). Regression
// (beast-wiki verify r2, 2026-12-20): a reward of two card picks opened its second pick with the first pick's sheet up,
// since both picks number their cards from 1000: its TAKE stood where the last TAKE was, so a second tap took a card the
// player never chose, and SKIP was covered.
// From yard/: node_modules/.bin/vitest run --config games/beast/client/vitest.config.ts test/phone-sheet.test.tsx

import { describe, expect, it } from "vitest";
import type { SheetOpen } from "../phone/sheet.ts";
import { sheetNow } from "../phone/sheet.ts";
import type { BeastObs, Model } from "../shape.tsx";
import { rewardParts } from "../views.tsx";

/**
 * A card pick's page as the reward reads it (views.tsx `rewardParts`: the reward's choice and the legal takes), each pick
 * a new observation as each step of the game makes one, its cards numbered from 1000 as every pick's are.
 */
function pick(options: readonly string[]): Model {
  const faces = options.map((card) => ({ card, name: card, type: "skill", rarity: "common", cost: 1, symbols: [], upgraded: false, tier: 0, text: "", upgrade: null }));
  const obs = { screen: { view: "reward", choice: { choice: "card", options: faces, take: null } } } as unknown as BeastObs;
  const legal = options.map((card) => ({ key: `takeCard:${card}`, action: { t: "takeCard", card } }));
  return { obs, shown: null, legal } as unknown as Model;
}

describe("a sheet over a page between fights", () => {
  it("shows what it was opened on while the game stands where it stood", () => {
    const first = pick(["beast_dont_flinch", "beast_reaction_shot"]);
    const open: SheetOpen<number> = { what: rewardParts(first).cards[0]!.uid, on: first.obs };
    expect(sheetNow(open, first.obs)).toBe(1000);
    expect(sheetNow(null, first.obs)).toBeNull();
  });

  it("is shut on the reward's next pick, though a card of it stands at the uid the sheet was opened on", () => {
    const first = pick(["beast_dont_flinch", "beast_reaction_shot"]);
    const second = pick(["beast_encore", "beast_air_horn"]);
    const open: SheetOpen<number> = { what: rewardParts(first).cards[0]!.uid, on: first.obs };
    // The second pick does hold a card at that uid: a sheet read by its uid alone would open on it.
    expect(rewardParts(second).cards.map((c) => c.uid)).toContain(open.what);
    const shown = rewardParts(second).cards.find((c) => c.uid === sheetNow(open, second.obs)) ?? null;
    expect(shown).toBeNull();
  });
});
