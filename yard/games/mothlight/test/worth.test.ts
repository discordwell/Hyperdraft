// What the players that measure the game make of its cards (mechanics/worth.ts): a card they cannot price is never drafted.

import { expect, it } from "vitest";
import { observe } from "../../../packages/core/src/index.ts";
import type { DeckCard } from "../../../packages/core/src/index.ts";
import { makeBot, parseFlags, publicModel } from "../../../packages/sim/src/index.ts";
import { cardKey } from "../content/cards.ts";
import { DECK_KINDS } from "../content/deck-kinds.ts";
import { game } from "../content/index.ts";
import { CARDS, RELICS } from "../mechanics/measured.ts";
import { deckWorth } from "../mechanics/worth.ts";
import { fight, page, play } from "./table.ts";

const short = (id: string) => id.slice("moth_".length);

it("has a measure of every card and relic a run can find", () => {
  const found = Object.values(game.content.cards).filter((c) => c.rarity !== "special").map((c) => short(c.id));
  expect(found.filter((k) => CARDS[k] === undefined)).toEqual([]);
  expect(Object.keys(game.content.relics).map(short).filter((k) => RELICS[k]?.length !== 1 + DECK_KINDS.length)).toEqual([]);
});

it("prices a card by the company it joins, and a second copy below the first", () => {
  const deck = (...keys: string[]): DeckCard[] => keys.map((k) => ({ card: cardKey(k), upgraded: false }));
  const adds = (to: string[], key: string) => deckWorth(game, deck(...to, key)) - deckWorth(game, deck(...to));
  // The table's own numbers move with each measure, so this reads a card whose own kind made most of it.
  const [key, row] = Object.entries(CARDS).filter(([, r]) => r.length === 4 && r[0]! > 0).sort(([, a], [, b]) => b[2]! - b[0]! - (a[2]! - a[0]!))[0]!;
  const kind = DECK_KINDS.find((k) => k.cards.includes(cardKey(key)) && k.cards[0] !== undefined)!;
  const mates = kind.cards.map(short).filter((k) => k !== key).slice(0, 5);
  expect(row[2]).toBeGreaterThan(row[0]!);
  expect(adds(mates, key)).toBeGreaterThan(adds([], key));
  expect(adds([...mates, key], key)).toBeLessThan(adds(mates, key));
});

it("plays a Power for the turns the fight still has, and not as the last foe falls", () => {
  const bot = makeBot(game, parseFlags(["--bot", "t2"]).spec);
  const turn = (foe: number): string[] => {
    let state = fight(["third", "beam", "beam", "fold", "wake", "beam", "wake", "fold", "fold", "beam"], { foes: [foe] });
    const played: string[] = [];
    while (page(state).turn === 1) {
      const { key } = bot.decide(observe(game, state), publicModel(game, state));
      played.push(key);
      state = play(state, key);
      if (state.screen.screen !== "encounter") break;
    }
    return played;
  };
  expect(turn(200)).toContain("play:1");
  expect(turn(9)).not.toContain("play:1");
});
