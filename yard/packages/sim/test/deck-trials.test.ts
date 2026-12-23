// The player that prices a card by playing its deck with it and without it (src/deck-trials.ts), on made-up decks: an
// ordinary one, and one chosen from a collection (shelf-game.ts). It plays each run from its start, so it knows what its
// trials told it on the way. Most tests give it rounds enough to answer; the ones on DECK_TRIALS play it as it ships, and
// deck-trials.soak.test.ts counts those answers over more starts.

import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { CardId, CaseId, Game, GameState } from "@yard/core";
import { cardId, legalAction, newRun, observe, seed, step } from "@yard/core";
import { BOT_DEFAULTS, publicModel } from "../src/index.ts";
import type { DeckTried, DeckTrialsNumbers } from "../src/deck-trials.ts";
import { DECK_TRIALS, DeckTrialsBot } from "../src/deck-trials.ts";
import type { Ask } from "../src/kit-play.ts";
import { playerOf } from "../src/kit-play.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";
import type { Went } from "./deck-trials-run.ts";
import { SIZE, answersTo, greedy, isReward, plain, run as played, strikes, tookWith, withHome } from "./deck-trials-run.ts";
import { AXE, CLUB, GUARD, KEY, LOCK, STONE, STRIKE, inDeck, offering, oftenPlayed, shelfGame, twice } from "./shelf-game.ts";

const MANY: DeckTrialsNumbers = { ...DECK_TRIALS, reward: { ...DECK_TRIALS.reward, least: 5, most: 10, share: 99 }, again: 5, pairs: { ...DECK_TRIALS.pairs, share: 99 }, swap: { ...DECK_TRIALS.swap, look: 5, least: 5, rounds: 10, share: 99 } };

/** A run with rounds enough for every answer, unless it is given other numbers. */
const run: typeof played = (game, n, offers, o = {}) => played(game, n, offers, { numbers: MANY, ...o });

