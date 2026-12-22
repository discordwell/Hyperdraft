import { expect, it } from "vitest";
import { caseId, createLog, legalAction, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import type { GameEvent, GameState, LogEntry } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";

function play(state: GameState, key: string) {
  const legal = legalAction(game, state, key);
  if (!legal) throw new Error(`Missing action: ${key}`);
  const result = step(game, state, legal.action);
  if (!result.ok) throw new Error(result.rejected.reason);
  return result.state;
}

const at = (difficulty: "regular" | "hard", act: 1 | 2 | 3, fight: string): GameState => {
  const state = newRun(game, { seed: seed(1), difficulty });
  state.run.act = act;
  startEncounter({ game, state, log: createLog(false) }, { caseId: caseId(fight), soured: false, street: null });
  return state;
};
const flat = (log: readonly LogEntry[]): GameEvent[] => log.flatMap((x) => ("children" in x ? flat(x.children) : [x]));
const foesOf = (state: GameState) => {
  const screen = observe(game, state).screen;
  if (screen.view !== "encounter") throw new Error(screen.view);
  return screen.enemies;
};

// Over the whole game, not a table of numbers: every foe of every fight, through its first five moves on both settings.
it.each(["regular", "hard"] as const)("on %s, every hit a foe shows is the hit that lands", (difficulty) => {
  for (const fight of Object.values(game.content.cases)) {
    let state = at(difficulty, fight.act, fight.id);
    for (let turn = 1; turn <= 5; turn++) {
      if (state.screen.screen !== "encounter") throw new Error(fight.name);
      state.run.hp = state.run.maxHp;
      state.screen.enc.player.statuses = { grit: 0, exposed: 0, shaken: 0, bleeding: 0 };
      const shown = foesOf(state).flatMap((e) => e.intent!.parts).reduce((sum, p) => sum + (p.part === "hit" ? p.hits * p.perHit : 0), 0);
      const landed = step(game, state, legalAction(game, state, "endTurn:")!.action);
      if (!landed.ok) throw new Error(landed.rejected.reason);
      const hits = flat(landed.events).reduce((sum, e) => sum + (e.e === "hit" && e.target.unit === "player" ? e.amount : 0), 0);
      expect(hits, `${fight.name}, turn ${turn}`).toBe(shown);
      state = landed.state;
    }
  }
});

it("Hard's foes have more health than Regular's, in every fight", () => {
  for (const fight of Object.values(game.content.cases)) {
    const [regular, hard] = (["regular", "hard"] as const).map((d) => foesOf(at(d, fight.act, fight.id)).reduce((sum, e) => sum + e.hp, 0));
    expect(hard, fight.name).toBeGreaterThan(regular!);
  }
});

it.each([0, 1, 2])("checks the wick before the oil jar carries %i energy", energy => {
  const chart = play(newRun(game, { seed: seed(1), difficulty: "regular" }), "takeRelic:moth_jar");
  let state = play(chart, observe(game, chart).legal[0]!.key);
  for (let spent = energy; spent < 3; spent++) state = play(state, observe(game, state).legal.find(entry => entry.action.t === "play")!.key);
  const before = observe(game, state).screen;
  if (before.view !== "encounter") throw new Error(before.view);
  expect(before.energy).toBe(energy);
  const flame = before.statuses["grit"] ?? 0;
  const next = play(state, "endTurn:");
  expect(play(JSON.parse(JSON.stringify(state)), "endTurn:")).toEqual(next);
  expect(observe(game, next).screen).toMatchObject({ view: "encounter", energy: 3 + energy, statuses: { grit: flame + (energy === 1 ? 2 : 0) } });
});

it("closes each elite and beacon when the last enemy falls", () => {
  const keepers = Object.values(game.content.cases).filter(fight => fight.tier !== "normal");
  expect(keepers).toHaveLength(6);
  for (const fight of keepers) {
    const state = newRun(game, { seed: seed(1), difficulty: "hard" });
    state.run.act = fight.act;
    startEncounter({ game, state, log: createLog(false) }, { caseId: fight.id, soured: false, street: null });
    if (state.screen.screen !== "encounter") throw new Error(fight.name);
    state.screen.enc.enemies[0]!.hp = 1;
    const attack = observe(game, state).legal.find(entry => entry.action.t === "play" && entry.action.target !== null);
    expect(play(state, attack!.key).screen.screen).not.toBe("encounter");
  }
});
