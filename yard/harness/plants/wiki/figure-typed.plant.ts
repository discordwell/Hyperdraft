// A figure typed into a term that nothing it rests on says (the YARD kit's design 2.6; row LN4001): the fixture's Block
// with a line "A hit takes 3 Block at most", where no card that gains Block says 3. `wiki.term-figures` must fail it.

import type { Plant } from "../../checks/types.ts";
import type { TermsCtx } from "../../checks/wiki/terms-read.ts";
import { terms } from "../../scaffold/wiki/terms.ts";

/** The line planted on Block's page. */
export const TYPED = "A hit takes 3 Block at most.";

const plant: Plant = {
  id: "wiki.figure-typed",
  rows: ["LN4001"],
  what: "a term's page gives a figure none of its rules, makers or readers says",
  async make(game, ctx) {
    const typed = terms.terms.map((t) => (t.id === "block" ? { ...t, page: [...t.page, TYPED] } : t));
    const planted: TermsCtx = { ...ctx, terms: { ...terms, terms: typed }, title: "Stub", plant: plant.id };
    return { game, ctx: planted };
  },
};

export default plant;
