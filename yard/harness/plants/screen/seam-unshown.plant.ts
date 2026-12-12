// An act that ends with nothing for the screen to show (BRIEF 5.14, "cutscenes in between acts"; ask delve
// T7-map-gate-zero): the game's acts with no closing and no opening, a second act made where it has one or none, and a
// recorded fight page. `screen.scene-shown` must fail it, naming the content's check.

import type { ActDef, Game } from "../../../packages/core/src/index.ts";
import type { Plant } from "../../checks/types.ts";
import { baseFrameV2, plantRoot } from "./base.ts";

const plant: Plant = {
  id: "screen.seam-unshown",
  rows: ["B5.14-scene-shown"],
  what: "a game of two acts whose first ends with no closing and the next begins with no opening, its pages showing no scene",
  async make(game, ctx) {
    const content = (game as Partial<Game>).content;
    const first = (content?.acts?.[0] ?? { act: 1 }) as ActDef;
    const acts = [{ ...first, closing: [], opening: [] }, { ...first, act: first.act + 1, closing: [], opening: [] }];
    const planted = { ...game, content: { ...(content ?? {}), acts } } as unknown as Game;
    return { game: planted, ctx: plantRoot(ctx, plant.id, [baseFrameV2("fight")]) };
  },
};

export default plant;
