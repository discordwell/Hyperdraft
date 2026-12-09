// An intent whose number is not the state's (the second game's slice, 2026-12-09: a foe's hit drawn one off passed
// every check, since the glyph check reads only that a chip shows its own number): on the first game's exhaust choice
// at 1280 by 720, the first hit chip drawn one higher than the state holds.

import type { Plant } from "../../checks/types.ts";
import { plantRoot } from "./base.ts";
import { truthBase } from "./truth-base.ts";

const plant: Plant = {
  id: "screen.truth-intent-off",
  rows: ["L74"],
  what: "an intent's hit drawn one higher than the state holds, on a choice at 1280 by 720",
  async make(game, ctx) {
    const { frame, page } = truthBase();
    const chip = page.intents.flatMap((i) => i.chips).find((c) => c.hit !== null);
    if (chip === undefined) throw new Error("the base choice draws no hit chip");
    chip.hit = chip.hit! + 1;
    chip.text = String(chip.hit);
    return { game, ctx: plantRoot(ctx, plant.id, [frame]) };
  },
};

export default plant;
