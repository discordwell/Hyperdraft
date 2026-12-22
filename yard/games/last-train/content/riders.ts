// The riders a Pick-up may bring, and what the run owes or is owed, each by its key with its rules (mechanics/language.ts
// `Rule`): read as a fitting's are, for as long as the rider stays or the debt runs (mechanics/types.ts `TrainRun`).

import type { Rule } from "../mechanics/types.ts";

/** What someone aboard does for the train, or a bargain costs it. `says`: its words, where its rules' own do not read well. */
export type Carried = { readonly name: string; readonly rules: readonly Rule[]; readonly says?: string };

export const RIDERS: Readonly<Record<string, Carried>> = {};

export const OWED: Readonly<Record<string, Carried>> = {};
