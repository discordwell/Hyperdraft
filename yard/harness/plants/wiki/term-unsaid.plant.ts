// A term nothing in the game says (the YARD kit's design 2.6): the fixture's registry with a keyword no card, trophy,
// foe, status, rule or other term writes. `wiki.term-unused` must fail it.

import type { Plant } from "../../checks/types.ts";
import type { TermsCtx } from "../../checks/wiki/terms-read.ts";
import { terms } from "../../scaffold/wiki/terms.ts";

const plant: Plant = {
  id: "wiki.term-unsaid",
  rows: ["LN473"],
  what: "a term no player text says",
  async make(game, ctx) {
    const unsaid = { id: "overflow", name: "Overflow", kind: "keyword" as const, short: "What a card gains past its top.", page: ["What a card gains past its top."], rules: [], makes: [], reads: [] };
    const planted: TermsCtx = { ...ctx, terms: { ...terms, terms: [...terms.terms, unsaid] }, title: "Stub", plant: plant.id };
    return { game, ctx: planted };
  },
};

export default plant;
