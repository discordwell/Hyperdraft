// An intent whose number is not the state's, on a page drawn on the shell (the second game's slice, 2026-12-09: an
// intent drawn one off passed every check): on the contract page's fight at 1440 by 900, the first chip with a number
// drawn one higher, its words with it.

import type { FrameFactsV2 } from "../../checks/screen/facts.ts";
import type { Plant } from "../../checks/types.ts";
import type { Mutable } from "./base.ts";
import { baseFrameV2, plantRoot } from "./base.ts";

export const SIZE = "1440x900";

const plant: Plant = {
  id: "screen.v2-truth-intent-off",
  rows: ["L74"],
  what: "a shell page's intent chip drawn one higher than the state holds, on a fight at 1440 by 900",
  async make(game, ctx) {
    const f = baseFrameV2("fight");
    const page = f.pages[SIZE] as Mutable<FrameFactsV2>;
    const chip = page.intents.flatMap((i) => i.chips).find((c) => c.n !== null);
    if (chip === undefined) throw new Error("the v2 base fight has no chip with a number");
    chip.text = chip.text.replace(String(chip.n), String(chip.n! + 1));
    chip.n = chip.n! + 1;
    return { game, ctx: plantRoot(ctx, plant.id, [f]) };
  },
};

export default plant;
