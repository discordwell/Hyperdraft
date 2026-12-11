// A framed stage too small to read (HP's check, 2026-12-10, break 4: the window shrunk to 40% of the box, the figures a
// few pixels tall, every word, card and control still fitting): the base fight page with its stage's figures drawn at a
// tenth of the screen's height. `screen.figure-size` must fail it.

import type { Plant } from "../../checks/types.ts";
import type { FrameFactsV2 } from "../../checks/screen/facts.ts";
import type { BaseFrame, Mutable } from "./base.ts";
import { baseFrameV2, plantRoot } from "./base.ts";

/** The base fight page with its stage's hero and one enemy drawn at `share` of the screen's height. */
export function stagedFight(id: string, share: number): BaseFrame<FrameFactsV2> {
  const f = baseFrameV2("fight");
  for (const p of Object.values(f.pages) as Mutable<FrameFactsV2>[]) {
    p.frame = { ...p.frame, id };
    const h = (p.page.app === null ? p.page.window.h : p.page.app.h * p.page.app.k) * share;
    p.stage = { figures: [{ id: "hero", pose: "idle", h, alpha: 1 }, { id: "e1", pose: "idle", h: h * 0.9, alpha: 1 }] };
  }
  return { ...f, id, hash: `${f.hash}-${id}` };
}

const plant: Plant = {
  id: "screen.figures-shrunk",
  rows: ["L57-figure-size"],
  what: "a fight page whose stage draws its figures a tenth of the screen's height, every word, card and control in place",
  async make(game, ctx) {
    return { game, ctx: plantRoot(ctx, plant.id, [stagedFight("plant/figures-shrunk", 0.1)]) };
  },
};

export default plant;
