// An intent written out in words (L74, the owner 2026-12-04: "I don't want to read a bunch of language if I don't
// have to."): on a turn's start at 1440 by 900, the first enemy's hit chip drawn as a sentence with no glyph.

import type { FrameFactsV1 as FrameFacts } from "../../checks/screen/facts.ts";
import type { Plant } from "../../checks/types.ts";
import type { Mutable } from "./base.ts";
import { baseFrame, plantRoot } from "./base.ts";

export const SIZE = "1440x900";

const plant: Plant = {
  id: "screen.intent-as-words",
  rows: ["L74"],
  what: "an enemy's attack written as a sentence with no glyph, on a turn's start at 1440 by 900",
  async make(game, ctx) {
    const f = baseFrame("turnStart");
    const page = f.pages[SIZE] as Mutable<FrameFacts>;
    const chip = page.intents.flatMap((i) => i.chips).find((c) => c.hit !== null);
    if (chip === undefined) throw new Error("the base turn has no hit chip");
    chip.sym = null;
    chip.text = `Attacks you for ${chip.hit}`;
    return { game, ctx: plantRoot(ctx, plant.id, [f]) };
  },
};

export default plant;
