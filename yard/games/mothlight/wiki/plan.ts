// What a run of Mothlight is planned from (packages/wiki/src/plan/core.ts `OwnPlan`). Its pack says the rest: the coasts,
// the board of fights and what each pays.

import type { Game } from "../../../packages/core/src/index.ts";
import type { OwnPlan } from "../../../packages/wiki/src/plan/core.ts";
import { game } from "../content/index.ts";

const { defining } = game.rules.mechanics;
const { fits: _, ...everyLantern } = defining;
/** The game with nothing kept from a Dark Lantern, which the odds leave out. */
const lit: Game = { ...game, rules: { ...game.rules, mechanics: { ...game.rules.mechanics, defining: everyLantern } } };

export const own: OwnPlan = {
  from: { moth_firefly: "Other cards put it in your hand, for the fight." },
  taken: "You carry no Dark Lantern, which is never offered what only a light is good for.",
  deal: { game: lit },
};
