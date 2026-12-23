// The foes a card names, in words, for every sentence a card says. Every op's words read them here: they stood in four
// files, each a copy. It imports the types' file alone, so an op's family (ops/) may read it with no cycle.

import type { CourseOp, FoeKind, Who } from "../types.ts";
import { FOE_KINDS } from "../types.ts";

/** Whom an op names, as the subject or the object of a sentence ("every lit foe gains", "hit every lit foe for"). */
export const WHO_WORDS: Readonly<Record<Who, string>> = {
  front: "the front foe",
  farthest: "the last foe",
  every: "every foe",
  lit: "every lit foe",
  night: "every night thing",
  arrived: "every foe that joined this fight",
};

/** A hit as a card says it: the front foe is whom a hit lands on, so only another foe is named ("hit 5", "hit every foe for 5"). 2026-12-23, as asked: a card says what it does, first a verb and its number. */
export const hitWords = (who: Who, n: number | string): string => (who === "front" ? `hit ${n}` : `hit ${WHO_WORDS[who]} for ${n}`);
/** What a card puts on a foe, as it says it: "give 5 Cracks", "give every foe 5 Cracks". */
export const giveWords = (who: Who, what: string): string => (who === "front" ? `give ${what}` : `give ${WHO_WORDS[who]} ${what}`);
/** Levels as a card says them: "a level", "2 levels". */
export const levels = (n: number): string => (n === 1 ? "a level" : `${n} levels`);
/** How much bigger what the noise wakes comes, as a keepsake and the rules say it: "one size", "two sizes". A card has levels, a sleeper has a size. */
export const sizes = (n: number): string => (n === 1 ? "one size" : `${n === 2 ? "two" : n} sizes`);

/** The kind of foe an op names (types.ts `FoeKind`); null for one that names the front foe, the farthest, every one or none. */
export const kindNamed = (op: CourseOp): FoeKind | null => ("who" in op ? (FOE_KINDS.find((k) => k === op.who) ?? null) : null);
