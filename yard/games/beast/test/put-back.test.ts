// A card's draw takes only from below the cards put back (cage.put-back; L26; A1's rules unit, 2026-12-17). Regression: the
// second Read Me the Rules of a turn drew the card the first had put back, so a second put-back undid the first and the
// next hand opened on one card put back, not two. Played through the real `step` on the pack's Hall Moths fight, by Give
// It Away, which draws two and puts one back as Read Me the Rules did until 2026-12-22.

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
  it("a second Give It Away draws below the first's card put back, and the next hand opens on both, the last put back first", () => {
    const deck = [card("GiveA", "give_away"), card("GiveB", "give_away"), card("Duck", "duck"), card("Bars1", "put_up_bars"), card("Hello", "hello"), card("S1", "surprise"), card("S2", "surprise"), card("S3", "surprise"), card("S4", "surprise"), card("Bars2", "put_up_bars"), card("Duck2", "duck"), card("Bars3", "put_up_bars")];
    const report = runExample(
      game,
      example(deck, [
        { act: { do: "play", card: "GiveA", target: null } },
        { act: { do: "choose", card: "Bars1" } },
        { act: { do: "choose", card: "S1" } },
        { expect: [{ check: "pile", pile: "draw", is: ["S1", "S3", "S4", "Bars2", "Duck2", "Bars3"] }] },
        { act: { do: "play", card: "GiveB", target: null } },
        { act: { do: "choose", card: "Duck" } },
        // Drawn from below S1: S3 and S4, where it drew S1 back before.
        { expect: [{ check: "hand", is: ["Hello", "S2", "S3", "S4"] }] },
        { act: { do: "choose", card: "S2" } },
        { expect: [{ check: "pile", pile: "draw", is: ["S2", "S1", "Bars2", "Duck2", "Bars3"] }] },
        { act: { do: "endTurn", payload: "press" } },
        { expect: [{ check: "hand", is: ["S2", "S1", "Bars2", "Duck2", "Bars3"] }] },
      ]),
    );
    expect(report.failures).toEqual([]);
  });

  // Regression (A1 r2, the verifier's finding 2): with nothing below them a card's draw took the cards put back, so Read
  // Me the Rules' "it waits for your next hand" was false on a thin pile.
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

  it("across a shuffle: a card's draw that finds nothing below the card put back shuffles the discard in beneath it, and the card waits on top", () => {
    // Turn 1 is passed, so its hand is the discard. Turn 2 draws GiveA, GiveB, C1, C2 and C3; GiveA draws P1 and P2, the
    // last of the pile, and puts C1 back; GiveB finds nothing below C1, so the discard is shuffled in beneath it.
    const deck = [card("S1", "surprise"), card("S2", "surprise"), card("B1", "put_up_bars"), card("D1", "duck"), card("S3", "surprise"), card("GiveA", "give_away"), card("GiveB", "give_away"), card("C1", "surprise"), card("C2", "put_up_bars"), card("C3", "surprise"), card("P1", "put_up_bars"), card("P2", "surprise")];
    const report = runExample(
      game,
      example(
        deck,
        [
          { act: { do: "endTurn", payload: "press" } },
          { expect: [{ check: "hand", is: ["GiveA", "GiveB", "C1", "C2", "C3"] }, { check: "pile", pile: "draw", is: ["P1", "P2"] }] },
          { act: { do: "play", card: "GiveA", target: null } },
          { act: { do: "choose", card: "C2" } },
          { act: { do: "choose", card: "C1" } },
          { expect: [{ check: "pile", pile: "draw", is: ["C1"] }, { check: "pile", pile: "discard", is: ["S1", "S2", "B1", "D1", "S3", "GiveA"] }] },
          { act: { do: "play", card: "GiveB", target: null } },
          { act: { do: "choose", card: "C3" } },
          { expect: [{ check: "hand", is: ["P1", "P2", "B1", "S1"] }, { check: "pile", pile: "draw", is: ["C1", "D1", "S2", "S3"] }] },
          { act: { do: "choose", card: "P1" } },
          { expect: [{ check: "pile", pile: "draw", is: ["P1", "C1", "D1", "S2", "S3"] }] },
          { act: { do: "endTurn", payload: "press" } },
          { expect: [{ check: "hand", is: ["P1", "C1", "D1", "S2", "S3"] }] },
        ],
        [["B1", "S1", "D1", "S2", "S3"]],
      ),
    );
    expect(report.failures).toEqual([]);
  });
});
