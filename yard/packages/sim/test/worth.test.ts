// What an answer between two fights is worth to the run (src/worth.ts, src/weigh-draft.ts; `--draft weigh`).

import { expect, it } from "vitest";
import type { CardDef, Game, GameState } from "@yard/core";
import { newRun, observe, seed } from "@yard/core";
import { type Bot, defaultsFor, publicModel } from "../src/index.ts";
import { RAISE_BY_READING, WEIGH_DRAFT, WeighDraftBot } from "../src/weigh-draft.ts";
import { game as scaffold } from "../../../harness/scaffold/content/index.ts";

const card = (key: string, cost: number, effect: object, better = effect): CardDef => {
  const face = (e: object) => ({ cost, keywords: [], effect: [e] });
  return { id: `scaffold_${key}`, name: key, rarity: "common", archetype: "neutral", type: "op" in effect && effect.op === "damage" ? "attack" : "skill", symbols: [], base: face(effect), upgraded: face(better) } as unknown as CardDef;
};
const hit = (amount: number) => ({ op: "damage", amount, times: 1, target: { sel: "chosen" } });
const grit = (sel: string) => ({ op: "applyStatus", status: "grit", stacks: 3, target: { sel } });

/** Alone it does nothing: every blow after it is harder. */
const DRUM = card("drum", 0, grit("player"));
/** It speaks of the same and is a rarer card, and it is the foes whose blows are harder. */
const HORN = { ...card("horn", 0, grit("allEnemies")), rarity: "rare" } as CardDef, BUGLE = card("bugle", 0, grit("allEnemies"));
/** Two that read alike and cost alike, and one of them is worth making better. */
const BLADE = card("blade", 1, hit(5), hit(30)), SPOON = card("spoon", 1, hit(5), hit(6));
const game = { ...scaffold, content: { ...scaffold.content, cards: { ...scaffold.content.cards, ...Object.fromEntries([DRUM, HORN, BUGLE, BLADE, SPOON].map((c) => [c.id, c])) } } } as Game;

const begun = newRun(game, { seed: seed(1), difficulty: "regular" });
/** Takes the first thing it is offered. */
const first: Bot = { name: "first", reset() {}, decide: (obs) => ({ key: obs.legal[0]!.key, steps: 0, search: null }) };
const answers = (s: GameState, numbers = WEIGH_DRAFT): string => {
  const bot = new WeighDraftBot(game, first, defaultsFor(game), numbers);
  bot.reset();
  return bot.decide(observe(game, s), publicModel(game, s)).key;
};

// 2026-12-25: the strongest player took none of 78 cards that mainly make others stronger, and made its starting cards
// better before those it had picked.
it("takes a card for what it does through the others, and leaves one that does harm", () => {
  const offered = (...options: CardDef[]): GameState => ({ ...begun, screen: { screen: "reward", queue: [{ choice: "card", options: options.map((c) => ({ card: c.id, tier: 0 })) }], later: [], followUps: [], bossClosed: false } }) as unknown as GameState;
  expect(answers(offered(HORN, DRUM))).toBe(`takeCard:${DRUM.id}`);
  expect(answers(offered(BUGLE))).toBe("skipCard");
});

it("makes better the card that gains most by it, wherever it lies in the deck", () => {
  const cards = Object.values(begun.run.deck), last = cards.length - 1;
  for (const [blade, spoon] of [[0, last], [last, 0]] as const) {
    const deck = Object.fromEntries(cards.map((c, i) => [c.uid, i === blade ? { ...c, card: BLADE.id } : i === spoon ? { ...c, card: SPOON.id } : c]));
    expect(answers({ ...begun, run: { ...begun.run, deck }, screen: { screen: "study", left: 1 } } as GameState)).toBe(`upgrade:${cards[blade]!.uid}`);
  }
});

// 2026-12-25: with the same raises on their picked cards in place of the starting ones, decks of Delve! went further.
it("asked for raises alone, makes a picked card better before a starting one, and leaves the rest to the player", () => {
  const cards = Object.values(begun.run.deck);
  for (const at of [1, cards.length - 1]) {
    const deck = Object.fromEntries(cards.map((c, i) => [c.uid, i === at ? { ...c, card: HORN.id } : c]));
    expect(answers({ ...begun, run: { ...begun.run, deck }, screen: { screen: "study", left: 1 } } as GameState, RAISE_BY_READING)).toBe(`upgrade:${cards[at]!.uid}`);
  }
  // The first of these is what the player itself takes, and it does harm.
  const offer = { ...begun, screen: { screen: "reward", queue: [{ choice: "card", options: [BUGLE, DRUM].map((c) => ({ card: c.id, tier: 0 })) }], later: [], followUps: [], bossClosed: false } } as unknown as GameState;
  expect(answers(offer, RAISE_BY_READING)).toBe(`takeCard:${BUGLE.id}`);
});
