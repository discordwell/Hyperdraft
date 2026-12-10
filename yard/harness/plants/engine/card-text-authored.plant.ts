// Rules text written by hand beside an effect (row L52): the first card of the pool gains words its effect does not
// make. `engine.text-from-data` must fail it, on any game.

import type { CardDef, Game } from "../../../packages/core/src/index.ts";
import type { Plant } from "../../checks/types.ts";

export const WRITTEN = "Deal 99 damage to every foe.";

const plant: Plant = {
  id: "engine.card-text-authored",
  rows: ["L52"],
  what: "a card carries rules text written by hand beside its effect",
  async make(game, ctx) {
    const [id, def] = Object.entries(game.content.cards)[0]!;
    const cards = { ...game.content.cards, [id]: { ...def, text: WRITTEN } as unknown as CardDef };
    return { game: { ...game, content: { ...game.content, cards: cards as Game["content"]["cards"] } }, ctx: { ...ctx, plant: plant.id } };
  },
};

export default plant;
