// The chain between two cards of the hand (encounter/pairs.ts) is there for whoever goes by it.
//
// Regression (a stranger's first run, 2026-12-23): it stood in every hand, though the starting deck has nothing that asks
// whether a card is Paired, and for days they took it for something two cards handed in together would give.

import { beforeAll, describe, expect, it } from "vitest";
import type { CardId, RelicId } from "@yard/core";
import { cardTextAt, readsPaired, relicText } from "@yard/core";
import { noir } from "@yard/content-noir";
import { firstTurnSession } from "../../src/shared/hooks/fixtures.ts";
import type { Store } from "../../src/shared/app/store.ts";
import { testStore } from "../shared/store-runs.ts";
import { assets, enc, render, tagsWith } from "./helpers.ts";

beforeAll(assets);

/** The first hand of a case dealt from the starting deck and `cards`. */
function dealt(cards: readonly string[]): Store {
  const t = testStore();
  t.store.load(firstTurnSession(noir, "somebodys_been_in_her_room", { hard: true, seed: 3, cards }));
  t.clock.advance(400);
  return t.store;
}

const chains = (markup: string) => tagsWith(markup, { "data-pair-tie": "true" });
const tabs = (markup: string) => tagsWith(markup, { "data-paired": "true" });

describe("the chain between two cards", () => {
  it("is not drawn, said or marked on a card while nothing of yours goes by it", () => {
    const store = dealt([]);
    expect(enc(store).hand.some((h) => h.paired)).toBe(true);
    const page = render(store);
    expect(chains(page)).toEqual([]);
    expect(tabs(page)).toEqual([]);
    expect(page).not.toMatch(/\bPaired\b/);
  });

  it("is drawn while a card in the draw pile goes by it, once for the two, and says whose it is", () => {
    const store = [1, 2, 3, 4, 5, 6].map(() => dealt(["blackjack"])).find((s) => enc(s).hand.some((h) => h.paired) && !enc(s).hand.some((h) => h.card === "blackjack"));
    expect(store).toBeDefined();
    const page = render(store!);
    expect(chains(page).length).toBeGreaterThan(0);
    for (const c of chains(page)) expect(c).toContain("They share a symbol. Blackjack wants that.");
    // The two on one chain carry no mark of their own beside it.
    expect(tabs(page).length).toBeLessThanOrEqual(enc(store!).hand.filter((h) => h.paired).length - 2 * Math.min(1, chains(page).length));
  });

  it("asks exactly those whose words say what being Paired does", () => {
    // These make cards Paired, and do nothing by it.
    const makes = /(Each card you draw is Paired|cards you draw this turn are Paired|every card in your hand is Paired|come back to your hand, Paired)[^.]*\.?/gi;
    const wrong: string[] = [];
    for (const def of Object.values(noir.content.cards)) {
      if (def.type === "junk") continue;
      for (const [tier, face] of [def.base, def.upgraded].entries()) {
        const says = /\bPaired\b/.test(cardTextAt({ game: noir, combat: null }, def, tier).replace(makes, ""));
        if (says !== readsPaired(face)) wrong.push(`${def.id} at ${tier}`);
      }
    }
    for (const def of Object.values(noir.content.relics)) {
      const says = /\bPaired\b/.test(relicText({ game: noir, combat: null }, def).replace(makes, ""));
      if (says !== readsPaired(def)) wrong.push(def.id);
    }
    expect(wrong).toEqual([]);
    expect(readsPaired((noir.content.cards["jab" as CardId] as { base: object }).base)).toBe(false);
    expect(readsPaired(noir.content.relics["matchbook" as RelicId]!)).toBe(true);
  });
});
