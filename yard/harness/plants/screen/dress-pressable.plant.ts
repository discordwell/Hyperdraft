// A fake control in the dress (ask T6-video-bar; LN24: "No subscribe button: nothing in the dress looks pressable or
// fires"): the dressed fight with a "Subscribe" dress item drawn as a button, a control in a control's own fill and
// frame. `screen.dress` must fail it.

import type { Plant } from "../../checks/types.ts";
import { plantRoot } from "./base.ts";
import { dressedFight } from "./dress-base.ts";

const plant: Plant = {
  id: "screen.dress-pressable",
  rows: ["L61-dress"],
  what: "a dress item of the run bar drawn as a button: a control, in a control's fill and frame, the pointer a hand over it",
  async make(game, ctx) {
    const f = dressedFight("plant/dress-pressable", (page) => {
      page.dress.push({ part: "item", box: { x: 1300, y: 4, w: 100, h: 28 }, shown: true, words: "Subscribe", kinds: ["screen"], pressable: ["it is a control, or holds one", "the pointer turns to a hand over it", "it is drawn in a control's fill and frame"] });
    });
    return { game, ctx: plantRoot(ctx, plant.id, [f]) };
  },
};

export default plant;
