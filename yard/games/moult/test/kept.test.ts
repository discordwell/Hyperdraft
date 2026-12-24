// A foe that is kept from drawing back a blow has not drawn it. She gave the Watchman a limb to chew as it opened its
// wing-cases, and it charged the turn after with wings it had never opened: the limb was thrown away (2026-12-23, a stranger
// playing by hand). It opens them again, and charges the turn after that. One that Get It Over With had do it has done it.

import { expect, it } from "vitest";
import type { EnemyId, GameState } from "../../../packages/core/src/index.ts";
import { createLog, enemyDef, legalActions, newRun, seed, startEncounter, step } from "../../../packages/core/src/index.ts";
import { fight } from "../content/foes/kit.ts";
import { game as moult } from "../content/index.ts";
import { drawsBack } from "../mechanics/beasts.ts";

const enc = (state: GameState) => {
  if (state.screen.screen !== "encounter") throw new Error("the fight is over");
  return state.screen.enc;
};
type Winds = { readonly foe: string; readonly winds: string; readonly blow: string; readonly taken: number };
const all: Winds[] = Object.values(moult.content.enemies).flatMap(({ id, pattern: { actions, opener, then } }) => {
  if (then.kind !== "cycle") return [];
  const order = [...opener, ...then.order, then.order[0]!], at = order.findIndex((x) => drawsBack(actions.find((a) => a.id === x)!));
  return at < 0 ? [] : [{ foe: id as string, winds: order[at]! as string, blow: order[at + 1]! as string, taken: at + 1 }];
});

/** This foe, drawing back its blow, and her hand all this card. */
function facing({ foe, winds, taken }: Winds, card: string): (t: "play" | "endTurn") => string {
  const alone = fight(1, "met", "Met", "normal", foe);
  const game = { ...moult, content: { ...moult.content, cases: { ...moult.content.cases, [alone.id]: alone } } } as typeof moult;
  let state = newRun(game, { seed: seed(5), difficulty: "hard", relics: [], deck: Array.from({ length: 5 }, () => ({ card, upgraded: false })) } as never);
  Object.assign(state.run, { hp: 900, maxHp: 900 });
  startEncounter({ game, state, log: createLog(false) }, { caseId: alone.id, soured: false, street: null });
  // With limbs to spare: short of them she is carried off, whatever was drawn back (the Hornet).
  (enc(state).mech!["moult"] as unknown as { grown: number }).grown += 5;
  const [e] = enc(state).enemies;
  e!.cursor.taken = taken;
  e!.intent = { action: winds as never, hesitate: false };
  return (t) => {
    const done = step(game, state, legalActions(game, state).find(({ action }) => action.t === t)!.action);
    if (!done.ok) throw new Error(`refused: ${t}`);
    state = done.state;
    const { intent, enemy } = enc(state).enemies[0]!;
    expect(enemyDef(game.content, enemy as EnemyId).id).toBe(foe);
    return intent!.hesitate ? "none" : (intent!.action as string);
  };
}

it.each(all)("$foe, kept from it: $winds again, and then $blow", (w) => {
  const does = facing(w, "chew");
  expect([does("play"), does("endTurn"), does("endTurn")]).toEqual(["none", w.winds, w.blow]);
});
it.each(all)("$foe, made to do it now: then $blow", (w) => {
  const does = facing(w, "over");
  expect([does("play"), does("endTurn")]).toEqual(["none", w.blow]);
});
