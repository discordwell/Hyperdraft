// A status's page that says by hand how to come by it, and says it wrong (the YARD kit's design 2.6; row LN4001; the
// verifier of 2026-12-19, round 2: "To give a foe Rise, lay Spit on Your Hands.", written by hand on a page whose reading
// was right, passed every check). The fixture's Strike also puts 2 of a status on every foe (as `wiki.maker-unlisted`'s),
// its term lists it and the terms' reading says so, and the term's page says "To gain <status>, play Scaffold Strike.".
// `wiki.term-makers` must fail it: the line names a maker on the wrong side, and no line says it gives a foe the status.

import { statusTableOf } from "../../../packages/core/src/index.ts";
import type { Plant } from "../../checks/types.ts";
import type { TermsCtx } from "../../checks/wiki/terms-read.ts";
import { reading, terms } from "../../scaffold/wiki/terms.ts";
import { withMaker } from "./maker-unlisted.plant.ts";

const plant: Plant = {
  id: "wiki.maker-line",
  rows: ["LN4001"],
  what: "a status's page says by hand that a card gives you the status, and the terms' reading (and the engine) say it gives foes the status",
  async make(game, ctx) {
    const made = withMaker(game);
    const name = statusTableOf(made.game).find((d) => d.id === made.status)!.name;
    const card = made.game.content.cards[made.card as keyof typeof made.game.content.cards]!.name;
    const term = { id: made.status, name, kind: "status" as const, short: "It is planted.", page: [`To gain ${name}, play ${card}.`], rules: [], makes: [{ kind: "card" as const, id: made.card }], reads: [] };
    const planted: TermsCtx = { ...ctx, terms: { ...terms, terms: [...terms.terms, term] }, reading, title: "Stub", plant: plant.id };
    return { game: made.game, ctx: planted };
  },
};

export default plant;
