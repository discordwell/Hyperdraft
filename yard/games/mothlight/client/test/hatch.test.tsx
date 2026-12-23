import { expect, it } from "vitest";
import type { EnemyView, GameState } from "../../../../packages/core/src/index.ts";
import { legalAction, playerView, step } from "../../../../packages/core/src/index.ts";
import { layoutReplay } from "../../../../packages/shell/src/stage/timeline.ts";
import { game } from "../../content/index.ts";
import { fight, play } from "../../test/table.ts";
import type { Shape } from "../engine.tsx";
import client from "../index.tsx";
import { tellsOf } from "../skin/tells.ts";
import { encounterOf, enemyId, foesOn } from "../table.tsx";

const cards = Array.from({ length: 12 }, () => "fold");

/** The end of this turn: what is on the page before and after it, and every beat of it. */
function ends(state: GameState) {
  const r = step(game, state, legalAction(game, state, "endTurn:")!.action);
  if (!r.ok) throw new Error(r.rejected.reason);
  const before = client.engine.observe(state), obs = client.engine.observe(r.state);
  const { cues } = layoutReplay<Shape>(playerView(state), { shown: r.events, panels: [] }, { engine: client.engine, cues: client.cues, obs, before, timing: { level: "light", reach: () => 0 } }, "normal");
  return { state: r.state, before, obs, beats: cues.flatMap((c) => c.beats) };
}

it("has a Bread Thief come out of its egg where the egg stands, and the shell go once", () => {
  const { before, obs, beats } = ends(play(fight(cards, { room: "1_roost", hp: 400 }), "endTurn:", "endTurn:"));
  const eggs = encounterOf(before)!.enemies.filter((e) => e.enemy === "moth_1_egg"), thieves = encounterOf(obs)!.enemies.filter((e) => e.enemy === "moth_1_gull");
  expect([eggs.length, thieves.length]).toEqual([2, 2]);
  expect(beats.flatMap((b) => (b.beat === "defeat" ? [[b.who, b.how, b.by?.pose]] : []))).toEqual(eggs.map((e) => [enemyId(e.uid), "flee", "moth_1_egg_opens"]));
  expect(beats.flatMap((b) => (b.beat === "arrive" ? [[b.who, b.by?.pose]] : []))).toEqual(thieves.map((e) => [enemyId(e.uid), "moth_1_gull_hatches"]));
  // One after the other, each on its own side of her, and on the page after too.
  const [old, one, other] = encounterOf(obs)!.enemies, row = (shown: typeof obs, ...there: EnemyView[]) => foesOn({ shown, obs, view: { encounter: { enemies: there } } } as never).map((e) => e.enemy.replace("moth_1_", ""));
  expect(row(before, eggs[0]!, old!, eggs[1]!, one!)).toEqual(["gull", "nest", "egg"]);
  expect(row(before, old!, eggs[1]!, one!)).toEqual(["gull", "nest", "egg"]);
  expect(row(before, old!, one!, other!)).toEqual(["gull", "nest", "gull"]);
  expect(row(obs, old!, one!, other!)).toEqual(["gull", "nest", "gull"]);
});

it("turns the White Horse as your turn begins, while the page still has it as it was", () => {
  const { before, obs } = ends(fight(cards, { room: "1_race", hp: 400 })), told = (turn: number) => { const v = encounterOf(before)!; const { wave, tide } = tellsOf(before, { ...v, turn } as never, v.enemies[0]!); return [wave, tide]; };
  const after = encounterOf(obs)!, now = tellsOf(obs, after as never, after.enemies[0]!);
  expect(told(1)).not.toEqual(told(2));
  expect(told(2)).toEqual([now.wave, now.tide]);
});

it("opens the Albatross's wings with the blow that spends its share, and folds them for your next turn", () => {
  const o = client.engine.observe(fight(cards, { room: "3_rookery", hp: 400, foes: [] })), v = encounterOf(o)!, e = v.enemies[0]!;
  const told = (lost: number, turn = v.turn) => tellsOf(o, { ...v, turn, enemies: [{ ...e, hp: e.hp - lost }] } as never, e);
  expect([told(0).aloft, told(0).wing]).toEqual([0, 0]);
  expect(told(10).wing).toBeGreaterThan(0);
  expect(told(e.hp - 1).aloft).toBe(1);
  expect(told(e.hp - 1, v.turn + 1).aloft).toBe(0);
});
