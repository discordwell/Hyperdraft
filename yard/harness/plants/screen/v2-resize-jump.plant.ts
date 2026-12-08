// A jump on resize (B5.13-resize, the owner 2026-12-06: "it just kind of awkwardly pops in"), on a page drawn on the
// shell: in a real sweep of the contract page's fight (sweep-base-v2.json.gz), from the frame the window first passes
// 1280 wide on its way up, the control that moves the game on stands 300 px to the left, on the fresh pages as well.

import type { Plant } from "../../checks/types.ts";
import type { Rect, SweepSample } from "../../checks/screen/sweep.ts";
import { SWEEP_BASE_V2_FILE, plantRecord, sweepBase } from "./base.ts";

const plant: Plant = {
  id: "screen.v2-resize-jump",
  rows: ["B5.13-resize"],
  what: "a shell page's move-on control thrown 300 px left from 1280 wide upward in its fight's sweep, the same on the fresh pages",
  async make(game, ctx) {
    const r = sweepBase(SWEEP_BASE_V2_FILE);
    const s = r.screens[0]!;
    const shift = (x: SweepSample): SweepSample => {
      if (x.vw <= 1280) return x;
      const boxes: Record<string, Rect> = { ...x.boxes };
      for (const k of Object.keys(boxes)) if (k.startsWith("c:move-on:")) boxes[k] = [boxes[k]![0] - 300, boxes[k]![1], boxes[k]![2], boxes[k]![3]];
      return { ...x, boxes };
    };
    if (!s.samples.some((x) => Object.keys(x.boxes).some((k) => k.startsWith("c:move-on:")))) throw new Error("the v2 sweep base's fight has no move-on control");
    const screen = { ...s, samples: s.samples.map(shift), stops: s.stops.map((stop) => ({ ...stop, resized: shift(stop.resized), fresh: shift(stop.fresh) })) };
    return { game, ctx: plantRecord(ctx, plant.id, { ...r, screens: [screen] }) };
  },
};

export default plant;
