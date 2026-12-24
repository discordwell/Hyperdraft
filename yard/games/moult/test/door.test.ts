// "Each card you play makes the next one 2 harder", and 4 hits came with 2 more in each (2026-12-23): what is said of the cards
// that Number Nine counts behind its door is said of each hit.

import { expect, it } from "vitest";
import type { GameState } from "../../../packages/core/src/index.ts";
import { createLog, legalActions, newRun, observe, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { game } from "../content/index.ts";

const act = (state: GameState, t: "play" | "endTurn"): GameState => {
  const done = step(game, state, legalActions(game, state).find(({ action }) => action.t === t)!.action);
  if (!done.ok) throw new Error(`refused: ${t}`);
  return done.state;
};
const nine = (state: GameState) => { const { screen } = observe(game, state); if (screen.view !== "encounter") throw new Error("the fight is over"); return screen.enemies[0]!; };
/** Its door is shut on her turn, she plays so many cards, and it comes out: what the sign said, and each hit of the blow. */
function after(cards: number, room: string, act_: number, shells?: readonly string[]): { readonly says: string; readonly each: number; readonly times: number } {
  let state = newRun(game, { seed: seed(5), difficulty: "hard", deck: Array.from({ length: 10 }, () => ({ card: "plate", upgraded: false })) } as never);
  Object.assign(state.run, { act: act_, hp: 900, maxHp: 900 });
  startEncounter({ game, state, log: createLog(false) }, { caseId: room as never, soured: false, street: null });
  const enc = () => { if (state.screen.screen !== "encounter") throw new Error("the fight is over"); return state.screen.enc; };
  if (shells !== undefined) {
    Object.assign((enc().mech as unknown as { moult: { beasts: { loy: object } } }).moult.beasts.loy, { shells, at: 0 });
    enc().enemies[0]!.hp = 1;
    for (const { uid } of enc().piles.hand) Object.assign(state.run.deck[uid]!, { card: "cut" });
    state = act(state, "play");
    state = act(state, "endTurn");
  }
  while (nine(state).intent?.action !== ("shut" as string)) state = act(state, "endTurn");
  enc().player.energy = 9;
  for (let i = 0; i < cards; i++) state = act(state, "play");
  const says = nine(state).traits!.find((t) => t.id === "counted")!.says;
  state = act(state, "endTurn");
  const { intent } = nine(state), hit = intent!.parts.find((p) => p.part === "hit")!;
  expect(intent!.action).toBe("comes");
  return hit.part === "hit" ? { says, each: hit.perHit, times: hit.hits } : { says, each: 0, times: 0 };
}

it.each([["a2_nine", 2, undefined], ["a3_loy", 3, ["loy_number_nine", "loy_number_nine", "loy_stag", "loy_her"]]] as const)("%s: every card she plays while the door is shut is in each hit of the blow behind it, and the sign says so", (room, act_, shells) => {
  const none = after(0, room, act_, shells), three = after(3, room, act_, shells);
  expect(none.times).toBeGreaterThan(1);
  expect(three.each).toBeGreaterThan(none.each);
  expect(three.says).toBe(`Each hit does ${three.each - none.each} more when it comes out.`);
});
