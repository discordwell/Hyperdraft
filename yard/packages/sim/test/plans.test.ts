// Decks found beforehand (src/plans.ts, bin/find-plans.ts) and the player that builds its deck by them (src/plan-draft.ts;
// `--draft plans`).

import { spawnSync } from "node:child_process";
import { mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { expect, it } from "vitest";
import type { CardId, Game, GameState } from "@yard/core";
import { newRun, observe, seed } from "@yard/core";
import { testDir } from "../../tmp/src/test.ts";
import { type Bot, publicModel } from "../src/index.ts";
import { readRows } from "../src/kit-row.ts";
import { PlanDraftBot, stillToCome } from "../src/plan-draft.ts";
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

// 2026-12-26: the odds of the first run a process weighed stood for every run after it, and each offer was rolled as a run's first, where a rare hardly comes.
it("tells what the offers ahead will bring by the run as it stands, whichever run was weighed before it", () => {
  const drops = { id: "scaffold_drops", name: "Drops", rarity: "common", passives: { triggers: [], statics: [{ mod: "economy", field: "offerSize", delta: 1 }] } };
  const rare = { ...look, id: E, rarity: "rare" };
  const game = { ...stubMap, content: { ...stubMap.content, relics: { [drops.id]: drops }, cards: { ...stubMap.content.cards, [E]: rare }, economy: { ...stubMap.content.economy, offerOdds: { ...stubMap.content.economy.offerOdds, normal: { common: 9700, uncommon: 0, rare: 300 } }, rarePity: { start: -500, perCommon: 100 } } } } as unknown as Game;
  const all = (run: GameState["run"]): number => [...stillToCome(game, run).values()].reduce((a, b) => a + b, 0);
  const before = all(begun.run), with4 = all({ ...begun.run, relics: [drops.id] } as unknown as GameState["run"]);
  expect(with4 / before).toBeCloseTo((game.content.economy.offerSize + 1) / game.content.economy.offerSize, 1);
  expect(all(begun.run)).toBe(before);
  expect(stillToCome(game, begun.run).get(E)).toBeGreaterThan(0);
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

// 2026-12-26: a file of rows was taken for a set's by its name and first start alone, whoever had played it with whatever cards.
it("plays a set's own cards by the player asked for, in a folder another search wrote sets of that name into", () => {
  const dir = testDir("yard-plans-"), YARD = join(import.meta.dirname, "../../.."), rows = join(dir, "rows");
  const find = (player: string, cards: Readonly<Record<string, number>>): void => {
    writeFileSync(join(dir, "sets.json"), JSON.stringify([{ name: "one", cards }]));
    const found = spawnSync(process.execPath, ["packages/sim/bin/find-plans.ts", "--game", "stub-map", "--tree", "--player", player, "--sets", join(dir, "sets.json"), "--made", "0", "--change", "0", "--runs", "1", "--at-once", "1", "--out", rows], { cwd: YARD, encoding: "utf8" });
    expect([found.status, found.stderr]).toEqual([0, ""]);
  };
  const played = (): readonly string[] => readdirSync(rows).filter((f) => f.endsWith(".jsonl")).flatMap((f) => readRows(readFileSync(join(rows, f), "utf8")).map((r) => `${r.player.slice(0, 12)} ${/take card:(\w+)/.exec(r.player)![1]!}`)).sort();
  find("--bot random", { scaffold_look: 2 });
  find("--bot random", { scaffold_heavy: 2 });
  find("--bot greedy", { scaffold_look: 2 });
  const all = ["--bot greedy scaffold_look", "--bot random scaffold_heavy", "--bot random scaffold_look"];
  expect(played()).toEqual(all);
  // The same search again goes on where it was: there is nothing left to play.
  find("--bot random", { scaffold_look: 2 });
  expect(played()).toEqual(all);
}, 120_000);
