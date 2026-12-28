// Every verb the content may say between fights: signals, salvage and people.

import { runVerbs } from "../rules/run-verbs.ts";
import type { UseOf } from "../rules/verbs.ts";
import { RUN_WORDS } from "./words.ts";

export const VERBS = runVerbs(RUN_WORDS);
export type RunUse = UseOf<typeof VERBS>;
