// Every player and reader on a made-up game whose module lists ways of playing a card and acts (ways-game.ts): each plays
// whole runs through `step` with the engine's own checks on, and each reading knows an act and a way when it sees one.

import { describe, expect, it } from "vitest";
import type { Action, ActionKey, GameState, Mechanic } from "@yard/core";
import { actionKey, deckCards, isPlayAct, legalActions, observe, playActionsOf, step } from "@yard/core";
import type { Bot, BotSpec, Plan } from "../src/index.ts";
import { LoopFinder, T2_DEFAULTS, Waiter, decisionKind, greedyPolicy, lethalOnTheLast, listsMoves, makeBot, newStats, optionsOf, planWords, playMeasuredRun, playWaitFight, playsOf, rand, sameMove, searchTurn, simIn, triedLines, turnMoves } from "../src/index.ts";
import { RunRecord } from "../src/kit-record.ts";
import { CALL, GUARD, JAB, ONE, PASSED, SWING, TWO, smithy, smithyGame, smithyTurn } from "./ways-game.ts";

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
  // The rollouts play their first fight only: a run of theirs takes a quarter of a minute.
  const players: readonly [string, BotSpec, { readonly actions: number }][] = [
    ["random", { bot: "random" }, { actions: 4_000 }],
    ["the first timer", { bot: "first" }, { actions: 4_000 }],
    ["one card at a time", { bot: "greedy" }, { actions: 4_000 }],
    ["the turn's search", { bot: "t2", ...small }, { actions: 4_000 }],
    ["the rollouts", { bot: "c3", t2: { maxSteps: 60, maxNodes: 2, beam: 2 }, rollouts: 1 }, { actions: 20 }],
  ];
  // Stays: the players play what a module lists, 22 December 2026.
  it.each(players)("%s plays its fights, acts and ways among its moves", { timeout: 300_000 }, (_name, spec, { actions }) => {
    const seen = { acts: 0, ways: 0, fights: 0 };
    const row = playMeasuredRun(game, 1, makeBot(game, spec), newStats(), {
      difficulty: "regular", cap: actions, tier0: "deep",
      onStep: ({ before, action, after: next }) => {
        if (before.screen.screen !== "encounter") return;
        if (action.t === "mech") seen.acts++;
        if (action.t === "play" && action.how !== undefined) seen.ways++;
        if (next.screen.screen !== "encounter") seen.fights++;
      },
    });
    if (actions === 4_000) expect(row.result).not.toBe("capped");
    expect(seen.fights).toBeGreaterThan(0);
    expect(seen.acts).toBeGreaterThan(0);
  });

  it("plays with cards that sit out: no check misses them, and a run's row lists them apart from the deck", { timeout: 300_000 }, () => {
    const g = smithyGame({ over: { sitsOut: (run) => deckCards(run).filter((c) => c.card === GUARD).map((c) => c.uid) } });
    let last: GameState | null = null;
    playMeasuredRun(g, 1, makeBot(g, { bot: "greedy" }), newStats(), { difficulty: "regular", cap: 4_000, tier0: "deep", onStep: (s) => void (last = s.after) });
    const part = new RunRecord(g, last!).finish(last!);
    const names = (cards: readonly string[]): string[] => cards.map((c) => c.replace(/\+$/, ""));
    expect(names(part.deck)).toContain(SWING);
    expect(names(part.deck)).not.toContain(GUARD);
    expect(names(part.home!)).toContain(GUARD);
    const whole = new RunRecord(game, last!).finish(last!);
    expect([...part.deck, ...part.home!].sort()).toEqual([...whole.deck].sort());
    expect(whole.home).toBeUndefined();
  });

  it("the waiter waits with acts and ways too, and the search for turns without end plays its cards", () => {
    const start = smithyTurn(game, [SWING, CALL, GUARD, JAB], { rest: [GUARD, SWING, CALL, GUARD, GUARD, SWING], edit: foe(30) });
    for (const mode of ["search", "safe"] as const) {
      const waiter = new Waiter(game, makeBot(game, { bot: "greedy" }), 2, mode, { ...T2_DEFAULTS, maxSteps: 600 });
      expect(playWaitFight(game, start, waiter, 30).turns).toBeGreaterThan(2);
      expect([...waiter.line.keys()].join(", ")).toMatch(/Guard|Call|forge|end the turn/);
    }
    const finder = new LoopFinder(game, ONE);
    finder.measure(1);
    expect([finder.moved, finder.feeds.has(`${CALL}+`)]).toEqual([true, true]);
  });
});

