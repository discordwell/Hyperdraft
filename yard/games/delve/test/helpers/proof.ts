// One proof of an answer the wiki gives (wiki/questions.ts), as test/questions/*.ts write them by the question's id and
// test/wiki-questions.test.ts plays them.
//
// A proof plays what makes its answer true and the contrast with it: that no Step Up reaches over an empty block is a Step Up
// that lifts the card on the very next one, never the gap alone. One that would pass were the answer wrong proves nothing.

/** `says` is the way the answer goes, held against its first word, so an answer turned round fails until its proof is looked at again; `shows` says in a line what is played. */
export type Proof = { readonly says: "yes" | "no" | "fact"; readonly shows: string; readonly play: () => void | Promise<void> };
export type Proofs = Readonly<Record<string, Proof>>;
