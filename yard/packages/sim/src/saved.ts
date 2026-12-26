// What a run has few of and a fight can spend: Santa Claude's presents, four an act, each worth ten tokens and a hand now, or
// something for the whole run at the desk of whoever gets it. By the health of one fight alone it always pays to open them:
// `look` opened all four on the first foe of the first night, and `weigh` in every fight it tried a card in (2026-12-26).
// So whoever plays a fight on for a tool keeps them, but in the run's last fight.

import type { Action, EncSim, Game } from "@yard/core";
import { caseDef, isLastAct } from "@yard/core";
import { buttonKey } from "./acts.ts";
import { withoutButtons } from "./turned.ts";

/** The module that has such a thing, and the button that spends it, by the front of its key. */
const SAVED = { module: "limit", button: "act:limit open" } as const;

export const isLastFight = (game: Game, es: EncSim): boolean => isLastAct(game, es.run) && caseDef(game.content, es.enc.caseId).tier === "boss";

const saves = (game: Game): boolean => Object.values(game.rules.mechanics).some((m) => (m as { readonly id: string } | undefined)?.id === SAVED.module);

/** Whether this act spends it. */
export const spendsSaved = (game: Game, action: Action): boolean => action.t === "mech" && saves(game) && buttonKey(action).startsWith(SAVED.button);

const known = new WeakMap<Game, Game>();
/** The game with that button closed in every fight but the last; the game itself where it has none. */
export function sparing(game: Game): Game {
  let its = known.get(game);
  if (its === undefined) known.set(game, (its = saves(game) ? withoutButtons(game, (es, button) => button.startsWith(SAVED.button) && !isLastFight(game, es)) : game));
  return its;
}
