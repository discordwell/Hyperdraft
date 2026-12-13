// A day of the lead board with one way on and nothing else (WORDS.md rule 8; ask delve T7-forced-day): the content no
// longer goes straight on (`oneWay` absent), gives no days off, and holds one lead on the board at a time, so most days
// offer that lead alone. `content.board-ways` must fail it.

import type { Game } from "../../../packages/core/src/index.ts";
import type { Plant } from "../../checks/types.ts";

export function oneWayDay(game: Game): Game {
  const { oneWay: _gone, ...content } = game.content;
  return { ...game, content: { ...content, economy: { ...content.economy, offDutyPerAct: 0, leadsOnDay2: 1, leadCap: 1 } } };
}

const plant: Plant = {
  id: "content.one-way-day",
  rows: ["B5.21-one-way-board"],
  what: "a board that holds one lead at a time, gives no day off and does not go straight on, so a day offers one way and nothing else",
  async make(game, ctx) {
    return { game: oneWayDay(game), ctx: { ...ctx, plant: plant.id } };
  },
};

export default plant;
