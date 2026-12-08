// The tray that covered the cards a choice needs (the owner's first game, 2026-12-06: the scry tray stood over the
// hand during a choice), on a page drawn on the shell (facts version 2): during the base's pending choice at 1440 by
// 900, a tray laid over every card in the zones the game says a choice must leave in sight.

import type { FrameFactsV2 } from "../../checks/screen/facts.ts";
import type { Plant } from "../../checks/types.ts";
import type { Hit } from "../../../packages/shell/gfx/facts.ts";
import { reachCards } from "../../../packages/shell/gfx/facts.ts";
import type { Mutable } from "./base.ts";
import { baseFrameV2, plantRoot } from "./base.ts";

export const SIZE = "1440x900";

/** Lays a tray over every card in reach: an overlay, and each card's edge and middle hit by it. */
export function layTrayV2(page: Mutable<FrameFactsV2>, region = "planted-tray"): void {
  const reach = new Set(reachCards(page as FrameFactsV2).map((c) => c.uid));
  const cards = page.cards.filter((c) => reach.has(c.uid));
  if (cards.length === 0) throw new Error("the page has no card in reach to cover");
  const x0 = Math.min(...cards.map((c) => c.box.x));
  const y0 = Math.min(...cards.map((c) => c.box.y));
  const i = page.overlays.length;
  page.overlays.push({ i, tag: "div", region, role: null, box: { x: x0, y: y0, w: Math.max(...cards.map((c) => c.box.x + c.box.w)) - x0, h: Math.max(...cards.map((c) => c.box.y + c.box.h)) - y0 }, covers: cards.map((c) => `card:${c.uid}`) });
  const hit: Hit = { tag: "div", region, label: "", control: null, veil: false, overlay: i };
  for (const c of cards) {
    c.edge = { at: c.edge.at, by: { ...hit }, own: false };
    c.coveredBy = [{ ...hit }];
  }
}

const plant: Plant = {
  id: "screen.v2-cards-covered",
  rows: ["L100"],
  what: "a tray laid over every card in reach during a shell page's pending choice at 1440 by 900",
  async make(game, ctx) {
    const f = baseFrameV2("choice");
    layTrayV2(f.pages[SIZE] as Mutable<FrameFactsV2>);
    return { game, ctx: plantRoot(ctx, plant.id, [f]) };
  },
};

export default plant;
