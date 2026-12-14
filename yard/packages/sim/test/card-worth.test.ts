// A card whose face only hands it to its module is weighed by the run policy (last-train T5 r1 finding 1): the fourth
// game's train plays every card through one `mech` operation, so the policy read each as its cost and the take, below a
// skip, and every harness player skipped every card reward. Such a card carries its own feature for a fit to value
// (`moduleCardKey`), and the worth its module states (Mechanic.cardWorth).

import { describe, expect, it } from "vitest";
import type { CardDef, CardId, Game, Mechanic } from "@yard/core";
import { PRIOR_RATES, PRIOR_WEIGHTS, cardFeatures, dot, firedByModule, moduleCardKey } from "../src/index.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";

const MOD = scaffold.rules.mechanics.defining.id;
const face = { cost: 1, keywords: [], effect: [{ op: "mech", id: MOD, ev: "play", n: 0 }] };
const PLAYED = { id: "scaffold_played" as CardId, name: "Played", rarity: "common", archetype: "neutral", type: "skill", symbols: [], base: face, upgraded: face, mech: { [MOD]: { key: "played" } } } as unknown as CardDef;
const priced: Mechanic = { ...scaffold.rules.mechanics.defining, cardWorth: (_g, card, tier) => (card.id === PLAYED.id ? 8 + tier : 0) };
const withCard = (m: Mechanic): Game => ({ ...scaffold, content: { ...scaffold.content, cards: { ...scaffold.content.cards, [PLAYED.id]: PLAYED } }, rules: { ...scaffold.rules, mechanics: { ...scaffold.rules.mechanics, defining: m } } }) as Game;
const take = (game: Game, upgraded = false): number => dot(PRIOR_WEIGHTS, { ...cardFeatures(game, PLAYED.id, upgraded, PRIOR_RATES, {} as never), take: 1 });

describe("a card its module plays through a mech operation", () => {
  it("is a card its module fires, and carries its own feature", () => {
    expect(firedByModule(PLAYED)).toBe(true);
    expect(cardFeatures(withCard(priced), PLAYED.id, false, PRIOR_RATES, {} as never)[moduleCardKey(PLAYED.id)]).toBe(1);
    // A face with an operation of the chassis is no such card.
    expect(firedByModule({ ...PLAYED, base: { ...face, effect: [...face.effect, { op: "block", amount: 5 }] } } as unknown as CardDef)).toBe(false);
  });

  it("scores below a skip where no module prices it, and above where its module says what it is worth", () => {
    expect(take(withCard(scaffold.rules.mechanics.defining))).toBeLessThan(0);
    expect(take(withCard(priced))).toBeGreaterThan(0);
    expect(take(withCard(priced), true)).toBeGreaterThan(take(withCard(priced)));
  });
});
