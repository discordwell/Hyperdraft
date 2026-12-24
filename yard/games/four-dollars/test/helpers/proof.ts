// What a proof of one of the wiki's answers (wiki/questions.ts) is. The proofs are in test/wiki-questions.test.ts, which plays
// them all, and in test/questions/*.ts, each by its question's id; a few are the client's (packages/client/test/shared).

import type { Difficulty, Effect, RunExample } from "../../../../packages/core/src/index.ts";
import { noir } from "../../../../packages/content-noir/src/index.ts";
import type { InCase } from "../../../../packages/wiki/src/examples/dsl.ts";
import { inCase as caseOf } from "../../../../packages/wiki/src/examples/dsl.ts";
import { SOUR_DAYS, SOUR_DAYS_HARD } from "../../wiki/numbers.ts";

/**
 * `saved`: the symbols the case holds for the next steps once the script has run (rule 28), which no check of an example reads.
 * Every play is played on Regular and on Hard. `hard`: what is done and seen on Hard, where the numbers are others;
 * `regularOnly`: the proof shows Hard's own by another play, whose setup names it.
 */
export type Play = Pick<RunExample, "setup" | "script"> & { readonly saved?: readonly string[]; readonly hard?: RunExample["script"]; readonly regularOnly?: true };
/**
 * `says`: the way the answer goes, held against its own first word, so an answer turned round fails until its proof is looked
 * at again. `shows` says in a line what is played. `plays` go through core's `runRunExample`; `pack` is for what no example can
 * state, or for what an answer says of every case, enemy or relic, and is run on both settings too (`level`).
 */
export type Proof = { readonly says: "yes" | "no" | "fact"; readonly shows: string; readonly plays: readonly Play[]; readonly pack?: () => void };
export type Proofs = Readonly<Record<string, Proof>>;

/** The setting the proofs are played on just now. */
export const level: { now: Difficulty } = { now: "regular" };
/** Does this on one setting, whatever the rest of the proof is played on. */
export function playedOn<T>(difficulty: Difficulty, does: () => T): T {
  const was = level.now;
  level.now = difficulty;
  try {
    return does();
  } finally {
    level.now = was;
  }
}
/** The days a soured lead is open. */
export const SOURED_FOR: Readonly<Record<Difficulty, number>> = { regular: SOUR_DAYS, hard: SOUR_DAYS_HARD };
/** A setup inside a case (dsl.ts `inCase`), on the setting being played where it names none. */
export const inCase = (c: string, o: InCase): RunExample["setup"] => caseOf(c, { difficulty: level.now, ...o });
/** A play's script on each setting, where a number in it differs. */
export const bothWays = (script: (on: Difficulty) => RunExample["script"]): Pick<Play, "script" | "hard"> => ({ script: script("regular"), hard: script("hard") });
/** What each hit of a move takes, on Regular and on Hard (core `hardEffect`). */
export function hitOf(enemy: string, action: string): Readonly<Record<Difficulty, number>> {
  const move = Object.values(noir.content.enemies).find((e) => String(e.id) === enemy)?.pattern.actions.find((a) => String(a.id) === action);
  const hits = (effect: Effect | undefined): number => {
    const hit = effect?.find((o) => o.op === "attack");
    if (hit?.op !== "attack" || typeof hit.amount !== "number") throw new Error(`${enemy}'s ${action} is no plain hit`);
    return hit.amount;
  };
  return { regular: hits(move?.effect), hard: hits(move?.hardEffect ?? move?.effect) };
}
