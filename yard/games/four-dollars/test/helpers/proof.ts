// What a proof of one of the wiki's answers (wiki/questions.ts) is. The proofs are in test/wiki-questions.test.ts, which plays
// them all, and in test/questions/*.ts, each by its question's id; a few are the client's (packages/client/test/shared).

import type { RunExample } from "../../../../packages/core/src/index.ts";

/** `saved`: the symbols the case holds for the next steps once the script has run (rule 28), which no check of an example reads. */
export type Play = Pick<RunExample, "setup" | "script"> & { readonly saved?: readonly string[] };
/**
 * `says`: the way the answer goes, held against its own first word, so an answer turned round fails until its proof is looked
 * at again. `shows` says in a line what is played. `plays` go through core's `runRunExample`; `pack` is for what no example can
 * state, or for what an answer says of every case, enemy or relic.
 */
export type Proof = { readonly says: "yes" | "no" | "fact"; readonly shows: string; readonly plays: readonly Play[]; readonly pack?: () => void };
export type Proofs = Readonly<Record<string, Proof>>;
