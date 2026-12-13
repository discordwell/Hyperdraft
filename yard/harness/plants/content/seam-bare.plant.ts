// Acts that end with nothing shown (BRIEF 5.14, "cutscenes in between acts"): the game's acts with every closing and
// opening taken away, and a second act made from the first where the game has one, so a seam exists. `content.act-seams`
// must fail it.

import type { Game } from "../../../packages/core/src/index.ts";
import type { Plant } from "../../checks/types.ts";

export function seamBare(game: Game): Game {
  const bare = game.content.acts.map((a) => ({ ...a, closing: [], opening: [] }));
  const acts = bare.length > 1 ? bare : [bare[0]!, { ...bare[0]!, act: bare[0]!.act + 1 }];
  const map = game.content.map === undefined ? undefined : { ...game.content.map, scenes: (game.content.map.scenes ?? []).filter((x) => x.row !== 0) };
  return { ...game, content: { ...game.content, acts: acts as unknown as Game["content"]["acts"], ...(map === undefined ? {} : { map }) } };
}

const plant: Plant = {
  id: "content.seam-bare",
  rows: ["B5.14-seam-shown"],
  what: "every act's closing and opening taken away (a second act made where the game has one), so an act ends with no scene",
  async make(game, ctx) {
    return { game: seamBare(game), ctx: { ...ctx, plant: plant.id } };
  },
};

export default plant;
