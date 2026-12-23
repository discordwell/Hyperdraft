// The player that prices a card by playing its deck with it and without it (src/deck-trials.ts), on made-up decks: an
// ordinary one, and one chosen from a collection (shelf-game.ts). It plays each run from its start, so it knows what its
// trials told it on the way, and is given rounds enough to answer.

import { describe, expect, it } from "vitest";
import type { ActionKey, CardId, Game, GameState } from "@yard/core";
import { cardId, legalAction, newRun, observe, seed, step } from "@yard/core";
import type { Bot } from "../src/index.ts";
import { BOT_DEFAULTS, makeBot, publicModel } from "../src/index.ts";
import type { DeckTried, DeckTrialsNumbers } from "../src/deck-trials.ts";
import { DECK_TRIALS, DeckTrialsBot } from "../src/deck-trials.ts";
import { AXE, CLUB, GUARD, KEY, LOCK, STONE, STRIKE, inDeck, offering, oftenPlayed, shelfGame } from "./shelf-game.ts";

const greedy = (g: Game): Bot => makeBot(g, { bot: "greedy" });
const MANY: DeckTrialsNumbers = { ...DECK_TRIALS, reward: { ...DECK_TRIALS.reward, least: 5, most: 10, share: 99 }, again: 5, pairs: { ...DECK_TRIALS.pairs, share: 99 }, swap: { ...DECK_TRIALS.swap, look: 5, least: 5, rounds: 10, share: 99 } };

const isReward = (s: GameState): boolean => s.screen.screen === "reward" && s.screen.queue[0]?.choice === "card";

type Went = { readonly answers: readonly ActionKey[]; readonly settings: readonly ActionKey[]; readonly end: GameState; readonly tried: readonly DeckTried[] };

/**
 * The run on `n` until the player has answered each of `offers`, one a card reward, and has made the settings that go with
 * the last: its answers, its settings and its trials. `from` changes the run as it starts.
 */
function run(game: Game, n: number, offers: readonly (readonly CardId[])[], o: { readonly numbers?: DeckTrialsNumbers; readonly from?: (s: GameState) => GameState } = {}): Went {
  const bot = new DeckTrialsBot(game, greedy(game), BOT_DEFAULTS, o.numbers ?? MANY);
  const [answers, settings, tried]: [ActionKey[], ActionKey[], DeckTried[]] = [[], [], []];
  bot.onTried = (t) => void tried.push(t);
  bot.reset();
  let s = (o.from ?? ((x) => x))(newRun(game, { seed: seed(n), difficulty: "regular" }));
  for (let i = 0; i < 5_000; i++) {
    const at = isReward(s) && answers.length < offers.length ? offering(s, offers[answers.length]!) : s;
    if (at.screen.screen === "over") throw new Error("the run ended early");
    const { key } = bot.decide(observe(game, at), publicModel(game, at));
    const isSetting = key.startsWith("setting:");
    if (answers.length === offers.length && !isSetting && at.screen.screen !== "encounter") return { answers, settings, end: at, tried };
    if (isSetting) settings.push(key);
    else if (isReward(at)) answers.push(key);
    const r = step(game, at, legalAction(game, at, key)!.action, { events: false });
    if (!r.ok) throw new Error(`${key} was refused`);
    s = r.state;
  }
  throw new Error("the run went on for ever");
}

const SIZE = 10;
const strikes = (n: number): CardId[] => Array<CardId>(n).fill(STRIKE);
/** A game whose runs start with this deck and one card more, at home. */
const withHome = (home: CardId, ...deck: readonly CardId[]): Game => shelfGame(deck.length, { deck: [home, ...deck] });
const plain: readonly CardId[] = [...strikes(6), ...Array<CardId>(SIZE - 6).fill(GUARD)];

