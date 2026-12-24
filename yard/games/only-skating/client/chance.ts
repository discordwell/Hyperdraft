// What would have kept her up on the turn that lost a run (hindsight.ts says it), proved by playing it: the engine's own
// step from the state she stood in. Nothing is tried that would show her what she could not have known: a turn of theirs
// with a hidden move, or a card that draws or turns anything up (undo.ts).

import type { Game, GameState } from "../../../packages/core/src/index.ts";
import { cloneState, createLog, encSim, endTurnPlan, legalAction, legalActions, step } from "../../../packages/core/src/index.ts";
import { nameInDeck } from "../mechanics/line/card-name.ts";
import { standing } from "../mechanics/line/effects.ts";
import { lineOf } from "../mechanics/state.ts";
import { planHides } from "./shape.tsx";
import { undoable } from "./undo.ts";

/** A card of her hand by name that would have, or the least Block more, `NEAR` at most; each null where none does. */
export type Chance = { readonly card: string | null; readonly block: number | null };

/** How little short of standing is worth a word. */
export const NEAR = 10;

const lostNow = (s: GameState): boolean => s.screen.screen === "over" && s.screen.result !== "won";

/** What would have kept her up in place of the end of turn `key`, or null where that end lost no run or hid something. */
export function chanceOf(game: Game, state: GameState, key: string): Chance | null {
  const last = legalAction(game, state, key);
  if (last === null || last.action.t !== "endTurn" || state.screen.screen !== "encounter") return null;
  const { payload } = last.action;
  if (planHides(endTurnPlan(game, state, payload))) return null;
  const stands = (s: GameState): boolean =>
    legalActions(game, s).some((l) => {
      if (l.action.t !== "endTurn" || planHides(endTurnPlan(game, s, l.action.payload))) return false;
      const r = step(game, s, l.action, { events: false });
      return r.ok && !lostNow(r.state);
    });
  let card: string | null = null;
  for (const l of legalActions(game, state)) {
    if (l.action.t !== "play") continue;
    const r = step(game, state, l.action);
    if (!r.ok || r.state.screen.screen !== "encounter" || !undoable(l.action, r.events) || !stands(r.state)) continue;
    card = nameInDeck(game, state.run, l.action.card);
    if (card !== null) break;
  }
  // Regression (2026-12-24): lost with No Pads on, she was told "Three more Block and you're still up", where Block that comes to her is points.
  const es = encSim({ game, state, log: createLog(false) }), line = lineOf(es), noBlock = line !== null && standing(es, line, "blockPoints") > 0;
  let block: number | null = null;
  for (let n = noBlock ? NEAR + 1 : 1; n <= NEAR && block === null; n++) {
    const more = cloneState(state);
    if (more.screen.screen === "encounter") more.screen.enc.player.block += n;
    const r = step(game, more, last.action, { events: false });
    if (r.ok && !lostNow(r.state)) block = n;
  }
  return { card, block };
}