describe("a card reward", () => {
  for (const [what, game] of [["an ordinary deck", shelfGame(null)], ["a deck chosen from a collection", shelfGame(SIZE)]] as const) {
    it(`is answered with the card whose deck fights best, wherever it stands in the offer, and never with a dead one: ${what}`, { timeout: 120_000 }, () => {
      for (const n of [1, 2]) {
        expect(run(game, n, [[STONE], [STONE, AXE, LOCK], [LOCK, STONE]]).answers).toEqual(["skipCard", `takeCard:${AXE}`, "skipCard"]);
      }
    });
  }

  it("is passed where the pass pays more than the card is worth", { timeout: 120_000 }, () => {
    const pays = (gold: number): Game => shelfGame(SIZE, { deck: plain, passPays: { health: 0, gold } });
    expect(run(pays(1), 1, [[AXE]]).answers).toEqual([`takeCard:${AXE}`]);
    expect(run(pays(1_000), 1, [[AXE]]).answers).toEqual(["skipCard"]);
  });

  it("takes a card that pays only beside another where the deck holds the other, and passes it where not", { timeout: 120_000 }, () => {
    const holds = (card: CardId): Game => shelfGame(null, { deck: [...plain, card] });
    for (const n of [1, 2]) {
      expect(run(holds(LOCK), n, [[KEY]]).answers).toEqual([`takeCard:${KEY}`]);
      expect(run(holds(STONE), n, [[KEY]]).answers).toEqual(["skipCard"]);
    }
  });

  it("takes such a card where the other is owned and at home, and brings that in with it, as the player ships", { timeout: 120_000 }, () => {
    const deck = [...strikes(SIZE - 1), GUARD];
    const has = withHome(LOCK, ...deck);
    for (const went of answersTo(has, [KEY], 4)) {
      expect(tookWith(went, KEY, LOCK)).toBe(true);
      expect(inDeck(went.end.run)).toHaveLength(SIZE);
    }
    for (const went of answersTo(withHome(STONE, ...deck), [KEY], 4)) expect(went.answers).toEqual(["skipCard"]);
    // Without the pairs nothing tells it that the two belong together.
    expect(run(has, 1, [[KEY]], { numbers: { ...DECK_TRIALS, pairs: { ...DECK_TRIALS.pairs, most: 0 } } }).answers).toEqual(["skipCard"]);
  });

  it("takes no such pair that is ahead but not plainly: two rounds say too little of the best of many", { timeout: 120_000 }, () => {
    const few = { ...DECK_TRIALS, pairs: { ...DECK_TRIALS.pairs, least: 2, rounds: 2 } };
    const went = answersTo(withHome(LOCK, ...plain), [KEY], 4, few);
    const led = went.filter((w) => w.tried.filter((t) => t.about === "pairs").at(-1)!.won.startsWith(`takeCard:${KEY}`));
    expect(led.length).toBeGreaterThanOrEqual(2);
    expect(went.map((w) => w.answers)).toEqual(went.map(() => ["skipCard"]));
  });

  it("puts a card in for the worst of the deck, where the game would send another home", { timeout: 120_000 }, () => {
    const deck = [AXE, AXE, ...strikes(SIZE - 3), STONE];
    // No swap is made between fights, so what goes out goes at the reward.
    const numbers = { ...MANY, swap: { ...MANY.swap, most: 0 } };
    const { answers, end } = run(withHome(STONE, ...deck), 1, [[STONE], [CLUB]], { numbers, from: (s) => oftenPlayed(s, STONE) });
    expect(answers).toEqual(["skipCard", `takeCard:${CLUB}`]);
    expect(inDeck(end.run)).toEqual([...deck.filter((c) => c !== STONE), CLUB].sort());
  });

  it("takes no card that only had luck once: one that is worth a little less than nothing wins now and then, and has to win again on fresh rolls", { timeout: 120_000 }, () => {
    const went = answersTo(shelfGame(null, { deck: plain }), [CLUB], 24);
    const lucky = went.filter((w) => w.tried.find((t) => t.about === "reward")!.won === `takeCard:${CLUB}`);
    expect(lucky.length).toBeGreaterThanOrEqual(4);
    expect(went.filter((w) => w.answers[0] === `takeCard:${CLUB}`).length).toBeLessThanOrEqual(1);
  });

  it("goes to the card the player itself likes best where the trials cannot tell two apart, wherever it stands in the offer", { timeout: 120_000 }, () => {
    // Beside the Lock the Key does more, and nothing on the Key says so.
    const has = shelfGame(null, { deck: [...plain, LOCK] });
    const by = (alike: number) => [[KEY, GUARD], [GUARD, KEY]].flatMap((offer) => answersTo(has, offer, 2, { ...DECK_TRIALS, again: 0, reward: { ...DECK_TRIALS.reward, behind: 99, alike } }).map((w) => w.answers[0]));
    expect(new Set(by(0))).toEqual(new Set([`takeCard:${KEY}`]));
    expect(new Set(by(99))).toEqual(new Set([`takeCard:${GUARD}`]));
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

  it("makes no swap that is ahead but not plainly: two rounds say too little of the best of many", { timeout: 120_000 }, () => {
    const few = { ...DECK_TRIALS, swap: { ...DECK_TRIALS.swap, least: 2, rounds: 2, share: 99 } };
    const { settings, tried } = run(withHome(CLUB, ...strikes(SIZE - 1), STONE), 1, [[STONE]], { numbers: few });
    expect(tried.find((t) => t.about === "swap")!.won).not.toBe("stay");
    expect(settings).toEqual([]);
  });
});

describe("the trials of a run", () => {
  it("say twice, the second time on fresh rolls, that a card, a pair or a swap is better before it is made", { timeout: 120_000 }, () => {
    const card = run(shelfGame(SIZE), 1, [[AXE]], { numbers: DECK_TRIALS });
    const pair = run(withHome(LOCK, ...strikes(SIZE - 1), GUARD), 1, [[KEY]], { numbers: DECK_TRIALS });
    const swap = run(withHome(AXE, ...strikes(SIZE - 1), STONE), 1, [[STONE]]);
    expect([card.answers, pair.answers, swap.settings.length]).toEqual([[`takeCard:${AXE}`], [`takeCard:${KEY}`], 2]);
    for (const [went, about] of [[card, "reward"], [pair, "pairs"], [swap, "swap"]] as const) {
      const first = went.tried.findLastIndex((t) => t.about === about && t.won !== "stay");
      const [once, again] = [went.tried[first]!, went.tried[first + 1]!];
      expect([again.about, again.won]).toEqual(["again", once.won]);
      const scores = (t: DeckTried) => t.decks.find((d) => d.name === once.won)!.scores.slice(0, 2);
      expect(scores(again)).not.toEqual(scores(once));
    }
  });

  it("are never with a foe that is behind the run: at the reward of an act's boss they are with the next act's", { timeout: 120_000 }, () => {
    const frail = { ...scaffold, content: { ...scaffold.content, enemies: Object.fromEntries(Object.entries(scaffold.content.enemies).map(([id, e]) => [id, { ...e, hp: 5 }])) } } as unknown as Game;
    for (const game of [twice(shelfGame(null, { deck: Array<CardId>(SIZE).fill(AXE) })), twice(frail)]) {
      const bot = new DeckTrialsBot(game, greedy(game), BOT_DEFAULTS);
      const boss = game.content.acts[0].boss.fallback;
      const [before, after]: [Set<CaseId>, Set<CaseId>] = [new Set(), new Set()];
      let s = newRun(game, { seed: seed(1), difficulty: "regular" });
      bot.onTried = (t) => { for (const f of t.foes) (s.run.closed.includes(boss) ? after : before).add(f as CaseId); };
      bot.reset();
      while (s.run.act === game.content.acts[0].act) {
        const r = step(game, s, legalAction(game, s, bot.decide(observe(game, s), publicModel(game, s)).key)!.action, { events: false });
        if (!r.ok) throw new Error("refused");
        s = r.state;
      }
      expect(before).toContain(boss);
      expect(after.size).toBeGreaterThan(0);
      expect([...after].map((c) => game.content.cases[c]!.act)).toEqual([...after].map(() => 2));
    }
  });

  it("are asked of what the player can see: another seed under the same screen changes neither them nor the answer", { timeout: 60_000 }, () => {
    const game = withHome(LOCK, ...plain);
    /** The first reward of a run, `seen` on another seed, and what the player that came there makes of it. */
    const answered = (seen: (s: GameState) => GameState) => {
      const bot = new DeckTrialsBot(game, greedy(game), BOT_DEFAULTS, MANY);
      const tried: DeckTried[] = [];
      bot.onTried = (t) => void tried.push(t);
      bot.reset();
      let s = newRun(game, { seed: seed(3), difficulty: "regular" });
      while (!isReward(s)) {
        const r = step(game, s, legalAction(game, s, bot.decide(observe(game, s), publicModel(game, s)).key)!.action, { events: false });
        if (!r.ok) throw new Error("refused");
        s = r.state;
      }
      const at = seen(offering(s, [KEY, STONE]));
      return { sees: observe(game, at), key: bot.decide(observe(game, at), publicModel(game, at)).key, tried };
    };
    const said = answered((s) => s);
    expect(said.tried.map((t) => t.about)).toContain("pairs");
    expect(answered((s) => ({ ...s, run: { ...s.run, seed: seed(987_654) } }))).toEqual(said);
  });

  it("are laid on the build's own player by --draft deck, and the same start gives the same run", { timeout: 60_000 }, async () => {
    const { pack } = JSON.parse(readFileSync(join(import.meta.dirname, "../../../games/stub-map/game.json"), "utf8")) as { pack: Ask["pack"] };
    const player = await playerOf({ game: "stub-map", pack, player: "--bot greedy", laid: { draft: "deck" } });
    expect(player.plays).toBe("--bot greedy --draft deck");
    const row = async () => ({ ...(await player.play({ seed: 11, difficulty: "regular", salt: 0 })), seconds: 0 });
    expect(await row()).toEqual(await row());
  });
});
