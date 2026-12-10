// A control whose meaning is lost (L61: the controls a player touches most keep their plain meaning; LN24: "the play
// button ends the turn and says so"): the dressed fight with its end-turn control drawn as a play triangle alone, no
// words on it. `screen.dress` must fail it.

import type { Plant } from "../../checks/types.ts";
import { plantRoot } from "./base.ts";
import { dressedFight } from "./dress-base.ts";

const plant: Plant = {
  id: "screen.unsaid-end-turn",
  rows: ["L61-dress"],
  what: "the fight's end-turn control drawn as a picture alone, with no words of its own",
  async make(game, ctx) {
    const f = dressedFight("plant/unsaid-end-turn", (page) => {
      const end = page.controls.find((c) => c.moveOn !== null);
      if (end === undefined) throw new Error("the dressed fight has no control that moves it on");
      end.text = "";
      end.said = "";
    });
    return { game, ctx: plantRoot(ctx, plant.id, [f]) };
  },
};

export default plant;
