// A figure typed into a term that nothing it rests on says (the YARD kit's design 2.6; row LN4001): the fixture's Drunk
// with a line "It drops by 2 as your turn starts", where its rule (drink.drop) says it drops by 1. `wiki.term-figures`
// must fail it.

import type { Plant } from "../../checks/types.ts";
import type { TermsCtx } from "../../checks/wiki/terms-read.ts";
import { terms } from "../../scaffold/wiki/terms.ts";

/** The line planted on Drunk's page. */
export const TYPED = "It drops by 2 as your turn starts.";

const plant: Plant = {
  id: "wiki.figure-typed",
  rows: ["LN4001"],
  what: "a term's page gives a figure none of its rules and notes, nor any thing its sentence names, says",
  async make(game, ctx) {
    const typed = terms.terms.map((t) => (t.id === "drunk" ? { ...t, page: [...t.page, TYPED] } : t));
    const planted: TermsCtx = { ...ctx, terms: { ...terms, terms: typed }, title: "Stub", plant: plant.id };
    return { game, ctx: planted };
  },
};

export default plant;
