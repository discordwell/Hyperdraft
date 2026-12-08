// A wall of words on the fight (DESIGN 7.4's planted frames: "a wall of text"; the owner, 2026-12-04, BRIEF 5.4:
// "there are way too many words"), on a page drawn on the shell (facts version 2): on a fight at 1440 by 900, a
// paragraph of 40 words drawn at rest.

import type { FrameFactsV2 } from "../../checks/screen/facts.ts";
import type { Plant } from "../../checks/types.ts";
import type { Mutable } from "./base.ts";
import { baseFrameV2, plantRoot } from "./base.ts";
import { WALL } from "./words-wall.plant.ts";

export const SIZE = "1440x900";

/** Draws a paragraph at rest on a shell page, as the walker records a run of screen words. */
export function layWallV2(page: Mutable<FrameFactsV2>, region: string, words = WALL): void {
  const block = Math.max(-1, ...page.text.map((t) => t.block ?? -1)) + 1;
  page.text.push({
    text: words,
    tokens: words.split(/\s+/).filter((w) => /\p{L}/u.test(w)),
    kind: "screen",
    block,
    clock: false,
    regions: [region, "app"],
    box: { x: page.page.window.w * 0.3, y: page.page.window.h * 0.3, w: page.page.window.w * 0.4, h: 80 },
    clip: "none",
    over: null,
    font: 16,
    colour: "rgb(238, 238, 238)",
    contrast: 12,
  });
}

const plant: Plant = {
  id: "screen.v2-words-wall",
  rows: ["L108", "L74"],
  what: "a paragraph of 40 words at rest on a shell page's fight at 1440 by 900",
  async make(game, ctx) {
    const f = baseFrameV2("fight");
    layWallV2(f.pages[SIZE] as Mutable<FrameFactsV2>, "planted-wall");
    return { game, ctx: plantRoot(ctx, plant.id, [f]) };
  },
};

export default plant;
