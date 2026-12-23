// Every verb the game's content may say: the run's, and the fight's.

import { fightVerbs, roadsideVerbs } from "../fight/index.ts";
import { runVerbs } from "../../../packages/run/src/run-verbs.ts";
import type { UseOf } from "../../../packages/run/src/verbs.ts";
import { WORTHS } from "./numbers.ts";
import { FIGHT_WORDS, ROADSIDE_WORDS, RUN_WORDS } from "./words.ts";

const run = runVerbs(RUN_WORDS, WORTHS);
export const VERBS = { ...run, ...fightVerbs(FIGHT_WORDS), ...roadsideVerbs(ROADSIDE_WORDS) };

/** What the run can do: garages, events, and artifacts between fights. */
export type RunUse = UseOf<typeof run>;
/** What a card may say, and an artifact in a fight. */
export type AnyUse = UseOf<typeof VERBS>;
