// Dark words on a dark panel (the HE builder's first intro panel, 2026-12-09: its words in the page's dark ink on the
// dark panel, which no check read): the base shell page's pending choice, its every text run at 1.2:1 against its
// ground, at 1440 by 900.

import type { FrameFactsV2 } from "../../checks/screen/facts.ts";
import type { Plant } from "../../checks/types.ts";
import type { Mutable } from "./base.ts";
import { baseFrameV2, plantRoot } from "./base.ts";

export const SIZE = "1440x900";

const plant: Plant = {
  id: "screen.text-faint",
  rows: ["L100"],
  what: "every word of a shell page's pending choice drawn at 1.2:1 against its ground, at 1440 by 900",
  async make(game, ctx) {
    const f = baseFrameV2("choice");
    const page = f.pages[SIZE] as Mutable<FrameFactsV2>;
    page.text = page.text.map((t) => ({ ...t, contrast: t.contrast === null ? null : 1.2 }));
    return { game, ctx: plantRoot(ctx, plant.id, [f]) };
  },
};

export default plant;
