// A wall of words on the fight screen (DESIGN 7.4's planted frames: "a wall of text"; the owner, 2026-12-04, BRIEF
// 5.4: "there are way too many words"): on a turn's start at 1440 by 900, a paragraph of 40 words drawn at rest.

import type { FrameFactsV1 as FrameFacts } from "../../checks/screen/facts.ts";
import type { Plant } from "../../checks/types.ts";
import type { Mutable } from "./base.ts";
import { baseFrame, plantRoot } from "./base.ts";

export const SIZE = "1440x900";

export const WALL =
  "This planted paragraph stands on the fight screen to say in plain words what the pictures and the chips already show, which is exactly the kind of reading the owner does not want to do while a fight is on.";

/** Draws a paragraph at rest on a page, as the walker records a run of screen words. */
export function layWall(page: Mutable<FrameFacts>, region: string, words = WALL): void {
  const block = Math.max(-1, ...page.text.map((t) => t.block ?? -1)) + 1;
  page.text.push({
    text: words,
    tokens: words.split(/\s+/).filter((w) => /\p{L}/u.test(w)),
    kind: "screen",
    block,
    clock: false,
    regions: [region, ...(page.text[0]?.regions.slice(-1) ?? [])],
    box: { x: page.page.window.w * 0.3, y: page.page.window.h * 0.3, w: page.page.window.w * 0.4, h: 80 },
    clip: "none",
    over: null,
    font: 16,
    colour: "rgb(238, 238, 238)",
    contrast: 12,
  });
}

const plant: Plant = {
  id: "screen.words-wall",
  rows: ["L108", "L74"],
  what: "a paragraph of 40 words at rest on the fight screen at 1440 by 900",
  async make(game, ctx) {
    const f = baseFrame("turnStart");
    layWall(f.pages[SIZE] as Mutable<FrameFacts>, "planted-wall");
    return { game, ctx: plantRoot(ctx, plant.id, [f]) };
  },
};

export default plant;
