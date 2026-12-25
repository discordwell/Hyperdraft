// Feel It Tomorrow: damage to her health waits, whatever it comes by. The Stag's throw, "20 damage" on its own sign, took it at
// once, and so did what goes past Shell and the Death-watch's ceiling (a player, 2026-12-23).

import { expect, it } from "vitest";
import type { CaseId, EncounterState, GameState } from "../../../packages/core/src/index.ts";
import { createLog, encSim, legalActions, newRun, opsIn, seed, showMove, startEncounter, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { Fight } from "../mechanics/moult.ts";

const enc = (state: GameState): EncounterState => { if (state.screen.screen !== "encounter") throw new Error("the fight is over"); return state.screen.enc; };
const act = (state: GameState, t: string): GameState => {
  const found = legalActions(game, state).find(({ action }) => action.t === t), went = found === undefined ? null : step(game, state, found.action);
  if (went?.ok !== true) throw new Error(`cannot ${t}`);
  return went.state;
};
/** This fight in the middle of it, `card` alone in her hand and 12 Shell on her. */
function met(caseId: string, card: string): GameState {
  const state = newRun(game, { seed: seed(3), difficulty: "hard", deck: Array.from({ length: 12 }, () => ({ card, upgraded: false })) } as never);
  Object.assign(state.run, { act: Number(caseId[1]), hp: 200, maxHp: 200 });
  startEncounter({ game, state, log: createLog(false) }, { caseId: caseId as CaseId, soured: false, street: null });
  enc(state).player.block = 12;
  return state;
}
const fight = (state: GameState): Fight => enc(state).mech!["moult"] as unknown as Fight;
/** The card played, twice: the Taster has the first of any two. */
const putOff = (state: GameState): GameState => act(act(state, "play"), "play");

it("no foe's blow takes health while it can wait", () => {
  const blows = Object.values(game.content.cases).flatMap((c) => c.enemies.flatMap(({ enemy }) => game.content.enemies[enemy]!.pattern.actions.filter((a) => opsIn(a.effect).some((o) => o.op === "attack")).map((a) => ({ caseId: c.id as string, enemy, move: a.id }))));
  const once = [...new Map(blows.map((b) => [`${b.enemy} ${b.move}`, b])).entries()];
  const waited: string[] = [];
  for (const [name, { caseId, enemy, move }] of once) {
    let state = met(caseId, "tomorrow");
    const foe = enc(state).enemies.find((e) => e.enemy === enemy)!, { opener, then } = game.content.enemies[enemy]!.pattern;
    showMove(encSim({ game, state, log: createLog(false) }), foe.uid, move);
    // A foe whose rule looks at its order again after every card has to stand at that move in it.
    const at = then.kind === "cycle" ? [...opener, ...then.order].indexOf(move) : -1;
    if (at >= 0) foe.cursor.taken = at + 1;
    state = act(putOff(state), "endTurn");
    // What she Leaks goes as her turn starts, and is no damage: one less of it is left.
    const { bleeding } = enc(state).player.statuses;
    expect(200 - state.run.hp, name).toBe(bleeding > 0 ? bleeding + 1 : 0);
    if (fight(state).due > 0) waited.push(name);
  }
  expect(waited).toEqual(expect.arrayContaining(["stag throws", "snail_hunter reaches"]));
});

it("nor the Death-watch's ceiling, which is due as the next turn ends", () => {
  let state = putOff(met("a2_deathwatch", "tomorrow"));
  enc(state).player.energy = 9;
  Object.values((fight(state) as unknown as { beasts: { foes: Record<number, { n: number }> } }).beasts.foes)[0]!.n = 3;
  state = act(state, "play");
  expect(state.run.hp).toBe(200);
  expect(fight(state).owed).toBe(19 - 12);
});
