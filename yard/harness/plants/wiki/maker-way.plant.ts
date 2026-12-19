// A maker the terms' reading says puts a status on from nothing, which only adds to what a foe holds (the YARD kit's
// design 2.6; row LN4001; the verifier of 2026-12-19, round 2: a reading saying Feather and Plug, which only doubles a
// foe's Cracks, puts Cracks on wrote "To give a foe Cracks, lay Feather and Plug", and nothing failed). The fixture's
// Strike also adds 2 of a status to the foe it hits, only where that foe holds some; its term lists it, and the terms'
// reading says it puts the status on foes from nothing. `wiki.term-makers` must fail it on the engine's fights.

import type { Game, Op } from "../../../packages/core/src/index.ts";
import { statusTableOf } from "../../../packages/core/src/index.ts";
import type { Plant } from "../../checks/types.ts";
import type { TermsCtx } from "../../checks/wiki/terms-read.ts";
import type { RoleReading } from "../../../packages/wiki/src/roles.ts";
import { makerLines, rolesOf } from "../../../packages/wiki/src/roles.ts";
import { reading, terms } from "../../scaffold/wiki/terms.ts";

/** The game with its first starter card (the fixture's Strike) also adding 2 of a status (Exposed where the table has it) to the foe it hits, only where that foe holds some. */
export function withAdder(game: Game): { readonly game: Game; readonly card: string; readonly status: string } {
  const table = statusTableOf(game);
  const status = (table.find((d) => d.id === "exposed") ?? table[0]!).id;
  const def = game.content.cards[game.content.starterDeck[0]!];
  if (def === undefined || def.type === "junk") throw new Error("the game's first starter card is no card to plant on");
  const chosen = { sel: "chosen" };
  const more = { op: "if", cond: { cond: "compare", of: { count: "statusStacks", status, target: chosen }, atLeast: 1 }, then: [{ op: "applyStatus", status, stacks: 2, target: chosen }], else: [] } as unknown as Op;
  const card = { ...def, base: { ...def.base, effect: [...def.base.effect, more] }, upgraded: { ...def.upgraded, effect: [...def.upgraded.effect, more] } };
  return { game: { ...game, content: { ...game.content, cards: { ...game.content.cards, [def.id]: card } } } as Game, card: def.id, status };
}

const plant: Plant = {
  id: "wiki.maker-way",
  rows: ["LN4001"],
  what: "a status's maker only adds to what a foe holds in the engine's fights, and the terms' reading says it puts the status on from nothing",
  async make(game, ctx) {
    const made = withAdder(game);
    const name = statusTableOf(made.game).find((d) => d.id === made.status)!.name;
    const said: RoleReading = { ...reading, card: (def) => (def.id === made.card ? [{ term: made.status, role: "makes", on: "foes", way: "puts" }] : []) };
    // Its page says how to come by it as the reading has it (`makerLines`), so only the way is planted.
    const page = makerLines(name, rolesOf(made.game, said).made(made.status), (r) => `play ${made.game.content.cards[r.id as keyof typeof made.game.content.cards]?.name ?? r.id}`);
    const term = { id: made.status, name, kind: "status" as const, short: "It is planted.", page, rules: [], makes: [{ kind: "card" as const, id: made.card }], reads: [] };
    const planted: TermsCtx = { ...ctx, terms: { ...terms, terms: [...terms.terms, term] }, reading: said, title: "Stub", plant: plant.id };
    return { game: made.game, ctx: planted };
  },
};

export default plant;
