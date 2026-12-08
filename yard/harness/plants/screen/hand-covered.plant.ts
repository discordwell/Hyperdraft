// The card tray that covered the hand (the owner's first game, 2026-12-06: the scry tray stood over the hand during a
// choice): on an exhaust choice at 1440 by 900, a tray laid over every hand card, as the walker records one.

import type { Hit } from "../../../packages/client/src/shared/facts.ts";
import type { FrameFactsV1 as FrameFacts } from "../../checks/screen/facts.ts";
import type { Plant } from "../../checks/types.ts";
import type { Mutable } from "./base.ts";
import { baseFrame, plantRoot } from "./base.ts";

export const SIZE = "1440x900";

/** Lays a tray over every hand card of a page: an overlay, and each card's edge and middle hit by it. */
export function layTray(page: Mutable<FrameFacts>, region = "planted-tray"): void {
  const cards = page.hand.filter((h) => !h.ghost);
  if (cards.length === 0) throw new Error("the page has no hand to cover");
  const x0 = Math.min(...cards.map((c) => c.box.x));
  const y0 = Math.min(...cards.map((c) => c.box.y));
  const x1 = Math.max(...cards.map((c) => c.box.x + c.box.w));
  const y1 = Math.max(...cards.map((c) => c.box.y + c.box.h));
  const i = page.overlays.length;
  page.overlays.push({ i, tag: "div", region, role: null, box: { x: x0, y: y0, w: x1 - x0, h: y1 - y0 }, covers: cards.map((c) => `hand:${c.uid}`) });
  const hit: Hit = { tag: "div", region, label: "", control: null, veil: false, overlay: i };
  for (const c of cards) {
    c.edge = { at: c.edge.at, by: { ...hit }, own: false };
    c.coveredBy = [{ ...hit }];
  }
}

const plant: Plant = {
  id: "screen.hand-covered",
  rows: ["L100"],
  what: "a tray laid over every hand card during an exhaust choice at 1440 by 900",
  async make(game, ctx) {
    const f = baseFrame("exhaust");
    layTray(f.pages[SIZE] as Mutable<FrameFacts>);
    return { game, ctx: plantRoot(ctx, plant.id, [f]) };
  },
};

export default plant;