// Regression (2026-12-22): the first game gained an act that counts as a play (core Acts `play`), and with it every player
// of that game would have been handed to the search of moves that modules list, with the act listed twice.
describe("a game whose only acts count as plays", () => {
  const acts = { ...smithy().acts!, play: true as const };
  const { plays: _ways, ...plain } = smithy({ over: { acts } });
  const bought = { ...game, rules: { ...game.rules, mechanics: { defining: plain as unknown as Mechanic } } };
  const s = smithyTurn(bought, [SWING, CALL, GUARD], { edit: foe(14) });

  it("is searched and played as it was: its plays are core's own list, each act once", () => {
    expect([listsMoves(bought), listsMoves(game)]).toEqual([false, true]);
    const listed = turnMoves(simIn(bought, s)).map(actionKey);
    expect(listed).toContain("mech:smithy:stoke");
    expect(listed).toEqual(playActionsOf(simIn(bought, s)).map(actionKey));
    const both = { ...game, rules: { ...game.rules, mechanics: { defining: smithy({ over: { acts } }) as unknown as Mechanic } } };
    const all = turnMoves(simIn(both, s)).map(actionKey);
    expect(new Set(all).size).toBe(all.length);
  });

  // Regression (2026-12-24): the rest were left out of the search, so no player set Last Train's sight or moved a carriage.
  // Stays: Last Train: no player moved a carriage, 24 December 2026.
  it("where only some of its acts are plays, a search takes those with the plays, and the rest after them", () => {
    const some = { ...smithy().acts!, menu: () => ["bellows"], problem: () => null, play: { is: (p: string) => p === "stoke", menu: () => ["stoke"] } };
    const g = { ...game, rules: { ...game.rules, mechanics: { defining: { ...plain, acts: some } as unknown as Mechanic } } };
    const acts = (keys: readonly string[]) => keys.filter((k) => k.startsWith("mech:"));
    expect(acts(turnMoves(simIn(g, s)).map(actionKey))).toEqual(["mech:smithy:stoke", "mech:smithy:bellows"]);
    expect(acts(legalActions(g, s).map((l) => l.key))).toEqual(["mech:smithy:stoke", "mech:smithy:bellows"]);
    expect(["stoke", "bellows"].map((payload) => isPlayAct(g, { t: "mech", id: "smithy" as never, payload }))).toEqual([true, false]);
  });

  it("the simple player does not start to buy", () => {
    let at = s;
    for (let i = 0; i < 40 && at.screen.screen === "encounter"; i++) {
      const { action } = greedyPolicy(rand(i), legalActions(bought, at), at, bought);
      expect(action.t).not.toBe("mech");
      const r = step(bought, at, action, { events: false });
      if (!r.ok) throw new Error("refused");
      at = r.state;
    }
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

  // Regression (2026-12-22): a play turned on another foe was made in the card's first way, so a fight that only a later
  // way wins had no winning line and could be told as a soft lock.
  // Stays: a fight that could be won was told as a lock, 22 December 2026.
  it("a play turned on another foe is made in the way the player named", () => {
    const two = smithyTurn(game, [SWING, SWING], {
      at: TWO,
      edit: (st, k) => {
        k.heat = 2;
        if (st.screen.screen === "encounter") [st.screen.enc.enemies[0]!.hp, st.screen.enc.enemies[1]!.hp] = [40, 19];
      },
    });
    // It hits the first foe alone, hot, stoking between: turned on the second, the two blows are 11 and 8.
    let next = 0;
    const script = ["play:1:e1>hot", "mech:smithy:stoke", "play:2:e1>hot"];
    const stubborn: Bot = {
      name: "stubborn",
      reset: () => void (next = 0),
      decide: (obs) => ({ key: (script[next++] ?? obs.legal.find((l) => l.action.t === "endTurn")!.key) as ActionKey, steps: 0, search: null }),
    };
    expect(triedLines(game, two, stubborn, 1)).toMatchObject({ line: expect.stringMatching(/every aimed play/), play: { end: "won" } });
  });

  it("two ways of playing one card at one foe are two moves", () => {
    const [plain, hot] = turnMoves(simIn(game, s)).filter((m) => m.t === "play" && m.card === 1);
    expect([sameMove(plain!, hot!), sameMove(hot!, { ...hot! })]).toEqual([false, true]);
  });

  it("a card is probed in each way it can be played", () => {
    expect(playsOf(game, s, 1).map((a) => (a.t === "play" ? (a.how ?? "") : a.t))).toEqual(["", "hot"]);
  });
});
