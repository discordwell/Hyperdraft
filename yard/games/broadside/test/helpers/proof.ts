// The form of a proof of an answer of the wiki (wiki/questions.ts): test/questions/*.ts are full of them, and
// test/wiki-questions.test.ts plays them all.

/** `says` is the way the answer goes, held against the answer's own first word; `shows`, in a line, what is played. */
export type Proof = { readonly says: "yes" | "no" | "fact"; readonly shows: string; readonly run: () => void };
export type Proofs = Readonly<Record<string, Proof>>;
