// An intent written out in words (L74, the owner 2026-12-04: "I don't want to read a bunch of language if I don't
// have to."), on a page drawn on the shell (facts version 2): on a fight at 1440 by 900, a figure's chip drawn as a
// sentence with no glyph and without the engine's number.

import type { FrameFactsV2 } from "../../checks/screen/facts.ts";
import type { Plant } from "../../checks/types.ts";
import type { Mutable } from "./base.ts";
import { baseFrameV2, plantRoot } from "./base.ts";

export const SIZE = "1440x900";

const plant: Plant = {
  id: "screen.v2-intent-as-words",
  rows: ["L74"],
  what: "a shell page's intent chip written as a sentence with no glyph, on a fight at 1440 by 900",
  async make(game, ctx) {
    const f = baseFrameV2("fight");
    const page = f.pages[SIZE] as Mutable<FrameFactsV2>;
    const chip = page.intents.flatMap((i) => i.chips).find((c) => c.n !== null);
    if (chip === undefined) throw new Error("the v2 base fight has no chip with a number");
    chip.glyph = null;
    chip.text = "Attacks you twice";
    return { game, ctx: plantRoot(ctx, plant.id, [f]) };
  },
};

export default plant;
