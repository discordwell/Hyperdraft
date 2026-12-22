// The signals are the story's (story/signals.ts): what each says, its choices, and what they cost and give, in the verbs of
// the run. Here they are held against those verbs, so that a price nobody can pay out does not compile.

import type { Signal } from "../rules/types.ts";
import { SIGNALS as TALES } from "../story/signals.ts";
import type { RunUse } from "./verbs.ts";

export const SIGNALS = TALES satisfies Record<string, Signal<RunUse>>;
