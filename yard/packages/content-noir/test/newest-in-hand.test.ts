// A promise of the game (28 December 2026, Late City Final): "You start every case with your newest card in hand."

import { describe, expect, it } from "vitest";
import type { GameState } from "@yard/core";
import { cardUid, newestOf } from "@yard/core";
import { edit, enc, end, noir, start } from "./verify/helpers.ts";

const DECK = [...Array<string>(20).fill("duck"), "gumshoe"];
/** The case begun with it: Gumshoe is the newest card that is yours, though the Hangover came in after it. */
const begun = (id: string): GameState => start(noir, { case: id, deck: [...DECK, "hangover"], relics: ["late_city_final"], hp: 400 });
const handOf = (s: GameState): string[] => enc(s).piles.hand.map((h) => s.run.deck[h.uid]!.card);
/** Every card of the piles, each as often as it lies there. */
const lies = (s: GameState): number[] => { const { window, unseen, hand, discard, exhausted, habits } = enc(s).piles; return [...window, ...unseen, ...hand.map((h) => h.uid), ...discard, ...exhausted, ...habits].sort((a, b) => a - b); };

describe("the newest card", () => {
  it("is in the first hand beside the cards drawn, and lies nowhere else, as the street starts over too", () => {
    const first = begun("around_the_block");
    let s = first;
    for (let t = 0; t < 3; t++) s = end(noir, s, []);
    for (const at of [first, s]) {
      expect(handOf(at).filter((c) => c === "gumshoe")).toHaveLength(1);
      expect(handOf(at)).toHaveLength(noir.content.tuning.draw + 1);
      expect(lies(at)).toEqual(Object.keys(at.run.deck).map(Number));
    }
  });

  it("is dealt beside the cards of a case that deals only so many", () => {
    const { dealt } = noir.content.cases["ten_cards" as never]!;
    expect([handOf(begun("ten_cards")).includes("gumshoe"), lies(begun("ten_cards")).length]).toEqual([true, dealt! + 1]);
  });

  it("is the one that came last, not one made better since; gone, it is the one before it", () => {
    const s = begun("around_the_block");
    const better = edit(s, (c) => { const u = cardUid(3); c.run.deck[u] = { ...c.run.deck[u]!, tier: 1 }; }), gone = edit(s, (c) => { delete c.run.deck[cardUid(21)]; });
    expect([s, better, gone].map((x) => newestOf(noir, x.run)?.uid)).toEqual([21, 21, 20]);
  });
});
