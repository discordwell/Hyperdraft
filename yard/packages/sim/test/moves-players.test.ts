// Every player and reader on a made-up game whose module lists ways of playing a card and acts (ways-game.ts): each plays
// whole runs through `step` with the engine's own checks on, and each reading knows an act and a way when it sees one.

import { describe, expect, it } from "vitest";
import type { Action, GameState } from "@yard/core";
import { deckCards, legalActions, observe, step } from "@yard/core";
import type { BotSpec, Plan } from "../src/index.ts";
import { T2_DEFAULTS, Waiter, decisionKind, lethalOnTheLast, longestTurn, makeBot, newStats, optionsOf, planWords, playMeasuredRun, playWaitFight, playsOf, probeDefaults, searchTurn } from "../src/index.ts";
import { RunRecord } from "../src/kit-record.ts";
import { CALL, GUARD, JAB, ONE, PASSED, SWING, smithyGame, smithyTurn } from "./ways-game.ts";

const game = smithyGame();
const foe = (hp: number) => (s: GameState): void => {
  if (s.screen.screen === "encounter") s.screen.enc.enemies[0]!.hp = hp;
};
const after = (s: GameState, key: string): GameState => {
  const l = legalActions(game, s).find((x) => (x.key as string) === key);
  const r = l === undefined ? null : step(game, s, l.action, { events: false });
  if (r === null || !r.ok) throw new Error(`${key} is not legal`);
  return r.state;
};

describe("the players on a game whose module lists moves of its own", () => {
  const small = { t2: { maxSteps: 600 } };
  const players: readonly [string, BotSpec, { readonly acts: boolean }][] = [
    ["random", { bot: "random" }, { acts: true }],
    ["the first timer", { bot: "first" }, { acts: true }],
    ["one card at a time", { bot: "greedy" }, { acts: true }],
    ["the turn's search", { bot: "t2", ...small }, { acts: true }],
    ["the rollouts", { bot: "c3", t2: { maxSteps: 300, maxNodes: 4 }, rollouts: 1 }, { acts: true }],
  ];
  it.each(players)("%s plays a whole run, its acts and ways among its moves", { timeout: 60_000 }, (_name, spec, want) => {
    const seen = { acts: 0, ways: 0, fights: 0 };
    const row = playMeasuredRun(game, 1, makeBot(game, spec), newStats(), {
      difficulty: "regular", cap: 4_000, tier0: "deep",
      onStep: ({ before, action, after: next }) => {
        if (before.screen.screen !== "encounter") return;
        if (action.t === "mech") seen.acts++;
        if (action.t === "play" && action.how !== undefined) seen.ways++;
        if (next.screen.screen !== "encounter") seen.fights++;
      },
    });
    expect(row.result).not.toBe("capped");
    expect(seen.fights).toBeGreaterThan(0);
    if (want.acts) expect(seen.acts).toBeGreaterThan(0);
  });

  it("plays with cards that sit out: no check misses them, and a run's row lists them apart from the deck", { timeout: 60_000 }, () => {
    const g = smithyGame({ over: { sitsOut: (run) => deckCards(run).filter((c) => c.card === GUARD).map((c) => c.uid) } });
    let last: GameState | null = null;
    playMeasuredRun(g, 1, makeBot(g, { bot: "greedy" }), newStats(), { difficulty: "regular", cap: 4_000, tier0: "deep", onStep: (s) => void (last = s.after) });
    const part = new RunRecord(g, last!).finish(last!);
    expect(part.deck).toContain(SWING);
    // Whether or not one of them was made better on the way.
    const guard = (c: string): boolean => c.replace(/\+$/, "") === GUARD;
    expect(part.deck.some(guard)).toBe(false);
    expect(part.home!.length).toBeGreaterThan(0);
    expect(part.home!.every(guard)).toBe(true);
    const whole = new RunRecord(game, last!).finish(last!);
    expect([...part.deck, ...part.home!].sort()).toEqual([...whole.deck].sort());
    expect(whole.home).toBeUndefined();
  });

  it("the waiter waits with acts and ways too, and the loop probe ends its turns", () => {
    const start = smithyTurn(game, [SWING, CALL, GUARD, JAB], { rest: [GUARD, SWING, CALL, GUARD, GUARD, SWING], edit: foe(30) });
    for (const mode of ["search", "safe"] as const) {
      const waiter = new Waiter(game, makeBot(game, { bot: "greedy" }), 2, mode, { ...T2_DEFAULTS, maxSteps: 600 });
      expect(playWaitFight(game, start, waiter, 30).turns).toBeGreaterThan(2);
      expect([...waiter.line.keys()].join(", ")).toMatch(/Guard|Call|forge|end the turn/);
    }
    const probe = longestTurn(game, { cards: [{ card: CALL, upgraded: true }, { card: JAB, upgraded: false }], relics: [] }, { ...probeDefaults(game), caseId: ONE, tries: 2 });
    expect(probe.plays).toBe(2);
  });
});

describe("the readings of a turn with ways and acts", () => {
  const s = smithyTurn(game, [SWING, CALL, GUARD], { edit: foe(14) });

  it("a foe left standing that only an act and a later way could kill was a kill left", () => {
    const standing = (hp: number) => lethalOnTheLast(game, smithyTurn(game, [SWING, CALL, GUARD], { at: PASSED, edit: foe(hp) }));
    expect([standing(14), standing(15)]).toEqual([true, false]);
  });

  it("a plan is told in its own words, each move as it stands when it is made", () => {
    const plan = searchTurn(game, s, { ...T2_DEFAULTS, chanceSamples: 0 }, { steps: 0 }).plans[0]!;
    const said = planWords(game, s, plan);
    expect(said).toContain("stoke the forge");
    expect(said).toMatch(/Call, then .*helper 1 blows on the forge, then .*Swing hot on foe 1, then the fight's end$/);
    const plain: Plan = { ...plan, plays: [{ t: "play", card: 3, target: null } as unknown as Action] };
    expect(planWords(game, s, plain)).toMatch(/^Guard, then/);
  });

  it("an act is a decision of its own kind, and an option names its way", () => {
    const called = after(s, "play:2");
    const act = legalActions(game, called).find((l) => l.action.t === "mech")!.action;
    expect(decisionKind(called, act)).toBe("act");
    const options = optionsOf(game, called, observe(game, called));
    expect(options.find((o) => o.key === "mech:smithy:blow:f1")).toMatchObject({ act: "helper 1 blows on the forge" });
    expect(options.find((o) => o.key === "play:1:e1>hot")).toMatchObject({ play: SWING, how: "hot on foe 1" });
  });

  it("a card is probed in each way it can be played", () => {
    expect(playsOf(game, s, 1).map((a) => (a.t === "play" ? (a.how ?? "") : a.t))).toEqual(["", "hot"]);
  });
});
