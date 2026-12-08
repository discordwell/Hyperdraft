// L100's other form: a choice pending and its panel not drawn, so the turn looks over. On an exhaust choice at 1024 by
// 768, the prompt's words are gone from the screen and END TURN's disabled state has only its tooltip to say why.

import type { FrameFactsV1 as FrameFacts } from "../../checks/screen/facts.ts";
import type { Plant } from "../../checks/types.ts";
import type { Mutable } from "./base.ts";
import { baseFrame, plantRoot } from "./base.ts";

export const SIZE = "1024x768";

const plant: Plant = {
  id: "screen.choice-panel-hidden",
  rows: ["L100"],
  what: "an exhaust choice pending at 1024 by 768 with its panel not drawn",
  async make(game, ctx) {
    const f = baseFrame("exhaust");
    const page = f.pages[SIZE] as Mutable<FrameFacts>;
    page.text = page.text.filter((t) => t.kind !== "prompt");
    for (const c of page.controls) if (c.why !== null) c.why = c.why.filter((l) => !l.startsWith("prompt: "));
    return { game, ctx: plantRoot(ctx, plant.id, [f]) };
  },
};

export default plant;
