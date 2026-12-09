// Answers that outlive the picture they were given for (the HE check, 2026-12-09, proved on the real path: a game read
// once, then its hand filtered to 12% brightness, rebuilt and recorded, was asked 0 pages by the reader stage, and the
// first look passed on the old answers). Planted: an exhaust choice read by the honest readers as it looked, its hand
// drawn bright; then the same page with the hand at 12% of its brightness. Its words, boxes and controls are as they
// were, so its key is; only its look (harness/readers/look.ts) moved. The old answers must not count for it.

import { readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import type { FrameFactsV1 as FrameFacts } from "../../checks/screen/facts.ts";
import { factsSubdir } from "../../checks/screen/facts.ts";
import type { Plant } from "../../checks/types.ts";
import type { Pixels } from "../../readers/look.ts";
import { lookOf } from "../../readers/look.ts";
import { FIRST_LOOK } from "../../readers/questions.ts";
import { HONEST } from "../../readers/scripted.ts";
import { readerStage } from "../../readers/stage.ts";
import type { BaseFrame } from "./base.ts";
import { baseFrame, plantRoot } from "./base.ts";

/** A picture of a page: a dark ground, and each card of the hand a light face at `light` of its brightness. */
export function pictureOf(page: FrameFacts, light = 1): Pixels {
  const width = page.size.w;
  const height = page.size.h;
  const rgba = new Uint8Array(width * height * 4);
  for (let i = 0; i < width * height; i++) rgba.set([40, 36, 34, 255], i * 4);
  for (const c of page.hand) {
    const x0 = Math.max(0, Math.round(c.box.x));
    const y0 = Math.max(0, Math.round(c.box.y));
    const x1 = Math.min(width, Math.round(c.box.x + c.box.w));
    const y1 = Math.min(height, Math.round(c.box.y + c.box.h));
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) rgba.set([Math.round(224 * light), Math.round(208 * light), Math.round(176 * light), 255], (y * width + x) * 4);
  }
  return { width, height, rgba };
}

/** The frame with each page's look taken from its picture, the hand at `light`. */
export function withLook(f: BaseFrame, light: number): BaseFrame {
  return { ...f, pages: Object.fromEntries(Object.entries(f.pages).map(([size, page]) => [size, { ...page, look: lookOf(pictureOf(page, light)) }])) };
}

const plant: Plant = {
  id: "screen.first-look-stale",
  rows: ["L100"],
  what: "an exhaust choice read as it looked, then its hand filtered to 12% brightness: the same words and boxes, another look",
  async make(game, ctx) {
    const planted = plantRoot(ctx, plant.id, [withLook(baseFrame("exhaust"), 1)]);
    await readerStage({ root: planted.root, gameId: planted.gameId, question: FIRST_LOOK, pool: HONEST });
    // The page drawn again with its hand dark, written over its fact files; the answers on file stay.
    const dir = join(planted.root, factsSubdir(planted.gameId));
    const index = JSON.parse(readFileSync(join(dir, "index.json"), "utf8")) as { frames: { files: Record<string, string> }[] };
    const dark = withLook(baseFrame("exhaust"), 0.12);
    for (const [size, file] of Object.entries(index.frames[0]!.files)) writeFileSync(join(dir, file), JSON.stringify(dark.pages[size]));
    return { game, ctx: planted };
  },
};

export default plant;
