// A harder fight a player never chooses (BRIEF 5.24, "I don't know what the hard fight is"): every plain case is made a
// harder one, so no board of the lead board offers a harder way beside a plain one. `content.board-ways` must fail it.
// (A map's ways are its stops' kinds, which this leaves as they are.)

import type { CaseDef, Game } from "../../../packages/core/src/index.ts";
import type { Plant } from "../../checks/types.ts";

export function harderNeverBeside(game: Game): Game {
  const cases: Record<string, CaseDef> = {};
  for (const [id, c] of Object.entries(game.content.cases)) cases[id] = c.tier === "normal" ? { ...c, tier: "elite" } : c;
  return { ...game, content: { ...game.content, cases: cases as Game["content"]["cases"] } };
}

const plant: Plant = {
  id: "content.harder-never-beside",
  rows: ["B5.24-harder-offered"],
  what: "every plain case is a harder one, so no board of leads offers a harder way beside a plain one",
  async make(game, ctx) {
    return { game: harderNeverBeside(game), ctx: { ...ctx, plant: plant.id } };
  },
};

export default plant;
