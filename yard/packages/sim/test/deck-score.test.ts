// A deck scored without playing the run on (player-agents unit U0-5): the score moves with the deck, still tells decks
// apart where the chance to get through is 0 for both, and is a function of the kept state alone.

import { describe, expect, it } from "vitest";
import type { Game, GameState } from "@yard/core";
import { newRun, observe, seed } from "@yard/core";
import { BOT_DEFAULTS, makeBot } from "../src/index.ts";
import type { DeckScore } from "../src/deck-score.ts";
import { packState, playStarts, scoreDeck, unpackState } from "../src/deck-score.ts";
import { t2Pilot } from "../src/trials.ts";
import { game as beast } from "../../../games/beast/content/index.ts";
import { game as stub } from "../../../games/stub-map/content/index.ts";

/** The map's fixture with one foe a case, whose health the test sets. */
const withFoes = (hp: number): Game => ({
  ...stub,
  content: {
    ...stub.content,
    enemies: Object.fromEntries(Object.entries(stub.content.enemies).map(([id, e]) => [id, { ...e, hp }])) as Game["content"]["enemies"],
    cases: Object.fromEntries(Object.entries(stub.content.cases).map(([id, c]) => [id, { ...c, enemies: c.enemies.slice(0, 1) }])) as Game["content"]["cases"],
  },
});

const board = (g: Game): GameState => newRun(g, { seed: seed(7), difficulty: "regular" });
const score = (g: Game, s: GameState, samples = 6, sd = 7): DeckScore => scoreDeck(g, s, t2Pilot(g, BOT_DEFAULTS), samples, sd);

/** The deck with every card raised a tier: the same cards at the same places, stronger. */
const raised = (s: GameState): GameState => ({
  ...s,
  run: { ...s.run, deck: Object.fromEntries(Object.entries(s.run.deck).map(([uid, c]) => [uid, { ...c, tier: 1 }])) },
});

const lost = (d: DeckScore): number => d.fights.filter((f) => f.role === "plain").reduce((a, f) => a + f.lost.reduce((x, y) => x + y, 0), 0);

describe("a deck's score", () => {
  it("is better for a stronger deck: less health lost, less health asked, no less chance to get through", () => {
    const game = withFoes(90);
    const s = board(game);
    const [plain, strong] = [score(game, s), score(game, raised(s))];
    expect(lost(strong)).toBeLessThan(lost(plain));
    expect(strong.asks!).toBeLessThan(plain.asks!);
    expect(strong.through).toBeGreaterThanOrEqual(plain.through);
    for (const d of [plain, strong]) {
      expect(d.through).toBeGreaterThanOrEqual(0);
      expect(d.throughFull).toBeLessThanOrEqual(1);
    }
  });

  it("tells two decks apart by the health they ask where neither ever gets through", () => {
    const game = withFoes(1500);
    const s = board(game);
    const [plain, strong] = [score(game, s), score(game, raised(s))];
    expect([plain.through, strong.through]).toEqual([0, 0]);
    expect(strong.asks!).toBeLessThan(plain.asks!);
    expect(strong.asks!).toBeGreaterThan(strong.maxHp);
  });

  it("falls with the health the run has left, and full health is the deck's own", () => {
    const game = withFoes(90);
    const s = board(game);
    const hurt = { ...s, run: { ...s.run, hp: Math.ceil(s.run.maxHp / 4) } };
    const [whole, less] = [score(game, s), score(game, hurt)];
    expect(whole.through).toBe(whole.throughFull);
    expect(less.throughFull).toBe(whole.throughFull);
    expect(less.through).toBeLessThan(whole.through);
  });
});

describe("the trials of a run", () => {
  it("are its seed's own, so two runs with one deck do not meet one luck", () => {
    const game = withFoes(90);
    const s = board(game);
    expect(score(game, s, 6, 7)).toEqual(score(game, s, 6, 7));
    expect(score(game, s, 6, 8).fights).not.toEqual(score(game, s, 6, 7).fights);
  });
});

describe("the states a run keeps", () => {
  it("are the start of each later act, where the way on is chosen, and score the same once packed", () => {
    // A game of three acts, its foes made frail so that a quick player walks through them.
    const frail = Object.fromEntries(Object.entries(beast.content.enemies).map(([id, e]) => [id, { ...e, hp: 1 }])) as Game["content"]["enemies"];
    const game: Game = { ...beast, content: { ...beast.content, enemies: frail } };
    const run = playStarts(game, makeBot(game, { bot: "greedy" }), 3, "regular");
    expect(run.starts.map((s) => s.act)).toEqual(Array.from({ length: run.act - 1 }, (_, i) => i + 2));
    expect(run.starts.length).toBeGreaterThan(0);
    const start = run.starts[0]!;
    const s = unpackState(start.state);
    expect(s.screen.screen).toBe("board");
    expect(s.run.act).toBe(start.act);
    expect(observe(game, s).legal.some((l) => l.action.t === "travel")).toBe(true);
    const read = score(game, s, 2);
    expect(score(game, unpackState(packState(s)), 2)).toEqual(read);
    // With acts still to come, the deck is tried against them too: the last act's boss and the next act's first hard fight.
    const ready = read.fights.filter((f) => f.role === "ready");
    expect(ready).toHaveLength(2);
    for (const f of ready) expect([f.lost, f.foes, f.turns].map((xs) => xs.length), f.case).toEqual([2, 2, 2]);
  });
});
