// How many of the player's cards a card or a thing on offer works with (ui/WorksWith.tsx), as the page has it. The owner,
// 2026-12-28 (BRIEF 5.237): "It shows you at a glance how many cards in your deck interact with it. [...] make sure that
// you're not relying on the feature."

import type { ComponentProps } from "react";
import { createElement } from "react";
import { describe, expect, it } from "vitest";
import type { GameTerms } from "../../wiki/src/registry.ts";
import type { GameClient } from "../src/game.ts";
import type { Asked, CardLook, RelicLook } from "../src/kept/look.ts";
import { Card } from "../src/ui/card/Card.tsx";
import { ThingOffer } from "../src/ui/Offer.tsx";
import type { TinyShape } from "./fixture/engine.ts";
import { faceOf, tiny } from "./fixture/game.tsx";
import { render, testStore } from "./helpers.ts";

const TERMS: GameTerms = { game: "tiny", terms: [{ id: "block", name: "Block", kind: "keyword", short: "Taken off a hit before health.", page: [], rules: [], makes: [], reads: [] }] };
const HIT: CardLook = { card: "hit", name: "Hit", text: "Deal 6 damage.", type: "attack", rarity: "starter", cost: 1 }, GUARD: CardLook = { card: "guard", name: "Guard", text: "Gain 5 Block.", type: "skill", rarity: "starter", cost: 1 };
const DECK = [HIT, HIT, { ...HIT, tier: 1 }, GUARD];
const SPUR: RelicLook = { relic: "spur", name: "Spur", text: "Attacks deal 2 more damage." };

/** A page of a run with `deck` and `relics`, `what` on it. */
function page(what: ReturnType<typeof createElement>, { deck = DECK, relics = [] as readonly RelicLook[], more = {} as Partial<GameClient<TinyShape>> } = {}): string {
  const game: GameClient<TinyShape> = { ...tiny, words: { ...tiny.words, terms: TERMS }, kept: { look: () => ({ act: 1, day: 1, hp: 10, most: 10, gold: 0, deck, relics }) }, ...more };
  const { store } = testStore({ game });
  store.newRun("regular", { seed: 4 });
  return render(store, what);
}
const offer = (text: string) => createElement(ThingOffer, { thing: { name: "A Thing", text, picture: "relic/thing" }, actionKey: null, width: 300, take: { title: "Take it", line: "" } } as ComponentProps<typeof ThingOffer>);
const card = (zone: string) => createElement(Card, { face: { ...faceOf(9, "hit"), id: "hit" }, w: 200, h: 280, zone });
/** The number, and what is said of it. */
const numbers = (html: string): string[] => [...html.matchAll(/<span[^>]*data-works-with="(\d+)"[^>]*>/g)].map(([tag, n]) => `${n}: ${/aria-label="([^"]*)"/.exec(tag)?.[1]}`);

describe("what is on offer", () => {
  it("has the number of his cards its words speak of, and says which they are", () => {
    expect(numbers(page(offer("Attacks deal 4 more damage.")))).toEqual(["3: 3 of your 4 cards interact with it: Hit\u00a0×2 and Hit+."]);
    expect(numbers(page(offer("Whenever you gain Block, draw a card.")))).toEqual(["1: 1 of your 4 cards interacts with it: Guard."]);
    expect(numbers(page(offer("Attacks deal 4 more damage."), { deck: [GUARD, GUARD] }))).toEqual(["0: None of your 2 cards interacts with it yet."]);
  });

  it("has none where its words name nothing he has: that is for him to find out", () => {
    expect(numbers(page(offer("Energy you do not use is kept for the next turn.")))).toEqual([]);
    expect(numbers(page(card("reward")))).toEqual([]);
  });

  it("is a card that a thing of his makes better, and only where it is offered", () => {
    expect(numbers(page(card("reward"), { relics: [SPUR] }))).toEqual(["0: Spur interacts with it."]);
    expect(["hand", "deck", "peek"].flatMap((zone) => numbers(page(card(zone), { relics: [SPUR] })))).toEqual([]);
  });

  // Asked for (the owner's side, 2026-12-28): a game's words were read wrong, "Write 6 emails" as nothing that is brought.
  it("goes by the game's own answer where it gives one, and by nothing its words may seem to say", () => {
    const is = (x: Asked): string => ("card" in x ? `${x.card}${x.tier}` : x.thing), pairs = ["thing hit0", "thing hit1", "hit0 clerk"];
    const more = { worksWith: { together: (a: Asked, b: Asked) => pairs.includes(`${is(a)} ${is(b)}`), names: (a: Asked) => is(a) === "thing", beside: () => [{ relic: "clerk", name: "the Clerk", text: "" }] } };
    expect(numbers(page(offer("Whenever you gain Block, draw a card."), { more }))).toEqual(["3: 3 of your 4 cards interact with it: Hit\u00a0×2 and Hit+."]);
    expect(numbers(page(offer("Whenever you gain Block, draw a card."), { more, deck: [GUARD] }))).toEqual(["0: None of your 1 cards interacts with it yet."]);
    expect(numbers(page(card("reward"), { more, relics: [SPUR] }))).toEqual(["0: The Clerk interacts with it."]);
  });

  it("has none in a game that says it in a way of its own", () => {
    expect(numbers(page(offer("Attacks deal 4 more damage."), { more: { worksWith: "own" } }))).toEqual([]);
  });
});
