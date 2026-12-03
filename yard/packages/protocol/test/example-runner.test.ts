// The example runner (core/src/examples/run.ts) against a scripted engine:
// initialRun, startEncounter and step are replaced, so this tests how examples
// are built and checked, not the rules. The wine cellar runs on the real engine
// in content-noir/test/examples.test.ts.

import { beforeEach, describe, expect, it, vi } from "vitest";
import type { Action, EventBlock, Example, Game, GameState, RunState, StepResult } from "@yard/core";
import { actionId, buildExampleState, cardId, caseId, runExample } from "@yard/core";
import { copy, encounterState, euid, key, uid } from "./fixtures.ts";

const engine = vi.hoisted(() => ({
  steps: [] as ((state: GameState, action: Action) => StepResult)[],
  actions: [] as Action[],
}));

vi.mock("../../core/src/rng.ts", async (original) => ({ ...(await original<object>()), contentHash: () => "test" }));
vi.mock("../../core/src/run/new-run.ts", async (original) => ({
  ...(await original<object>()),
  initialRun: (_game: Game, setup: { forced: RunState["forced"] }): RunState => ({ ...encounterState().run, forced: setup.forced }),
}));
vi.mock("../../core/src/engine/encounter.ts", async (original) => ({
  ...(await original<object>()),
  startEncounter: (sim: { state: GameState }) => {
    sim.state.screen = encounterState().screen;
  },
}));
vi.mock("../../core/src/engine/step.ts", async (original) => ({
  ...(await original<object>()),
  step: (_game: Game, state: GameState, action: Action): StepResult => {
    engine.actions.push(action);
    const next = engine.steps.shift();
    if (next === undefined) throw new Error("no scripted step left");
    return next(state, action);
  },
}));

const game = { content: { cases: { wine_cellar: { street: false } } } } as unknown as Game;
const block = (kind: EventBlock["block"], children: EventBlock["children"]): EventBlock => ({ block: kind, label: kind, children });
const PLAYER = { unit: "player" } as const;

const example: Example = {
  id: "runner",
  title: "Runner",
  teaches: [],
  setup: {
    case: caseId("wine_cellar"),
    difficulty: "regular",
    hp: 68,
    gold: 99,
    deck: ["jab", "snoop", "shot_of_rye", "duck", "case_file", "gumshoe"].map((c, i) => ({
      label: ["Jab", "Snoop", "Shot", "Duck", "CaseFile", "Gumshoe"][i]!,
      card: cardId(c),
      upgraded: false,
    })),
    relics: [],
    flags: [],
    shuffles: [["Duck", "Gumshoe", "CaseFile", "Jab", "Snoop", "Shot"], ["Jab"]],
    picks: [
      { actor: "scene", turn: 1, action: actionId("one_rat") },
      { actor: "R2", turn: 3, action: actionId("bite") },
    ],
    enemies: { R1: 1, R2: 2 },
  },
  script: [
    { expect: [{ check: "turn", is: 2 }, { check: "hand", is: ["Jab", "Snoop", "Shot"] }, { check: "paired", are: ["Shot"] }, { check: "case", steps: ["done", [1, 2]] }] },
    { act: { do: "play", card: "Jab", target: "R1" } },
    { expect: [{ check: "enemies", are: ["R2"] }, { check: "energy", is: 2 }, { check: "hp", is: 99 }] },
    { act: { do: "endTurn", spend: ["Shot", "Snoop"], optionalFirst: false } },
    { afterEnemyTurn: [{ check: "block", is: 4 }, { check: "hp", is: 67 }, { check: "turn", is: 2 }] },
    { expect: [{ check: "block", is: 0 }, { check: "turn", is: 3 }] },
    { act: { do: "play", card: "Duck", target: null } },
    { expect: [{ check: "turn", is: 99 }] },
  ],
};

function killRat1(state: GameState): StepResult {
  const next = copy(state);
  if (next.screen.screen !== "encounter") throw new Error("not an encounter");
  next.screen.enc.enemies.shift();
  next.screen.enc.player.energy = 2;
  next.screen.enc.piles.hand.shift();
  next.screen.enc.piles.discard.push(uid(1));
  return { ok: true, state: next, events: [] };
}

function endTurn(state: GameState): StepResult {
  const next = copy(state);
  if (next.screen.screen !== "encounter") throw new Error("not an encounter");
  next.screen.enc.turn = 3;
  next.run.hp = 67;
  const events = [
    block("endTurn", [
      block("enemyTurn", [
        { e: "block", unit: PLAYER, delta: 4, after: 4 },
        { e: "hp", unit: PLAYER, delta: -1, after: 67, cause: "damage" },
      ]),
      block("turnStart", [
        { e: "block", unit: PLAYER, delta: -4, after: 0 },
        { e: "turnStarted", turn: 3 },
      ]),
    ]),
  ];
  return { ok: true, state: next, events };
}

beforeEach(() => {
  engine.steps.length = 0;
  engine.actions.length = 0;
});

describe("buildExampleState", () => {
  it("states the shuffles and picks as forced rolls keyed by the encounter, labels as uids", () => {
    const state = buildExampleState(game, example.setup);
    expect(state.screen.screen).toBe("encounter");
    expect(state.run.forced).toEqual({
      "shuffle/wine_cellar/1": { forced: "order", uids: [4, 6, 5, 1, 2, 3] },
      "shuffle/wine_cellar/2": { forced: "order", uids: [1] },
      "intent/wine_cellar/scene/1": { forced: "pick", action: "one_rat" },
      "intent/wine_cellar/e2/3": { forced: "pick", action: "bite" },
    });
  });
});

describe("runExample", () => {
  it("runs actions by label, checks expect against the current state and afterEnemyTurn against the fold, and stops at a rejection", () => {
    engine.steps.push(killRat1, endTurn, () => ({ ok: false, rejected: { reason: "illegal", key: key("play:4") }, legal: [] }));
    const report = runExample(game, example);
    expect(engine.actions).toEqual([
      { t: "play", card: uid(1), target: euid(1) },
      { t: "endTurn", spend: [uid(2), uid(3)], optionalFirst: false },
      { t: "play", card: uid(4), target: null },
    ]);
    expect(report.ok).toBe(false);
    expect(report.failures).toEqual([
      { at: 2, check: { check: "hp", is: 99 }, actual: "hp 68" },
      { at: 6, check: null, actual: "rejected play:4" },
    ]);
    expect(report.events).toHaveLength(1);
  });

  it("reports a failed check with what it found", () => {
    engine.steps.push(killRat1);
    const report = runExample(game, {
      ...example,
      script: [{ act: { do: "play", card: "Jab", target: "R1" } }, { expect: [{ check: "enemies", are: ["R1", "R2"] }, { check: "ended", result: "victory" }] }],
    });
    expect(report.failures).toEqual([
      { at: 1, check: { check: "enemies", are: ["R1", "R2"] }, actual: "enemies [R2]" },
      { at: 1, check: { check: "ended", result: "victory" }, actual: "the encounter has not ended" },
    ]);
  });

  it("passes when every check holds", () => {
    engine.steps.push(killRat1, endTurn);
    const report = runExample(game, { ...example, script: example.script.slice(0, 6).filter((_, i) => i !== 2) });
    expect(report.failures).toEqual([]);
    expect(report.ok).toBe(true);
  });
});
