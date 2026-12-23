// Nan's own cards (A5, 2026-12-19; LN538, LN541): her hatch's second shelf (content/index.ts `fence.secondShelf`) sells
// two of the four cards only she sells (mechanics/cage/pool/nan.ts), at a fifth over a card's price; no fight, first
// choice or first shelf offers one. Before A5 her hatch held five cards drawn at a plain fight's odds from the same pool
// a fight offers (A4 r2's fixer: "It is not a different selection").

import { describe, expect, it } from "vitest";
import type { CardId, RunState } from "../../../../packages/core/src/index.ts";
import { NEW_PROFILE, cardsBeside, economyFaults, fenceOnlyCards, gameForRun, newRun, rewardCards, rollFenceStock, seed } from "../../../../packages/core/src/index.ts";
import { game } from "../../content/index.ts";
import { CARDS } from "../../content/pool/skeleton.ts";
import { KINDS, kindId } from "../../mechanics/cage/cards.ts";
import type { KindKey } from "../../mechanics/cage/cards.ts";
import { MACHINE_KINDS } from "../../mechanics/cage/pool/nan.ts";
import { shapeFaults } from "./kit.ts";

const OWN = Object.keys(MACHINE_KINDS) as KindKey[];
const ownIds = new Set<string>(OWN.map((k) => kindId(k) as string));

/** A run of the pack at its first hatch of Act 1, its visit count set. */
function runAt(n: number, visits: number, difficulty: "regular" | "hard" = "regular"): RunState {
  const s = newRun(game, { seed: seed(n), difficulty, profile: NEW_PROFILE });
  return { ...s.run, fenceVisits: visits };
}

describe("Nan's own cards", () => {
  it("are written at their skeleton's shape, each sold only at her hatch", () => {
    expect(OWN.length).toBe(4);
    for (const k of OWN) {
      expect([k, shapeFaults(k as keyof typeof CARDS)]).toEqual([k, []]);
      expect([k, (game.content.cards[kindId(k)] as { readonly fenceOnly?: true } | undefined)?.fenceOnly]).toEqual([k, true]);
    }
    // Every card only she sells is one of hers: no other kind of the pack is marked so.
    expect(fenceOnlyCards(game).map((c) => c.id as string).sort()).toEqual([...ownIds].sort());
    expect((Object.keys(KINDS) as KindKey[]).filter((k) => (KINDS[k] as { readonly fenceOnly?: true }).fenceOnly === true).sort()).toEqual([...OWN].sort());
  });

  it("are never in a fight's pool, the starter or her first shelf, and the pack's economy is whole", () => {
    expect(rewardCards(game).filter((c) => ownIds.has(c.id as string))).toEqual([]);
    expect(game.content.starterDeck.filter((c) => ownIds.has(c as string))).toEqual([]);
    expect(economyFaults(game.content)).toEqual([]);
    for (let n = 1; n <= 12; n++)
      for (const visit of [1, 2, 3]) {
        const run = runAt(n, visit);
        const stock = rollFenceStock(gameForRun(game, run), run);
        expect([...stock.cards.map((c) => c.offer), ...cardsBeside(stock)].filter((c) => ownIds.has(c.card as string)), `seed ${n}, visit ${visit}`).toEqual([]);
      }
  });

  it("stand two at a visit on her own shelf, at a fifth over a card's price, different from visit to visit", () => {
    const prices = game.content.economy.cardPrice;
    const pairs = new Set<string>();
    for (let n = 1; n <= 12; n++)
      for (const visit of [1, 2, 3]) {
        const run = runAt(n, visit, n % 2 === 0 ? "hard" : "regular");
        const g = gameForRun(game, run);
        const shelf = rollFenceStock(g, run).secondShelf ?? [];
        expect(shelf.length, `seed ${n}, visit ${visit}`).toBe(2);
        expect(new Set(shelf.map((c) => c.offer.card)).size).toBe(2);
        for (const c of shelf) {
          expect(ownIds.has(c.offer.card as string), c.offer.card).toBe(true);
          const price = (card: CardId): number => prices[g.content.cards[card]!.rarity as "common" | "uncommon" | "rare"];
          // Its tray costs what the dearer of the two on it would, before a tray at half price is halved.
          expect([c.offer.card, c.full ?? c.price]).toEqual([c.offer.card, Math.max((price(c.offer.card) * 6) / 5, price(c.with!.card))]);
        }
        pairs.add(shelf.map((c) => c.offer.card).sort().join(" "));
      }
    expect(pairs.size).toBeGreaterThan(2);
  });
});
