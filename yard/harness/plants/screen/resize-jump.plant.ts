// A jump on resize (B5.13-resize, the owner 2026-12-06: "it just kind of awkwardly pops in"): in a real sweep of the
// fight screen, from the frame the window first passes 1280 wide on its way up, END TURN stands 300 px to the left,
// as a layout that swaps a column for a row at a breakpoint puts it, on the fresh pages as well.

import type { Plant } from "../../checks/types.ts";
import type { Rect, SweepSample } from "../../checks/screen/sweep.ts";
import { plantRecord, sweepBase } from "./base.ts";

const plant: Plant = {
  id: "screen.resize-jump",
  rows: ["B5.13-resize"],
  what: "END TURN thrown 300 px left from 1280 wide upward in the fight screen's sweep, the same on the fresh pages",
  async make(game, ctx) {
    const r = sweepBase();
    const s = r.screens[0]!;
    const shift = (x: SweepSample): SweepSample => {
      if (x.vw <= 1280) return x;
      const boxes: Record<string, Rect> = { ...x.boxes };
      for (const k of Object.keys(boxes)) if (k.startsWith("c:move-on:end-turn")) boxes[k] = [boxes[k]![0] - 300, boxes[k]![1], boxes[k]![2], boxes[k]![3]];
      return { ...x, boxes };
    };
    const screen = { ...s, samples: s.samples.map(shift), stops: s.stops.map((stop) => ({ ...stop, resized: shift(stop.resized), fresh: shift(stop.fresh) })) };
    return { game, ctx: plantRecord(ctx, plant.id, { ...r, screens: [screen] }) };
  },
};

export default plant;
