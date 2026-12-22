// The number a count makes now, on a card's face (the cards round, 2026-12-22; ops/family.ts `Family.now`): what the card
// in the hand says is what playing it then gives, and it says no number off a fight, or where the count adds none to the
// amount printed.

import { describe, expect, it } from "vitest";
import type { CardUid, EnemyUid, GameState } from "../../../packages/core/src/index.ts";
import { cardTextAt, observe } from "../../../packages/core/src/index.ts";
import type { KindKey } from "../mechanics/cage/cards.ts";
import { kindId } from "../mechanics/cage/cards.ts";
import type { CageState } from "../mechanics/types.ts";
import { edit, fightOf, fixture, inHand, play, read, thingAt, toHand } from "./helpers/cage-fixture.ts";

/** A fight with these cards in the hand, its cage as `set` makes it. */
function opening(key: string, deck: readonly KindKey[], set: (c: CageState) => void = () => undefined): GameState {
  return edit(fightOf(key, deck), (es, c) => {
    for (const uid of Object.keys(es.run.deck).map(Number) as CardUid[]) toHand(es, uid);
    set(c);
  });
}

/** A hand card's words as every screen reads them. */
function face(s: GameState, k: KindKey): string {
  const enc = observe(fixture, s).screen;
  if (enc.view !== "encounter") throw new Error("no fight");
  return enc.hand.find((c) => c.uid === inHand(s, k)[0])!.text;
}

describe("the number a count makes now is on the card's face", () => {
  it("Thumbnail Face says the Block its Hype gives now, and playing it gives that", () => {
    const s = opening("eyes_alone", ["thumbnail"], (c) => void (c.hype = 6));
    expect(face(s, "thumbnail")).toContain("Gain 1 Block for each Hype (6 now).");
    const after = play(s, inHand(s, "thumbnail")[0]!, thingAt(s, 0) as EnemyUid).state;
    expect(read(after).enc.player.block).toBe(6);
  });

  it("a count of none says 0, for nothing printed says it", () => {
    expect(face(opening("eyes_alone", ["thumbnail"]), "thumbnail")).toContain("Gain 1 Block for each Hype (0 now).");
  });

  it("off the hand it says its rule alone: the deck's page and a card as printed", () => {
    const s = opening("eyes_alone", ["thumbnail"], (c) => void (c.hype = 6));
    const deck = observe(fixture, s).run.deck.find((c) => c.card === kindId("thumbnail"))!;
    expect(deck.text).not.toContain("now)");
    expect(cardTextAt({ game: fixture, combat: null }, fixture.content.cards[kindId("thumbnail")]!, 0)).not.toContain("now)");
  });
});
