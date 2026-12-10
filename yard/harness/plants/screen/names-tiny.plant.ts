// A glyph's name drawn under the floor with Names on (the rest of ask T7-names-card-size, the second game's slice,
// 2026-12-10: a name on a card face was 0.62 em of the fitted text, 6.82 px at 1024 by 768, under the floor of 8, and
// the gate's frames were all drawn with Names off). The base shell page's pending choice as recorded, which passes, and
// the same page drawn with Names on (`names:on`), where one name on a card is drawn at 6 px at 1024 by 768.
// `screen.text-size` must fail the page with Names on, and only it.

import type { FrameFactsV2 } from "../../checks/screen/facts.ts";
import type { Plant } from "../../checks/types.ts";
import { NAMES_TAG } from "../../../packages/shell/src/page.ts";
import type { BaseFrame, Mutable } from "./base.ts";
import { baseFrameV2, plantRoot } from "./base.ts";

export const SIZE = "1024x768";

/** The base pending choice drawn with Names on, its name under the first card's glyph at `px` at 1024 by 768. */
export function namedChoice(px: number): BaseFrame<FrameFactsV2> {
  const f = baseFrameV2("choice");
  const tags = [...f.tags, `${NAMES_TAG}:on`];
  for (const [size, p] of Object.entries(f.pages) as [string, Mutable<FrameFactsV2>][]) {
    p.frame = { ...p.frame, id: `${f.id}+names`, tags };
    const card = p.cards[0]!;
    // A name the size of the card's own words at every other size, so the plant is the one size's fault alone.
    const words = p.text.find((t) => t.kind === "cards")!;
    const run = { ...words, text: "Guard", tokens: ["Guard"], box: { x: card.box.x + 8, y: card.box.y + card.box.h / 2, w: 24, h: 8 }, font: size === SIZE ? px : words.font };
    p.text = [...p.text, run] as Mutable<FrameFactsV2>["text"];
  }
  return { ...f, id: `${f.id}+names`, tags };
}

const plant: Plant = {
  id: "screen.names-tiny",
  rows: ["L100"],
  what: "a glyph's name on a card drawn at 6 px at 1024 by 768 with Names on, on a page that passes with Names off",
  async make(game, ctx) {
    return { game, ctx: plantRoot(ctx, plant.id, [baseFrameV2("choice")], [namedChoice(6)]) };
  },
};

export default plant;
