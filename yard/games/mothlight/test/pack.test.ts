import { expect, it } from "vitest";
import { createLog, legalAction, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import type { GameState } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";

function play(state: GameState, key: string) {
  const legal = legalAction(game, state, key);
  if (!legal) throw new Error(`Missing action: ${key}`);
  const result = step(game, state, legal.action);
  if (!result.ok) throw new Error(result.rejected.reason);
  return result.state;
}

const open = () => play(newRun(game, { seed: seed(1), difficulty: "regular" }), "takeRelic:moth_jar");

it.each([
  ["regular", 1, "shore", 29, 7],
  ["hard", 1, "shore", 29, 7],
  ["regular", 2, "shore", 39, 10],
  ["hard", 2, "shore", 61, 13],
  ["hard", 3, "shore", 104, 19],
  ["regular", 3, "deep", 101, 16],
  ["hard", 3, "deep", 261, 22],
  ["hard", 3, "beacon", 567, 22],
] as const)("%s act %i %s shows and deals the tuned attack", (difficulty, act, room, hp, damage) => {
  const state = newRun(game, { seed: seed(1), difficulty });
  state.run.act = act;
  const fight = Object.values(game.content.cases).find(entry => entry.id === `moth_${act}_${room}`)!;
  startEncounter({ game, state, log: createLog(false) }, { caseId: fight.id, soured: false, street: null });
  const screen = observe(game, state).screen;
  if (screen.view !== "encounter") throw new Error(fight.name);
  expect(screen.enemies[0]).toMatchObject({ hp, intent: { text: expect.stringContaining(String(damage)) } });
  const next = play(state, "endTurn:");
  const bleeding = room === "beacon" ? 2 : 0;
  expect(next.run.hp).toBe(state.run.hp - damage - bleeding);
  if (room === "deep") {
    const perHit = difficulty === "hard" ? 11 : 8;
    expect(observe(game, next).screen).toMatchObject({ enemies: [{ intent: { text: `Breach ${perHit}x2` } }] });
    expect(play(next, "endTurn:").run.hp).toBe(next.run.hp - 2 * perHit);
  }
});

it.each([0, 1, 2])("checks the wick before the oil jar carries %i energy", energy => {
  let state = open();
  for (const key of ["play:1:e1", "play:6", "play:9"].slice(0, 3 - energy)) state = play(state, key);
  const next = play(state, "endTurn:");
  expect(play(JSON.parse(JSON.stringify(state)), "endTurn:")).toEqual(next);
  expect(observe(game, next).screen).toMatchObject({ view: "encounter", energy: 3 + energy, statuses: { grit: energy === 1 ? 2 : 0 } });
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
