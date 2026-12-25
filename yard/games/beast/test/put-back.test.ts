// A card's draw takes only from below the cards put back (cage.put-back; L26; A1's rules unit, 2026-12-17). Regression: the
// second New Plan of a turn drew the card the first had put back, so a second put-back undid the first and the
// next hand opened on one card put back, not two. Played through the real `step` on the pack's D-Class fight, by Give
// It Away, which draws two and puts one back as New Plan did until 2026-12-22.

import { describe, expect, it } from "vitest";
import type { CardLabel, DeckEntry, ModuleExample } from "../../../packages/core/src/index.ts";
import { runExample } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { fightId } from "../content/keys.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { kindId } from "../mechanics/cage/cards.ts";

const card = (label: CardLabel, k: KindKey): DeckEntry => ({ label, card: kindId(k), upgraded: false });

function example(deck: readonly DeckEntry[], script: ModuleExample["script"], later: readonly (readonly string[])[] = []): ModuleExample {
  return {
    id: "put-back-regression",
    title: "a card's draw takes from below the cards put back",
    teaches: [],
    setup: { case: fightId("moths"), difficulty: "regular", hp: 70, gold: 0, deck, relics: [], flags: [], shuffles: [deck.map((d) => d.label), ...later], picks: [], enemies: { M1: 1, M2: 2, M3: 3 } },
    script,
  };
}

describe("cage.put-back: a card's draw takes only from below the cards put back", () => {

  // Regression (A1 r2, the verifier's finding 2): with nothing below them a card's draw took the cards put back, so
  // New Plan's "it waits for your next hand" was false on a thin pile.
  it("with nothing below them, a card's draw takes nothing, and the cards put back wait for the next hand", () => {
    // Six cards: five in hand and S1 below. GiveA draws S1 and finds nothing more (no discard to shuffle), and puts S2
    // back; GiveB finds nothing below S2 (GiveA stays out of a shuffle this turn), so it draws nothing, and puts S1 back.
    const deck = [card("GiveA", "give_away"), card("GiveB", "give_away"), card("Duck", "duck"), card("Bars1", "put_up_bars"), card("S2", "surprise"), card("S1", "surprise")];
    const report = runExample(
      game,
      example(
        deck,
        [
          { act: { do: "play", card: "GiveA", target: null } },
          { act: { do: "choose", card: "Duck" } },
          { expect: [{ check: "hand", is: ["GiveB", "Bars1", "S2", "S1"] }] },
          { act: { do: "choose", card: "S2" } },
          { expect: [{ check: "pile", pile: "draw", is: ["S2"] }] },
          { act: { do: "play", card: "GiveB", target: null } },
          { act: { do: "choose", card: "Bars1" } },
          { expect: [{ check: "hand", is: ["S1"] }, { check: "pile", pile: "draw", is: ["S2"] }] },
          { act: { do: "choose", card: "S1" } },
          { expect: [{ check: "pile", pile: "draw", is: ["S1", "S2"] }] },
          { act: { do: "endTurn", payload: "press" } },
          { expect: [{ check: "hand", is: ["S1", "S2", "GiveA", "GiveB"] }] },
        ],
        [["GiveA", "GiveB"]],
      ),
    );
    expect(report.failures).toEqual([]);
  });
});
