// A second click on a card that plays it: the Guard, pressed twice in one place by the mouse, leaves the hand.
// `screen.a-click-keeps-the-card` must fail it. The walk's own plant (loops/hand-facts.ts PLANT_SECOND) lays the same
// fault on a real page.

import type { Plant } from "../../checks/types.ts";
import { faultOn, plantHandRoot } from "./hand-base.ts";

const plant: Plant = {
  id: "screen.click-spends-card",
  rows: ["LN4015"],
  what: "a card with no target that a second click on it plays",
  async make(game, ctx) {
    return {
      game,
      ctx: plantHandRoot(ctx, plant.id, (x) => faultOn(x, "mouse", "Guard", { kind: "click-spends", what: "a second press in the same place on the card moved the game: the card left the hand" })),
    };
  },
};

export default plant;
