// A card that says too much (ask delve T7-card-words-budget): the game's first card with a face takes its own effect
// and two more of the chassis's plain ones, eight times over, so its words run far past a card's room.
// `content.card-words` must fail it.

import type { CardDef, Game } from "../../../packages/core/src/index.ts";
import type { Plant } from "../../checks/types.ts";

export function cardWordsLong(game: Game): Game {
  const def = Object.values(game.content.cards).find((d) => d.type !== "junk") as Exclude<CardDef, { type: "junk" }> | undefined;
  if (def === undefined) return game;
  const more = [{ op: "block", amount: 5 }, { op: "draw", n: 1 }] as unknown as typeof def.base.effect;
  const effect = Array.from({ length: 8 }, () => [...def.base.effect, ...more]).flat() as unknown as typeof def.base.effect;
  const long = { ...def, base: { ...def.base, effect }, upgraded: { ...def.upgraded, effect } } as CardDef;
  return { ...game, content: { ...game.content, cards: { ...game.content.cards, [def.id]: long } } };
}

const plant: Plant = {
  id: "content.card-words-long",
  rows: ["B5.21-card-words"],
  what: "the first card's effect, with a block and a draw, eight times over, so its words run far past a card's room",
  async make(game, ctx) {
    return { game: cardWordsLong(game), ctx: { ...ctx, plant: plant.id } };
  },
};

export default plant;
