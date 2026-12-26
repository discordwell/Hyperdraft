// The lean of the offers (content/lean.ts).

import { expect, it } from "vitest";
import type { CardUid } from "../../../packages/core/src/index.ts";
import { encounterKey, initialRun, rngKeys, rollCardOffer, rollFenceStock, seed } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { CardKey } from "../content/keys.ts";
import { CARD_KEYS, card, fight } from "../content/keys.ts";
import { offerWeight } from "../content/lean.ts";
import { makesHeat, usesHeat } from "../mechanics/train/feeds.ts";

/** What a card weighs among the first three a plain fight offers a run that has found these. */
function weighs(k: CardKey, ...found: readonly CardKey[]): number {
  const run = structuredClone(initialRun(game, { seed: seed(1), difficulty: "regular" }));
  const one = Object.values(run.deck)[0]!;
  for (const f of found) run.deck[run.nextCardUid as CardUid] = { ...one, uid: run.nextCardUid++ as CardUid, card: card(f) };
  return offerWeight(game, run, card(k), { place: 0, of: 3, tier: "normal", roll: () => 0 });
}

// The owner, 5.139: Heat's makers are offered where Heat is used.
it("a card that makes Heat is offered more often while the deck holds one that uses it and none that makes it, and no other is", () => {
  const more = CARD_KEYS.filter((k) => weighs(k, "steam_hammer") > weighs(k));
  expect(more).toEqual(CARD_KEYS.filter(makesHeat));
  expect(more).toContain("coal_shovel");
  // Condenser gives back what was spent: with nothing that makes any there is none to give.
  expect(more).not.toContain("condenser");
  for (const k of CARD_KEYS) expect([k, weighs(k, "steam_hammer", "coal_shovel")]).toEqual([k, weighs(k)]);
});

// The same ruling, found in play: a card that does nothing but make Heat was sold and paid out to a deck with nothing to spend it.
it("a card that only makes Heat is offered to a deck with one that spends it, and to no other but beside one", () => {
  const ONLY = ["bellows", "condenser", "stokers_pride"].map((k) => card(k as CardKey));
  const USES = new Set(CARD_KEYS.filter(usesHeat).map(card).filter((c) => !ONLY.includes(c)));
  const run = initialRun(game, { seed: seed(1), difficulty: "regular" });
  const one = Object.values(run.deck)[0]!;
  /** The pages of cards, after a fight and in the shop, that hold one of them and none that Heat is for. */
  const pages = (deck: typeof run.deck): number =>
    Array.from({ length: 120 }, (_, i) => ({ ...run, deck, seed: seed(i + 1), day: 1 })).flatMap((at) => [
      rollCardOffer(game, at, rngKeys.offer(encounterKey(fight("a1_gate"), { act: 1, day: 1 })), "normal").map((o) => o.card),
      rollFenceStock(game, at).cards.map((c) => c.offer.card),
    ]).filter((cards) => cards.some((c) => ONLY.includes(c)) && !cards.some((c) => USES.has(c))).length;
  expect(pages(run.deck)).toBe(0);
  expect(pages({ ...run.deck, [one.uid]: { ...one, card: card("steam_hammer") } })).toBeGreaterThan(0);
});
