// Runs of the player of src/deck-trials.ts on the made-up game (shelf-game.ts), for its tests.

import type { ActionKey, CardId, Game, GameState } from "@yard/core";
import { legalAction, newRun, observe, seed, step } from "@yard/core";
import type { Bot } from "../src/index.ts";
import { BOT_DEFAULTS, makeBot, publicModel } from "../src/index.ts";
import type { DeckTried, DeckTrialsNumbers } from "../src/deck-trials.ts";
import { DECK_TRIALS, DeckTrialsBot } from "../src/deck-trials.ts";
import { GUARD, STRIKE, inDeck, offering, shelfGame } from "./shelf-game.ts";

/** The player under the trials. */
export const greedy = (g: Game): Bot => makeBot(g, { bot: "greedy" });
export const isReward = (s: GameState): boolean => s.screen.screen === "reward" && s.screen.queue[0]?.choice === "card";

export type Went = { readonly answers: readonly ActionKey[]; readonly settings: readonly ActionKey[]; readonly end: GameState; readonly tried: readonly DeckTried[] };

/**
 * The run on `n` until the player has answered each of `offers`, one a card reward, and has made the settings that go with
 * the last: its answers, its settings and its trials. By the numbers it ships with, or by others. `from` changes the run
 * as it starts.
 */
export function run(game: Game, n: number, offers: readonly (readonly CardId[])[], o: { readonly numbers?: DeckTrialsNumbers; readonly from?: (s: GameState) => GameState } = {}): Went {
  const bot = new DeckTrialsBot(game, greedy(game), BOT_DEFAULTS, o.numbers ?? DECK_TRIALS);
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

/** How many cards fight in a deck chosen from a collection. */
export const SIZE = 10;
export const strikes = (n: number): CardId[] => Array<CardId>(n).fill(STRIKE);
/** A game whose runs start with this deck and one card more, at home. */
export const withHome = (home: CardId, ...deck: readonly CardId[]): Game => shelfGame(deck.length, { deck: [home, ...deck] });
export const plain: readonly CardId[] = [...strikes(6), ...Array<CardId>(SIZE - 6).fill(GUARD)];

/** The same start with so much money: the trials of its first reward are rolled afresh, and nothing else is different. */
export const withGold = (gold: number) => (s: GameState): GameState => ({ ...s, run: { ...s.run, gold } });

/** The answer to `offer` at the first reward of so many starts, each with its trials rolled afresh. */
export const answersTo = (game: Game, offer: readonly CardId[], starts: number, numbers: DeckTrialsNumbers = DECK_TRIALS): Went[] =>
  Array.from({ length: starts }, (_, k) => run(game, k + 1, [offer], { numbers, from: withGold(k + 1) }));

/** Whether the run took `card` with `other` beside it in the deck. */
export const tookWith = (w: Went, card: CardId, other: CardId): boolean => w.answers.at(-1) === `takeCard:${card}` && [card, other].every((c) => inDeck(w.end.run).includes(c));
