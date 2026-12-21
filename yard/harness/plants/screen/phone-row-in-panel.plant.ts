// A row too wide for a panel that hides what spills (the YARD kit, DESIGN 1.1; the verifier's plant P4d, round 2,
// 2026-12-19): a shop page holds a 300 px panel with its overflow hidden, and a row of words 20 px wider than it, so the
// row's end is cut short inside the window. `screen.phone-fits` must fail it, naming the panel.

import type { Plant } from "../../checks/types.ts";
import { plantPhoneRoot } from "./phone-base.ts";

const plant: Plant = {
  id: "screen.phone-row-in-panel",
  rows: ["LN4013"],
  what: "a phone page whose 300 px panel, its overflow hidden, holds a row of words 20 px wider than it, cut short inside the window",
  async make(game, ctx) {
    return {
      game,
      ctx: plantPhoneRoot(ctx, plant.id, (pages) => {
        for (const p of Object.values(pages)) p.phone.outside.push({ id: "words:panel far end", what: "words", box: { x: 248, y: 60, w: 84, h: 18 }, past: 20, in: "region:panel" });
      }),
    };
  },
};

export default plant;
