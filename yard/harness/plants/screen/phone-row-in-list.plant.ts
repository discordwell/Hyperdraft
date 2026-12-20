// A row too wide for the list it stands in (the YARD kit, DESIGN 1.1; the verifier's plant P4b, 2026-12-19): a reward
// page lays its offers in a list laid out to scroll down, and a row in it is 20 px wider than the phone held on its side.
// The list scrolls sideways (the browser makes its other side auto), so the row's end is cut by the list and never by
// the window: `screen.phone-fits` must fail it, on the cut row and on the list that scrolls sideways.

import type { Plant } from "../../checks/types.ts";
import { plantPhoneRoot } from "./phone-base.ts";

const plant: Plant = {
  id: "screen.phone-row-in-list",
  rows: ["LN4013"],
  what: "a phone page whose list laid out to scroll down holds a row of words 20 px wider than it, so the list scrolls sideways and cuts the row's end",
  async make(game, ctx) {
    return {
      game,
      ctx: plantPhoneRoot(ctx, plant.id, (pages) => {
        for (const p of Object.values(pages)) {
          const w = p.phone.window.w;
          p.phone.outside.push({ id: "words:reward row far end", what: "words", box: { x: w - 102, y: 160, w: 122, h: 18 }, past: 20, in: "region:reward" });
          p.phone.boxes.push({ id: "region:reward", axis: "x", by: 32, box: { x: 0, y: 48, w, h: p.phone.window.h - 96 } });
        }
      }),
    };
  },
};

export default plant;
