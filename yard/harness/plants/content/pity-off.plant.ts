// The rare pity switched off (the owner, BRIEF 5.14: "the chance of a rare rises until one is seen"): the economy's
// rarePity at { start: 0, perCommon: 0 }, as the scaffold wrote it for every new game. `content.rare-pity` must list it.
// `withPity(game, -500, 100)` is the first game's: the census lists nothing for it.

import type { Game } from "../../../packages/core/src/index.ts";
import type { Plant } from "../../checks/types.ts";

export const withPity = (game: Game, start: number, perCommon: number): Game => ({ ...game, content: { ...game.content, economy: { ...game.content.economy, rarePity: { start, perCommon } } } });

const plant: Plant = {
  id: "content.pity-off",
  rows: ["B5.14-rarity-boss"],
  what: "an economy whose chance of a rare never rises: rarePity { start: 0, perCommon: 0 }",
  async make(game, ctx) {
    return { game: withPity(game, 0, 0), ctx: { ...ctx, plant: plant.id } };
  },
};

export default plant;
