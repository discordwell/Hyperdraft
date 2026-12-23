// The last of Perkin Loy, both ways, and the shell he takes of hers. A player on Hard broke the last shell with nothing left
// to hit with, ended the turn "to see whether sparing him is anything", and nothing came of it; and Loy got into a cast of 8
// where she had shed far bigger ones (2026-12-23).

import { describe, expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { createLog, legalActions, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import { LEFT } from "../content/story.ts";

const enc = (state: GameState) => {
  if (state.screen.screen !== "encounter") throw new Error("the fight is over");
  return state.screen.enc;
};
const act = (state: GameState, t: "play" | "mech" | "endTurn"): GameState => {
  const found = legalActions(game, state).find(({ action }) => action.t === t);
  if (found === undefined) throw new Error(`no ${t}`);
  const done = step(game, state, found.action);
  if (!done.ok) throw new Error(`refused: ${t}`);
  return done.state;
};
/** The fight with Loy, her hand all attacks, energy enough, and Loy's health at `hp`. */
function facing(hp: number): GameState {
  const state = newRun(game, { seed: seed(5), difficulty: "hard", relics: [], deck: Array.from({ length: 10 }, () => ({ card: "cut", upgraded: false })) } as never);
  state.run.act = 3;
  startEncounter({ game, state, log: createLog(false) }, { caseId: "a3_loy" as never, soured: false, street: null });
  enc(state).player.energy = 9;
  enc(state).enemies[0]!.hp = hp;
  return state;
}
/** One Cut into the last of his shells. */
function undone(): GameState {
  const state = facing(1);
  const { loy } = (enc(state).mech as unknown as { moult: { beasts: { loy: { shells: string[]; at: number } } } }).moult.beasts;
  loy.at = loy.shells.length - 1;
  const after = act(state, "play");
  expect(enc(after).enemies.map((e) => e.enemy)).toEqual(["loy"]);
  return after;
}
const ended = (state: GameState) => ({ over: state.screen.screen !== "encounter", dead: state.run.flags.includes(LEFT.dead), left: state.run.flags.includes(LEFT.alive), health: state.run.hp });

describe("Loy with no shell left", () => {
  it("goes, if she ends that turn and has not hit him", () => {
    const state = undone(), { hp } = state.run;
    expect(ended(act(state, "endTurn"))).toEqual({ over: true, dead: false, left: true, health: hp });
  });
  it("dies, if she hits him, in that same turn too", () => expect(ended(act(undone(), "play"))).toMatchObject({ over: true, dead: true, left: false }));
  it("shows no blow, and nothing of what letting him be would do", () => {
    const { screen } = observe(game, undone());
    if (screen.view !== "encounter") throw new Error("no fight");
    const [{ intent, traits }] = screen.enemies as unknown as [{ intent: { parts: { text?: string }[] }; traits?: unknown[] }];
    expect(intent.parts.map((p) => p.text)).toEqual(["does nothing"]);
    expect(traits ?? []).toEqual([]);
  });
});

it("Loy takes the biggest cast she has left, not the last", () => {
  let state = act(facing(1), "play");
  expect(enc(state).enemies[0]!.enemy).toBe("loy_open");
  for (const shell of [30, 8]) {
    enc(state).player.block = shell;
    state = act(act(state, "mech"), "endTurn");
  }
  expect(enc(state).enemies[0]).toMatchObject({ enemy: "loy_cast", hp: 30 });
});
