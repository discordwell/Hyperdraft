import { expect, it } from "vitest";
import { caseId, createLog, legalAction, newRun, observe, relicId, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import type { ActNo, GameEvent, GameState, LogEntry } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";

function play(state: GameState, key: string) {
  const legal = legalAction(game, state, key);
  if (!legal) throw new Error(`Missing action: ${key}`);
  const result = step(game, state, legal.action);
  if (!result.ok) throw new Error(result.rejected.reason);
  return result.state;
}

const at = (difficulty: "regular" | "hard", act: ActNo, fight: string, relics: readonly string[] = []): GameState => {
  const state = newRun(game, { seed: seed(1), difficulty, relics: relics.map(relicId) });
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
      state.run.hp = state.run.maxHp = 500;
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
  let state = at("regular", 1, "moth_1_shore", ["moth_jar"]);
  for (const key of ["play:1:e1", "play:6", "play:9"].slice(0, 3 - energy)) state = play(state, key);
  const flame = 0;
  const next = play(state, "endTurn:");
  expect(play(JSON.parse(JSON.stringify(state)), "endTurn:")).toEqual(next);
  expect(observe(game, next).screen).toMatchObject({ view: "encounter", energy: 3 + energy, statuses: { grit: flame + (energy === 1 ? 2 : 0) } });
});

it("closes each elite and beacon when the last enemy falls, whatever comes up in its place", () => {
  const keepers = Object.values(game.content.cases).filter(fight => fight.tier !== "normal");
  expect(new Set(keepers.map((fight) => `${fight.act} ${fight.tier}`)).size).toBe(6);
  for (const fight of keepers) {
    let state = at("hard", fight.act, fight.id);
    for (let turn = 0; state.screen.screen === "encounter"; turn++) {
      expect(turn, fight.name).toBeLessThan(12);
      state.run.hp = state.run.maxHp = 500;
      for (const e of state.screen.enc.enemies) Object.assign(e, { hp: 1, statuses: { ...e.statuses, bleeding: 1 } });
      state = play(state, "endTurn:");
    }
  }
});
