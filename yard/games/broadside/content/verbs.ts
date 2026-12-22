// Every verb the game's content may say: the run's, and the fight's. The chosen fight's table takes the stand-in's place.

import { runVerbs } from "../rules/run-verbs.ts";
import { standInVerbs } from "../rules/stand-in.ts";
import type { UseOf } from "../rules/verbs.ts";
import { FIGHT_WORDS, RUN_WORDS } from "./words.ts";

const run = runVerbs(RUN_WORDS);
export const VERBS = { ...run, ...standInVerbs(FIGHT_WORDS) };

/** What the run can do: docks, events, and artifacts between fights. */
export type RunUse = UseOf<typeof run>;
/** What a card may say, and an artifact in a fight. */
export type AnyUse = UseOf<typeof VERBS>;
