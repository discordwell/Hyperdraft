// Every word at 5 px (the HD check, 2026-12-09: drawn at 1024 by 768, no word could be read, and every trusted model
// reader called the page readable): the base shell page's pending choice, its every text run drawn at 5 px.

import type { FrameFactsV2 } from "../../checks/screen/facts.ts";
import type { Plant } from "../../checks/types.ts";
import type { Mutable } from "./base.ts";
import { baseFrameV2, plantRoot } from "./base.ts";

export const SIZE = "1024x768";

const plant: Plant = {
  id: "screen.text-tiny",
  rows: ["L100"],
  what: "every word of a shell page's pending choice drawn at 5 px, at 1024 by 768",
  async make(game, ctx) {
    const f = baseFrameV2("choice");
    const page = f.pages[SIZE] as Mutable<FrameFactsV2>;
    page.text = page.text.map((t) => ({ ...t, font: 5 }));
    page.controls = page.controls.map((c) => ({ ...c, font: c.font === null ? null : 5 }));
    return { game, ctx: plantRoot(ctx, plant.id, [f]) };
  },
};

export default plant;
