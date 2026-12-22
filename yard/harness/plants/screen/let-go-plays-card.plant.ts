// A card let go over the hand that is played: the Guard, lifted by a finger past the hand and brought back, leaves it.
// `screen.a-click-keeps-the-card` must fail it.

import type { Plant } from "../../checks/types.ts";
import { faultOn, plantHandRoot } from "./hand-base.ts";

const plant: Plant = {
  id: "screen.let-go-plays-card",
  rows: ["LN4015"],
  what: "a card lifted and let go over the hand that is played, not put back",
  async make(game, ctx) {
    return {
      game,
      ctx: plantHandRoot(ctx, plant.id, (x) => faultOn(x, "finger", "Guard", { kind: "let-go-spends", what: "lifted past the hand and let go over the hand (375, 300), the game moved" })),
    };
  },
};

export default plant;
