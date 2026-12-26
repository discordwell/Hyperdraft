// Decks found beforehand (src/plans.ts, bin/find-plans.ts) and the player that builds its deck by them (src/plan-draft.ts;
// `--draft plans`).

import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import type { CardId, Game, GameState } from "@yard/core";
import { newRun, observe, seed } from "@yard/core";
import { testDir } from "../../tmp/src/test.ts";
import { type Bot, publicModel } from "../src/index.ts";
import { PlanDraftBot } from "../src/plan-draft.ts";
import { type Proven, readPlans } from "../src/plans.ts";
import { game as scaffold } from "../../../games/stub-map/content/index.ts";
import { ownLock } from "./own-lock.ts";

ownLock();

const look = Object.values(scaffold.content.cards).find((c) => c.rarity === "common")!, [A, B, C, D, E] = ["a", "b", "c", "d", "e"].map((k) => `scaffold_${k}` as CardId) as [CardId, CardId, CardId, CardId, CardId];
const stubMap = { ...scaffold, content: { ...scaffold.content, cards: { ...scaffold.content.cards, ...Object.fromEntries([A, B, C, D, E].map((id) => [id, { ...look, id }])) } } } as Game;
const plan = (name: string, cards: Readonly<Record<string, number>>, won: number, better: readonly string[] = []): Proven => ({ name, cards, out: [], better, build: "b", player: "p", runs: 40, won, acts: 3 });
const PAIR = plan("pair", { [A]: 2, [B]: 1 }, 12), OTHER = plan("other", { [C]: 1, [D]: 1 }, 10);
/** Takes the first thing it is offered. */
const first: Bot = { name: "first", reset() {}, decide: (obs) => ({ key: obs.legal[0]!.key, steps: 0, search: null }) };
const begun = newRun(stubMap, { seed: seed(1), difficulty: "regular" });
const holding = (...cards: readonly CardId[]): GameState => {
  const deck = { ...begun.run.deck }, some = Object.values(begun.run.deck);
  cards.forEach((card, i) => { deck[some[i]!.uid] = { ...some[i]!, card }; });
  return { ...begun, run: { ...begun.run, deck } } as GameState;
};
const offered = (s: GameState, ...cards: readonly CardId[]): GameState => ({ ...s, screen: { screen: "reward", queue: [{ choice: "card", options: cards.map((card) => ({ card, tier: 0 })) }], later: [], followUps: [], bossClosed: false } }) as unknown as GameState;
const answers = (s: GameState, plans: readonly Proven[], { game = stubMap as Game } = {}): string => {
  const bot = new PlanDraftBot(game, first, plans);
  bot.reset();
  // It weighs a run against one that has just begun.
  bot.decide(observe(game, begun), publicModel(game, begun));
  return bot.decide(observe(game, s), publicModel(game, s)).key;
};

// 2026-12-25: the strongest player took none of the cards a person won with, for it tried each alone.
it("goes for the plan whose cards come, stays with one it has come far with, and leaves what is in neither", () => {
  expect(answers(offered(begun, E, C), [PAIR, OTHER])).toBe(`takeCard:${C}`);
  expect(answers(offered(holding(A, A), E, C), [PAIR, OTHER])).toBe("skipCard");
  expect(answers(offered(holding(A, A), C, B), [PAIR, OTHER])).toBe(`takeCard:${B}`);
  // Where the others may be taken, they are the player's under it to choose; where not, one more of a card the plan has is left too.
  expect(answers(offered(holding(A, A, B), E, A), [{ ...PAIR, others: "own" }])).toBe(`takeCard:${E}`);
  expect(answers(offered(holding(A, A, B), E, A), [PAIR])).toBe("skipCard");
});

it("may have no card at all, and goes by that until the cards of another have come", () => {
  const none = plan("none", {}, 18);
  expect(answers(offered(begun, E, C), [none, OTHER])).toBe("skipCard");
  expect(answers(offered(holding(C), E, D), [none, OTHER])).toBe(`takeCard:${D}`);
});

it("takes the relics a plan wants, and as many of a card it wants three of as come", () => {
  const one = { name: "A cup", rarity: "common", passives: { triggers: [], statics: [] } }, [other, its] = ["cup", "keys"].map((k) => `scaffold_${k}`) as [string, string];
  const game = { ...stubMap, content: { ...stubMap.content, relics: { [other]: { ...one, id: other }, [its]: { ...one, id: its } } } } as unknown as Game;
  const prize = { ...begun, screen: { screen: "reward", queue: [{ choice: "prizeRelic", options: [other, its] }], later: [], followUps: [], bossClosed: false } } as unknown as GameState;
  const many: Proven = { ...plan("many", { [A]: 3, [B]: 1 }, 10), relics: [its] };
  expect(answers(prize, [plan("many", { [A]: 3, [B]: 1 }, 10)], { game })).toBe(`takeRelic:${other}`);
  expect(answers(prize, [many], { game })).toBe(`takeRelic:${its}`);
  expect(answers(offered(holding(A, A, A), E, A), [many])).toBe(`takeCard:${A}`);
});

it("plays on by what is left of a plan on a build that has lost a card of it", () => {
  const { [A]: _, ...cards } = stubMap.content.cards, less = { ...stubMap, content: { ...stubMap.content, cards } } as Game;
  expect(answers(offered(begun, E, B), [plan("three", { [A]: 1, [B]: 1, [C]: 1 }, 10, [A, B])], { game: less })).toBe(`takeCard:${B}`);
});

it("finds plans by playing, writes them down, and --draft plans goes by them", () => {
  const dir = testDir("yard-plans-"), YARD = join(import.meta.dirname, "../../..");
  mkdirSync(join(dir, "rows"));
  writeFileSync(join(dir, "sets.json"), JSON.stringify([{ name: "one", cards: { scaffold_look: 2, scaffold_brace: 1 } }, { name: "two", cards: { scaffold_heavy: 2 } }]));
  const run = (...args: string[]) => spawnSync(process.execPath, args, { cwd: YARD, encoding: "utf8" });
  const player = ["--game", "stub-map", "--tree", "--player", "--bot random"];
  const found = run("packages/sim/bin/find-plans.ts", ...player, "--sets", join(dir, "sets.json"), "--made", "0", "--change", "0", "--runs", "1,2", "--keep", "2", "--at-once", "2", "--out", join(dir, "rows"));
  expect([found.status, found.stderr]).toEqual([0, ""]);
  const plans = readPlans(readFileSync(join(dir, "rows/plans.json"), "utf8"), "stub-map").plans;
  expect(plans.map((p) => [p.name, p.runs]).sort()).toEqual([["one", 2], ["two", 2]]);
  const played = run("packages/sim/bin/play-build.ts", ...player, "--draft", "plans", "--plans", join(dir, "rows/plans.json"), "--runs", "1", "--workers", "1", "--out", join(dir, "a.jsonl"));
  expect(played.status, played.stderr).toBe(0);
  const row = JSON.parse(readFileSync(join(dir, "a.jsonl"), "utf8")) as { went: { plan: string }[]; cards: { from: string; took: string | null }[] };
  expect(row.went.length).toBeGreaterThan(0);
  const its = new Set(plans.flatMap((p) => Object.keys(p.cards)));
  expect(row.cards.filter((c) => c.from !== "other" && c.took !== null && !its.has(c.took.replace(/\++$/, "")))).toEqual([]);
}, 120_000);
