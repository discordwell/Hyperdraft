// The act that marks a step to go first, as a key (mechanics case/first.ts): with no step it takes the mark off.
// The owner, of every game: the page never chooses for the player. Where his symbols go is his to say.

import { FIRST } from "@yard/mechanics";

const ACT = `mech:case:${FIRST}`;

export const firstKey = (step: string | null): string => `${ACT}${step ?? ""}`;

/** The step such a key marks, "" where it takes the mark off; null for any other key. */
export const firstIn = (key: string): string | null => (key.startsWith(ACT) ? key.slice(ACT.length) : null);
