// The lifts (content/lift.ts; 2026-12-22): the shut cage's push is the prize, so his own noise takes him higher, and a
// cage that bursts wins nothing at all.

import { describe, expect, it } from "vitest";
import type { CaseId, GameState } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, legalActions, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { CASES, ONE_HAND } from "../content/fights.ts";
import { game } from "../content/index.ts";
import { oneHandOf } from "../mechanics/cage/one-hand.ts";
import type { CageView } from "../mechanics/cage/words.ts";
import type { CageState } from "../mechanics/types.ts";
import { CAGE } from "../mechanics/types.ts";

const LIFTS = ONE_HAND.flat().filter((c) => typeof oneHandOf(game, c)!.rungs[0]!.at === "object");

function enter(id: CaseId, n = 1): GameState {
  const state = cloneState(newRun(game, { seed: seed(n), difficulty: "hard" }));
  const map = state.run.map!;
  const first = map.stops.find((x) => x.row === 0)!;
  map.at = first.id;
  map.taken.push(first.id);
  state.run.closed.push(CASES[0]!.id);
  state.run.act = game.content.cases[id]!.act;
  startEncounter({ game, state, log: createLog(false) }, { caseId: id, soured: false, street: { act: state.run.act, day: 1 } });
  return state;
}
const cageOf = (s: GameState): CageView => {
  const o = observe(game, s);
  if (o.screen.view !== "encounter") throw new Error("the room is over");
  return o.screen.mech![CAGE] as unknown as CageView;
};
/** The lift with all three in it, their panic so much, and the bars that just hold them, or none. */
function full(id: CaseId, panic: number, held = true): GameState {
  const s = enter(id);
  const es = encSim({ game, state: s, log: createLog(false) });
  const cage = es.enc.mech![CAGE] as unknown as CageState;
  for (const e of es.enc.enemies) {
    e.hp = 0;
    cage.inCage.push(e.uid);
  }
  const first = es.enc.enemies[0]!.uid;
  cage.panic[first] = panic;
  cage.bars = 0;
  if (held) cage.bars = cageOf(s).push;
  return s;
}
const end = (s: GameState): GameState => {
  const r = step(game, s, { t: "endTurn", payload: "press" });
  if (!r.ok) throw new Error(r.rejected.reason);
  return r.state;
};

/** Whether some way to play this hand has the first floor lit with a door that holds. */
function firstInReach(from: GameState): boolean {
  const seen = new Set<string>();
  const todo = [from];
  for (let s = todo.pop(); s !== undefined; s = todo.pop()) {
    const { door, bars, push, things, oneHand } = cageOf(s);
    if (oneHand!.rungs[0]!.now === "held" && door.press !== "burst") return true;
    const key = JSON.stringify([bars, push, things.map((t) => t.fright), encSim({ game, state: s, log: createLog(false) }).enc.piles.hand]);
    if (seen.has(key)) continue;
    seen.add(key);
    for (const { action } of legalActions(game, s)) {
      if (action.t !== "play" && action.t !== "chooseCard") continue;
      const r = step(game, s, action);
      if (r.ok && r.state.screen.screen === "encounter") todo.push(r.state);
    }
  }
  return false;
}

describe.each(LIFTS)("%s: the lift", (id) => {
  const asks = oneHandOf(game, id)!.rungs.map((r) => (typeof r.at === "object" ? r.at.push : 0));

  it("lights each floor by the push in the cage, the panic of his noise with it", () => {
    for (const panic of [0, 4, 9]) {
      const { push, oneHand } = cageOf(full(id, panic));
      expect(oneHand!.rungs.map((r) => [r.push, r.now])).toEqual(asks.map((a) => [a, push >= a ? "held" : undefined]));
    }
    expect(cageOf(full(id, 9)).push).toBe(cageOf(full(id, 0)).push + 9);
  });

  // A fresh player's hand could light no floor at all (2026-12-22). The deck a run begins with is what he may still have in
  // Act 1; nobody comes to Act 2 with so little, and even so seven in ten light it there.
  it("has its first floor in reach of the deck a run begins with", () => {
    const hands = Array.from({ length: 20 }, (_, i) => enter(id, i + 1));
    expect(hands.filter(firstInReach).length).toBeGreaterThanOrEqual(game.content.cases[id]!.act === 1 ? 18 : 14);
  });

  it("pays every floor its shut door's push came to", () => {
    const s = full(id, 99);
    const after = end(s);
    expect([after.run.gold - s.run.gold, after.run.hp, after.screen.screen]).toEqual([10, s.run.hp, "study"]);
  });

  it("wins nothing at all when it bursts, whatever it pushed, and what was in it hits him", () => {
    const s = full(id, 99, false);
    const before = cageOf(s);
    const after = end(s);
    expect([before.door.press, before.oneHand!.rungs.every((r) => r.now === "held")]).toEqual(["burst", true]);
    expect([after.run.gold, after.run.hp < s.run.hp, ["board", "encounter"].includes(after.screen.screen)]).toEqual([s.run.gold, true, true]);
  });
});
