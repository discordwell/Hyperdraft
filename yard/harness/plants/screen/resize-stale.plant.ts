// A layout a resize leaves stale (B5.13-resize): in a real sweep of the fight screen, after resizing to 1920 by 1080
// END TURN stands 40 px from where a page opened fresh at that size puts it. Each frame on the way moved it no more
// than the window explains; only the stop shows it.

import type { Plant } from "../../checks/types.ts";
import type { Rect } from "../../checks/screen/sweep.ts";
import { plantRecord, sweepBase } from "./base.ts";

export const SIZE = "1920x1080";

const plant: Plant = {
  id: "screen.resize-stale",
  rows: ["B5.13-resize"],
  what: "END TURN 40 px off its fresh place after resizing to 1920 by 1080",
  async make(game, ctx) {
    const r = sweepBase();
    const s = r.screens[0]!;
    const stops = s.stops.map((stop) => {
      if (stop.size !== SIZE) return stop;
      const key = Object.keys(stop.resized.boxes).find((k) => k.startsWith("c:move-on:end-turn"));
      if (key === undefined) throw new Error("the base sweep has no END TURN at its stop");
      const [x, y, w, h] = stop.resized.boxes[key]!;
      const moved: Rect = [x - 40, y, w, h];
      return { ...stop, resized: { ...stop.resized, boxes: { ...stop.resized.boxes, [key]: moved } } };
    });
    return { game, ctx: plantRecord(ctx, plant.id, { ...r, screens: [{ ...s, stops }] }) };
  },
};

export default plant;
