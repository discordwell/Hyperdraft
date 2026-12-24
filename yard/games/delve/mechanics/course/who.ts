// The foes a card names, in words, for every sentence a card says. Every op's words read them here: they stood in four
// files, each a copy. It imports the types' file alone, so an op's family (ops/) may read it with no cycle.

import type { CourseOp, FoeKind, Who } from "../types.ts";
import { FOE_KINDS } from "../types.ts";

/** Whom an op names, as the subject or the object of a sentence ("every lit foe gains", "hit every lit foe for"). */
export const WHO_WORDS: Readonly<Record<Who, string>> = {
  front: "the front foe",
  farthest: "the farthest foe",
  every: "every foe",
  lit: "every lit foe",
  night: "every night thing",
  arrived: "every foe that came in this fight",
};

/** The kind of foe an op names (types.ts `FoeKind`); null for one that names the front foe, the farthest, every one or none. */
export const kindNamed = (op: CourseOp): FoeKind | null => ("who" in op ? (FOE_KINDS.find((k) => k === op.who) ?? null) : null);
