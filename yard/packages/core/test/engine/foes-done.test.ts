// A module's member once every foe has had its turn (mechanic.ts `hooks.foesDone`, 2026-12-23, for Pelagic): what it does is
// part of the turn that END TURN's forecast plays, with their moves behind it and nobody new there yet.

import { expect, it } from "vitest";
import type { Game, Mechanic } from "../../src/index.ts";
import { buildExampleState, caseId, enemyId, step } from "../../src/index.ts";
import { noir } from "../../../content-noir/src/index.ts";

const CASE = caseId("test_foes_done");
/** One whose every move is an attack, so that its first is. */
const strikes = Object.values(noir.content.enemies).find((e) => e.pattern.actions.every((a) => a.effect.some((op) => op.op === "attack")))!;
const some = Object.values(noir.content.cases).find((c) => c.tier === "normal")!;

it("runs once the foes have moved, before a wave comes in and before the next turn", () => {
  const seen: (readonly [turn: number, foes: number, hurt: boolean])[] = [];
  const plain = noir.rules.mechanics.defining;
  const watches: Mechanic = { ...plain, hooks: { ...plain.hooks, foesDone: (es) => void seen.push([es.enc.turn, es.enc.enemies.length, es.run.hp < 70]) } };
  const slot = { enemy: enemyId(strikes.id), cast: null, ownStep: null };
  const game: Game = {
    ...noir,
    rules: { ...noir.rules, mechanics: { ...noir.rules.mechanics, defining: watches } },
    content: { ...noir.content, cases: { ...noir.content.cases, [CASE]: { ...some, id: CASE, enemies: [slot], waves: [{ enemies: [slot], turn: 3 }] } } },
  };
  let s = buildExampleState(game, { case: CASE, difficulty: "regular", hp: 70, gold: 0, deck: [], relics: [], flags: [], shuffles: [], picks: [], enemies: {} });
  // A foe that has just come in sits its first turn out.
  for (let turn = 1; turn <= 2; turn++) {
    const r = step(game, s, { t: "endTurn", payload: "" });
    if (!r.ok) throw new Error(r.rejected.reason);
    s = r.state;
  }
  expect(seen).toEqual([[1, 1, false], [2, 1, true]]);
  expect(s.screen.screen === "encounter" && [s.screen.enc.turn, s.screen.enc.enemies.length]).toEqual([3, 2]);
});
