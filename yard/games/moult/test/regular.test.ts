// The owner, 2026-12-25: on Regular nobody hits harder than the same foe does on Hard, nowhere. For an evening the first act's bosses did.
// Each foe is met on both in a room of its own act, early in it, by somebody who only ends her turns, and its blows are read off the page.

import { expect, it } from "vitest";
import type { Difficulty, GameState } from "../../../packages/core/src/index.ts";
import { createLog, legalActions, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";

/** Turn by turn, what each foe that stood there from the start shows, and what its hits come to together. */
function blows(room: string, act: number, difficulty: Difficulty): ReadonlyMap<string, number> {
  let state: GameState = newRun(game, { seed: seed(5), difficulty, relics: [], deck: Array.from({ length: 10 }, () => ({ card: "cut", upgraded: false })) } as never);
  Object.assign(state.run, { act, hp: 9000, maxHp: 9000 });
  startEncounter({ game, state, log: createLog(false) }, { caseId: room as never, soured: false, street: null });
  const out = new Map<string, number>();
  for (let turn = 1; turn <= 5; turn++) {
    const { screen } = observe(game, state);
    if (screen.view !== "encounter") break;
    for (const e of screen.enemies.slice(0, game.content.cases[room as never]!.enemies.length)) {
      const hits = e.intent?.parts.reduce((n, p) => (p.part === "hit" ? n + p.perHit * p.hits : n), 0) ?? 0;
      if (hits > 0) out.set(`${e.name}, ${e.intent!.name}, turn ${turn}`, hits);
    }
    const done = step(game, state, legalActions(game, state).find(({ action }) => action.t === "endTurn")!.action);
    if (!done.ok) throw new Error("refused");
    state = done.state;
  }
  return out;
}

it("nobody hits harder on Regular than on Hard", () => {
  const met = new Set<string>(), read = new Set<string>(), harder: string[] = [];
  for (const { id, act, enemies } of Object.values(game.content.cases)) {
    if (enemies.every((e) => met.has(e.enemy))) continue;
    for (const e of enemies) met.add(e.enemy);
    const hard = blows(id, act, "hard");
    for (const [what, n] of blows(id, act, "regular")) if (hard.has(what)) { read.add(what.split(",")[0]!); if (n > hard.get(what)!) harder.push(`${id}: ${what}: ${n}, on Hard ${hard.get(what)}`); }
  }
  expect(harder).toEqual([]);
  // Those of whom no blow is read wait for something she does.
  expect(read.size / met.size).toBeGreaterThan(0.8);
});
