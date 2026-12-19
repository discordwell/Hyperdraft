// A word that reads like a rule and is no term (the YARD kit's design 2.6; row LN473): the fixture's registry without
// its Drunk, a count its drink rules name ("your Drunk is at the cap"). `wiki.rule-word` must fail it.

import type { Plant } from "../../checks/types.ts";
import type { TermsCtx } from "../../checks/wiki/terms-read.ts";
import { terms } from "../../scaffold/wiki/terms.ts";

const plant: Plant = {
  id: "wiki.rule-word-unkeyed",
  rows: ["LN473"],
  what: "a count the rules name that no term covers",
  async make(game, ctx) {
    const planted: TermsCtx = { ...ctx, terms: { ...terms, terms: terms.terms.filter((t) => t.id !== "drunk") }, title: "Stub", plant: plant.id };
    return { game, ctx: planted };
  },
};

export default plant;
