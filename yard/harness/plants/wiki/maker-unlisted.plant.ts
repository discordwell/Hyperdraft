// A status a card makes that its term does not list (the YARD kit's design 2.6; row LN4001): the fixture's Strike also
// puts 2 Exposed on every foe, and the registry's Exposed (the status table's own row) lists no maker.
// `wiki.term-makers` must fail it on the engine's fights.

import type { Game, Op } from "../../../packages/core/src/index.ts";
import { statusTableOf } from "../../../packages/core/src/index.ts";
import type { Plant } from "../../checks/types.ts";
import type { TermsCtx } from "../../checks/wiki/terms-read.ts";
import { terms } from "../../scaffold/wiki/terms.ts";

/** The game with its first starter card (the fixture's Strike) also putting 2 of a status (Exposed where the table has it) on every foe, at every tier. */
export function withMaker(game: Game): { readonly game: Game; readonly card: string; readonly status: string } {
  const table = statusTableOf(game);
  const status = (table.find((d) => d.id === "exposed") ?? table[0]!).id;
  const def = game.content.cards[game.content.starterDeck[0]!];
  if (def === undefined || def.type === "junk") throw new Error("the game's first starter card is no card to plant on");
  const poke = { op: "applyStatus", status, stacks: 2, target: { sel: "allEnemies" } } as unknown as Op;
  const card = { ...def, base: { ...def.base, effect: [...def.base.effect, poke] }, upgraded: { ...def.upgraded, effect: [...def.upgraded.effect, poke] } };
  return { game: { ...game, content: { ...game.content, cards: { ...game.content.cards, [def.id]: card } } } as Game, card: def.id, status };
}

const plant: Plant = {
  id: "wiki.maker-unlisted",
  rows: ["LN4001"],
  what: "a card makes a status in the engine's fights and the status's term does not list it",
  async make(game, ctx) {
    const planted: TermsCtx = { ...ctx, terms, title: "Stub", plant: plant.id };
    return { game: withMaker(game).game, ctx: planted };
  },
};

export default plant;
