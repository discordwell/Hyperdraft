// The proofs of the wiki's answers (wiki/questions.ts), by a question's id. test/questions/*.ts hold them, and
// test/wiki-questions.test.ts plays them all and fails for a question with none.
//
// A proof shows what makes its answer true and what would be so otherwise: that the second Shell waits is the end of a turn
// and then the moult, never the moult alone. One that would pass were the answer wrong proves nothing. Every number is read
// from the pack (wiki/reads.ts).

/**
 * One answer's proof. `says` is the way the answer goes ("Yes." and "No." open it, or it is a fact), held against the
 * answer's own first word, so an answer turned round fails until its proof is looked at again. `shows` says in a line what
 * is played, and `run` plays it.
 */
export type Proof = { readonly says: "yes" | "no" | "fact"; readonly shows: string; readonly run: () => void | Promise<void> };
export type Proofs = Readonly<Record<string, Proof>>;
