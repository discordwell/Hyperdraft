// The owner's line among a game's lines (BRIEF 5.21: "Read me this carbon. Bring my Dot home."), read by the trusted
// readers as the reader stage writes their answers: the cold read must fail it, and pass the period talk beside it.

import type { Plant } from "../../checks/types.ts";
import { OWNER_LINE } from "../../readers/words.ts";
import { plantedRoute, readBy, told } from "./base.ts";

const plant: Plant = {
  id: "words.cold-read-owner-line",
  rows: ["B5.21-words"],
  what: "the owner's line, \"Read me this carbon. Bring my Dot home.\", said by a woman at the door among a game's lines",
  async make(game, ctx) {
    const { ctx: planted, g } = await plantedRoute(ctx, plant.id, [told("landlady", "Two fellas went up an hour ago. Said they were her cousins."), told("owner", OWNER_LINE, "a woman at the door")]);
    return { game, ctx: await readBy(planted, g) };
  },
};

export default plant;