describe("a card reward", () => {
  for (const [what, game] of [["an ordinary deck", shelfGame(null)], ["a deck chosen from a collection", shelfGame(SIZE)]] as const) {
    it(`is answered with the card whose deck fights best, wherever it stands in the offer, and never with a dead one: ${what}`, { timeout: 120_000 }, () => {
      for (const n of [1, 2]) {
        expect(run(game, n, [[STONE], [STONE, AXE, LOCK], [LOCK, STONE]]).answers).toEqual(["skipCard", `takeCard:${AXE}`, "skipCard"]);
      }
    });
  }

  it("takes a card that pays only beside another where the deck holds the other, and passes it where not", { timeout: 120_000 }, () => {
    const holds = (card: CardId): Game => shelfGame(null, { deck: [...plain, card] });
    for (const n of [1, 2]) {
      expect(run(holds(LOCK), n, [[KEY]]).answers).toEqual([`takeCard:${KEY}`]);
      expect(run(holds(STONE), n, [[KEY]]).answers).toEqual(["skipCard"]);
    }
  });

  it("takes such a card where the other is owned and at home, and brings that in with it", { timeout: 120_000 }, () => {
    const has = withHome(LOCK, ...plain);
    const { answers, end } = run(has, 1, [[KEY]]);
    expect(answers).toEqual([`takeCard:${KEY}`]);
    expect(inDeck(end.run)).toEqual(expect.arrayContaining([KEY, LOCK]));
    expect(inDeck(end.run)).toHaveLength(SIZE);
    expect(run(withHome(STONE, ...plain), 1, [[KEY]]).answers).toEqual(["skipCard"]);
    // Without the pairs nothing tells it that the two belong together.
    expect(run(has, 1, [[KEY]], { numbers: { ...MANY, pairs: { ...MANY.pairs, most: 0 } } }).answers).toEqual(["skipCard"]);
  });

  it("puts a card in for the worst of the deck, where the game would send another home", { timeout: 120_000 }, () => {
    const deck = [AXE, AXE, ...strikes(SIZE - 3), STONE];
    // No swap is made between fights, so what goes out goes at the reward.
    const numbers = { ...MANY, swap: { ...MANY.swap, most: 0 } };
    const { answers, end } = run(withHome(STONE, ...deck), 1, [[STONE], [CLUB]], { numbers, from: (s) => oftenPlayed(s, STONE) });
    expect(answers).toEqual(["skipCard", `takeCard:${CLUB}`]);
    expect(inDeck(end.run)).toEqual([...deck.filter((c) => c !== STONE), CLUB].sort());
  });

  it("is answered alike whatever the cards are called", { timeout: 120_000 }, () => {
    const other = (id: CardId): CardId => cardId(`z_${[...id].reverse().join("")}`);
    // No cards that may yet be found: those the game rolls by their names.
    const numbers = { ...MANY, reward: { ...MANY.reward, more: [0] } };
    for (const size of [null, SIZE]) {
      const cards = [CLUB, STONE, GUARD, KEY];
      const a = run(shelfGame(size), 1, [cards], { numbers });
      const b = run(shelfGame(size, { rename: other }), 1, [cards.map(other)], { numbers });
      const scores = (w: Went) => w.tried.filter((t) => t.about === "reward").map((t) => t.decks.map((d) => d.scores));
      expect(scores(b)).toEqual(scores(a));
      expect(b.answers).toEqual(a.answers.map((k) => (k === "skipCard" ? k : `takeCard:${other(k.slice("takeCard:".length) as CardId)}`)));
    }
  });
});

describe("a stop between fights", () => {
  it("swaps the card that does nothing for the one at home that does most, and leaves a good deck as it is", { timeout: 120_000 }, () => {
    const poor = run(withHome(AXE, ...strikes(SIZE - 1), STONE), 1, [[STONE]]);
    expect(poor.settings).toHaveLength(2);
    expect(inDeck(poor.end.run)).toEqual([...strikes(SIZE - 1), AXE].sort());
    expect(run(withHome(STONE, ...plain), 1, [[STONE]]).settings).toEqual([]);
  });
});
