// What proves an answer of the wiki (wiki/questions.ts): floors of the pack's own cards (helpers/water.ts) and runs between
// the fights (helpers/run.ts), played through the real `step`, every number read from the pack. test/questions/*.ts hold the
// proofs by a question's id, and test/wiki-questions.test.ts plays them all and fails for a question with none.
//
// A proof shows what makes its answer true and what would be so otherwise: that a look is no draw is a Nine Brains that hits
// for a drawn card and does nothing for a looked-at one. One that would pass were the answer wrong proves nothing.

import { expect } from "vitest";
import type { Row, Water } from "./water.ts";

/** One answer's proof. `says`: how the answer opens, held against its first word, so an answer turned round fails until its proof is looked at again. `shows`: what is played, in a line, where the play itself does not say it. `run` is for what no row can show. */
export type Proof = { readonly says: "yes" | "no" | "fact"; readonly shows?: string; readonly plays?: readonly Row[]; readonly run?: () => void | Promise<void> };
export type Proofs = Readonly<Record<string, Proof>>;

/** What the rules do not let her do. */
export const refused = (does: (w: Water) => unknown) => (w: Water) => expect(() => does(w)).toThrow("was refused");
