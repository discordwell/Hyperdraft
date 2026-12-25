// A player named by a flag or a word is played as that one and no other, on the game it is asked for, and the same start
// gives the same run whoever plays it: or a table sets two players side by side and one of them was never there.

import { writeFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import type { Game, NamedTuning, Observation } from "@yard/core";
import { cardId, newRun, observe, seed } from "@yard/core";
import type { Bot, RouteNumbers, RunRow, Task } from "../src/index.ts";
import { RUN_DEFAULTS, applyOverrides, gameRefOf, makeBot, manifestOf, newStats, parseFlags, playMeasuredRun, publicModel, routeNumbers, runPool, runTaskWith, splitFlags } from "../src/index.ts";
import type { Laid } from "../src/kit-play.ts";
import { playerOf } from "../src/kit-play.ts";
import { OpensWith } from "../src/opening.ts";
import { testDir } from "../../tmp/src/test.ts";
import { game } from "../../../games/stub-map/content/index.ts";
import { fixture } from "./contract/fixture.ts";
import { gifted } from "./habits-cases.ts";
import { ownLock } from "./own-lock.ts";

ownLock();

const flags = (f: string) => parseFlags(splitFlags(`--game stub-map ${f}`));
const untimed = ({ seconds: _s, botSeconds: _b, ...row }: RunRow) => row;
/** Runs of the player `f` names. */
const rows = (g: Game, f: string, seeds: readonly number[] = [1, 2, 3]) => {
  const { spec, overrides } = flags(f);
  const task: Task = { game: gameRefOf(manifestOf("stub-map")), spec, seeds, difficulty: "hard", overrides };
  return runTaskWith(g, task).rows.map(untimed);
};
const kit = async (player: string, laid: Laid = {}) => {
  const its = await playerOf({ game: "stub-map", pack: manifestOf("stub-map").pack, player, laid });
  return Promise.all([1, 2, 3].map(async (n) => ({ ...(await its.play({ seed: n, difficulty: "hard", salt: 0 })), seconds: 0 })));
};

describe("the same start gives the same run", () => {
  it("whatever was played before it, and on the workers as on one thread", async () => {
    // The gifted game's gift is remembered by the player with habits, for that run alone.
    for (const [g, f] of [[gifted, "--bot greedy --habits full"], [game, "--bot t2 --beam 2 --max-nodes 4"]] as const) expect(rows(g, f)).toEqual([1, 2, 3].flatMap((n) => rows(g, f, [n])));
    const task: Task = { game: gameRefOf(manifestOf("stub-map")), spec: { bot: "greedy" }, seeds: [1, 2, 3], difficulty: "hard", overrides: flags("").overrides };
    const pooled = await runPool([task, { ...task, seeds: [4, 5] }], 2);
    expect(pooled.map((r) => r!.rows.map(untimed))).toEqual([task, { ...task, seeds: [4, 5] }].map((t) => runTaskWith(game, t).rows.map(untimed)));
  });

  it("by the command that plays a build as by the sim's own", async () => {
    const own = rows(game, "--bot greedy --habits full");
    expect((await kit("--bot greedy", { habits: "full" })).map((r) => [r.act, r.day])).toEqual(own.map((r) => [r.act, r.day]));
  });
});

describe("what is asked for reaches the runs", () => {
  // BRIEF 5.11, 6 December 2026: a game is played under one of its named tunings.
  it("a tuning by its name, and a rule set on top of it; what the game lacks is refused", () => {
    const calm: NamedTuning = { name: "calm", title: "Calm", about: "A test's.", sets: { "economy.maxHp": 500 } };
    const tuned: Game = { ...game, tunings: { base: game.content, list: [{ name: "base", title: "Base", about: "As written.", sets: {} }, calm] } };
    const asked = (f: string) => applyOverrides(tuned, flags(f).overrides);
    expect(asked("--tuning calm --tuning draw=0").content.economy.maxHp).toBe(500);
    const plays = (f: string) => Object.values(runTaskWith(tuned, { game: gameRefOf(manifestOf("stub-map")), spec: { bot: "greedy" }, seeds: [1], difficulty: "hard", overrides: flags(f).overrides }).stats.cards).reduce((n, c) => n + c.played, 0);
    expect([plays("--tuning calm") > 0, plays("--tuning calm --tuning draw=0")]).toEqual([true, 0]);
    for (const f of ["--tuning tight", "--tuning drawz=6"]) expect(() => asked(f)).toThrow(/tight|drawz/);
  });

  // 11 December 2026, Delve!: with a card added by --card the whole starter was played a tier too low.
  it("a card added to the starter, and the starter as the game deals it", () => {
    const slate: Game = { ...fixture, content: { ...fixture.content, tuning: { ...fixture.content.tuning, starterTier: 1, topTier: 3 } } };
    const tiers = (cards: readonly string[]) => {
      const dealt: number[][] = [];
      playMeasuredRun(slate, 5, makeBot(slate, { bot: "greedy" }), newStats(), { difficulty: "regular", cap: 1, tier0: "off", cards, onStep: (s) => void dealt.push(Object.values(s.before.run.deck).map((c) => c.tier)) });
      return dealt[0]!;
    };
    expect(tiers(["scaffold_strike"])).toEqual([...tiers([]), 1]);
  });

  it("the card a run is to open with, where it is laid out", () => {
    const opens: Game = { ...fixture, content: { ...fixture.content, firstChoice: { at: "start", cards: ["heavy", "look", "brace"].map((c) => cardId(`scaffold_${c}`)) } } };
    const s = newRun(opens, { seed: seed(5), difficulty: "regular" });
    const passes: Bot = { name: "passes", reset: () => {}, decide: (obs: Observation) => ({ key: obs.legal.find((l) => l.action.t === "skipCard")!.key, steps: 0, search: null }) };
    const opened = (card: string) => new OpensWith(passes, card).decide(observe(opens, s), publicModel(opens, s)).key;
    expect(["scaffold_heavy", "scaffold_brace", "scaffold_strike"].map(opened)).toEqual(["takeCard:scaffold_heavy", "takeCard:scaffold_brace", "skipCard"]);
  });

  it("a player that differs from another by its name, or by what is laid on it", async () => {
    const cards = join(testDir("yard-as-asked-"), "cards.json");
    writeFileSync(cards, JSON.stringify({ v: 1, game: game.content.name, runs: 400, none: 1, worth: {} }));
    const went = async (player: string, laid?: Laid) => (await kit(player, laid)).map((r) => [r.day, r.fights.map((f) => [f.case, f.turns, f.hpOut])]);
    const greedy = await went("--bot greedy");
    for (const [player, laid] of [["blind", {}], ["--bot t2 --beam 2 --max-nodes 4", {}], ["--bot greedy", { cards }], ["--bot greedy", { habits: "full" }], ["--bot greedy", { turned: "never go to fight" }]] as const) expect(await went(player, laid), JSON.stringify([player, laid])).not.toEqual(greedy);
  });
});

describe("what was found on one game or build is not used for another", () => {
  const numbers: RouteNumbers = { v: 1, game: "stub-map", commit: "a", player: "p", difficulty: "hard", runs: 50, reserve: 0.25, acts: { 1: { hard: 30, plain: 10, boss: 25, from: { hard: 50, plain: 50, boss: 50 } } } };

  it("the price of a road, or what a card is worth", async () => {
    const dir = testDir("yard-as-asked-");
    const [road, cards] = [join(dir, "road.json"), join(dir, "cards.json")];
    writeFileSync(road, JSON.stringify(numbers));
    expect(flags(`--route priced --route-numbers ${road}`).spec.priced?.numbers).toEqual(numbers);
    expect(() => parseFlags(splitFlags(`--game stub --route priced --route-numbers ${road}`))).toThrow(/stub-map/);
    writeFileSync(cards, JSON.stringify({ v: 1, game: "another", runs: 400, none: 0, worth: {} }));
    await expect(kit("--bot greedy", { cards })).rejects.toThrow(/found on another/);
  });

  it("nor are runs of two makings read as one", () => {
    const row = (n: number, over: object = {}) => ({ game: "g", commit: "c", player: "p", difficulty: "hard", seed: n, salt: 0, maxHp: 80, fights: [], ...over }) as unknown as Parameters<typeof routeNumbers>[0][number];
    expect(() => routeNumbers([row(1), row(2)])).not.toThrow();
    for (const k of ["game", "commit", "player", "difficulty"]) expect(() => routeNumbers([row(1), row(2, { [k]: "other" })])).toThrow(k);
    expect(() => routeNumbers([row(1), row(1)])).toThrow(/twice/);
  });
});
