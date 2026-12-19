// A maker the terms' reading says gives a status to the wrong side (the YARD kit's design 2.6; row LN4001; the verifier
// of 2026-12-19 found a draft's Rise page sending a player to Spit on Your Hands to give a foe Rise): the fixture's Strike
// also puts 2 of a status on every foe (as `wiki.maker-unlisted`'s), its term lists it, and the terms' reading says it
// gives the status to you. `wiki.term-makers` must fail it on the engine's fights.

import { statusTableOf } from "../../../packages/core/src/index.ts";
import type { Plant } from "../../checks/types.ts";
import type { TermsCtx } from "../../checks/wiki/terms-read.ts";
import type { RoleReading } from "../../../packages/wiki/src/roles.ts";
import { makerLines, rolesOf } from "../../../packages/wiki/src/roles.ts";
import { reading, terms } from "../../scaffold/wiki/terms.ts";
import { withMaker } from "./maker-unlisted.plant.ts";

const plant: Plant = {
  id: "wiki.maker-side",
  rows: ["LN4001"],
  what: "a status's maker gives it to foes in the engine's fights, and the terms' reading says it gives it to you",
  async make(game, ctx) {
    const made = withMaker(game);
    const name = statusTableOf(made.game).find((d) => d.id === made.status)!.name;
    const said: RoleReading = { ...reading, card: (def) => (def.id === made.card ? [{ term: made.status, role: "makes", on: "you", way: "puts" }] : []) };
    // Its page says how to come by it as the reading has it (`makerLines`), so only the side is planted.
    const page = makerLines(name, rolesOf(made.game, said).made(made.status), (r) => `play ${made.game.content.cards[r.id as keyof typeof made.game.content.cards]?.name ?? r.id}`);
    const term = { id: made.status, name, kind: "status" as const, short: "It is planted.", page, rules: [], makes: [{ kind: "card" as const, id: made.card }], reads: [] };
    const planted: TermsCtx = { ...ctx, terms: { ...terms, terms: [...terms.terms, term] }, reading: said, title: "Stub", plant: plant.id };
    return { game: made.game, ctx: planted };
  },
};

export default plant;
