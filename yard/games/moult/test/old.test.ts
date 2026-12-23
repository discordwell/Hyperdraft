// Shell still on from last turn counts double in a moult: what was on her when their turn ended is old, everything since
// is new, and the button's number is what she gets.

import { expect, it } from "vitest";
import type { CaseId, GameState } from "../../../packages/core/src/index.ts";
import { createLog, legalActions, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";
import type { MoultView } from "../mechanics/moult.ts";

type Enc = Extract<GameState["screen"], { readonly screen: "encounter" }>["enc"];
const encOf = (s: GameState): Enc => {
  if (s.screen.screen !== "encounter") throw new Error("the fight is over");
  return s.screen.enc;
};
/** A first turn against the Watchman, who winds up and hits nobody, with this one card ten times over. */
function begin(card: string, relics: readonly string[] = [], upgraded = false): GameState {
  const state = newRun(game, { seed: seed(3), difficulty: "regular", deck: Array.from({ length: 10 }, () => ({ card, upgraded })) } as never);
  state.run.relics = relics as never;
  startEncounter({ game, state, log: createLog(false) }, { caseId: "a1_watchman" as CaseId, soured: false, street: null });
  return state;
}
const view = (s: GameState): MoultView => {
  const { screen } = observe(game, s);
  if (screen.view !== "encounter") throw new Error("the fight is over");
  return screen.mech!["moult"] as unknown as MoultView;
};
const might = (s: GameState): number => encOf(s).player.statuses.grit;
function go(s: GameState, ...kinds: readonly ("play" | "mech" | "endTurn")[]): GameState {
  return kinds.reduce((at, t) => {
    const legal = legalActions(game, at).find((l) => l.action.t === t);
    if (legal === undefined) throw new Error(`cannot ${t}`);
    const r = step(game, at, legal.action);
    if (!r.ok) throw new Error(`refused to ${t}`);
    return r.state;
  }, s);
}
/** The same fight with so much Shell on her now, as if it had just been put on. */
const wearing = (s: GameState, shell: number): GameState => {
  const at = structuredClone(s);
  encOf(at).player.block = shell;
  return at;
};
/** What the button says, and what she then has more. */
const pays = (s: GameState): readonly number[] => [view(s).moult.might, might(go(s, "mech")) - might(s)];

it("counts what she walks in with once, a full Cuirass too", () => {
  expect([view(begin("cut")).shell, view(begin("cut")).old, ...pays(begin("cut"))]).toEqual([15, 0, 3, 3]);
  expect([view(begin("cut", ["cuirass"])).shell, ...pays(begin("cut", ["cuirass"]))]).toEqual([30, 6, 6]);
});

it("counts what is on her before her first turn once, whatever put it there", () => {
  const sworn = begin("cut");
  const next = go(wearing(sworn, 28), "endTurn");
  expect(view(next).old).toBe(28);
  // The next fight begins with the relic that brings the last one's Shell along.
  next.run.mech = { ...next.run.mech, moult: { ...(next.run.mech?.["moult" as never] as object | undefined), wore: 22 } } as never;
  next.run.relics = ["cover"] as never;
  startEncounter({ game, state: next, log: createLog(false) }, { caseId: "a1_watchman" as CaseId, soured: false, street: null });
  expect([encOf(next).turn, view(next).shell > 15, view(next).old]).toEqual([1, true, 0]);
});

it("counts what stood through their turn double, and what she put on since once", () => {
  const next = go(wearing(begin("plate"), 20), "endTurn");
  expect([view(next).shell, view(next).old, ...pays(next)]).toEqual([20, 20, 8, 8]);
  const more = go(next, "play");
  expect([view(more).shell, view(more).old, ...pays(more)]).toEqual([27, 20, 9, 9]);
});

it("has nothing old left after a moult, till the new shell has stood through a turn", () => {
  const out = go(go(wearing(begin("plate"), 20), "endTurn"), "mech", "play");
  expect([view(out).shell, view(out).old]).toEqual([7, 0]);
  const next = go(out, "endTurn");
  expect(view(next).old).toBe(view(next).shell);
});

it("counts Shell that comes as her turn begins once, and a cast put back on once", () => {
  const buckled = go(wearing(begin("buckram"), 0), "play", "endTurn");
  expect(view(buckled).shell - view(buckled).old).toBeGreaterThan(0);
  const climbed = go(go(wearing(begin("climb"), 20), "endTurn"), "mech", "play");
  expect([view(climbed).shell > 0, view(climbed).old]).toEqual([true, 0]);
});

it("takes the newest off first when she sheds a part", () => {
  const next = wearing(go(wearing(begin("half"), 10), "endTurn"), 30);
  expect(view(next).old).toBe(10);
  // 15 of 30 come off, all of them new: 3 Might, and the 10 are still old.
  const half = go(next, "play");
  expect([might(half) - might(next), view(half).shell, view(half).old]).toEqual([3, 15, 10]);
  // With nothing new on, the 5 that come off are old and count as 10.
  const alone = go(wearing(begin("half"), 10), "endTurn");
  expect(might(go(alone, "play")) - might(alone)).toBe(2);
});

it("does not count new Shell as old in place of what came off as her turn began", () => {
  // Somebody's Door: 14 on, and 7 off as the next turn starts.
  const next = go(wearing(begin("takedoor"), 10), "play", "endTurn");
  expect([view(next).shell, view(next).old]).toEqual([17, 17]);
  const more = go(next, "play");
  expect([view(more).shell, view(more).old, ...pays(more)]).toEqual([30, 17, 9, 9]);
});

it("reads a fight saved before it as one with nothing old", () => {
  const next = go(wearing(begin("cut"), 20), "endTurn");
  delete (encOf(next).mech!["moult"] as { old?: number }).old;
  expect(pays(next)).toEqual([4, 4]);
});
