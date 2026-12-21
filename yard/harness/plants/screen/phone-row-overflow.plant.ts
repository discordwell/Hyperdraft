// A row wider than the phone (the YARD kit, DESIGN 1.1): a row of words drawn 240 px past the window's right edge, so
// the page scrolls sideways. `screen.phone-fits` must fail it.

import type { Plant } from "../../checks/types.ts";
import { plantPhoneRoot } from "./phone-base.ts";

const plant: Plant = {
  id: "screen.phone-row-overflow",
  rows: ["LN4013"],
  what: "a phone page with a row of words 240 px wider than the window, so it scrolls sideways",
  async make(game, ctx) {
    return {
      game,
      ctx: plantPhoneRoot(ctx, plant.id, (pages) => {
        for (const p of Object.values(pages)) {
          const w = p.phone.window.w;
          p.phone.scroll.w = w + 240;
          p.phone.outside.push({ id: "words:A row of words drawn wider than", what: "words", box: { x: 0, y: 200, w: w + 240, h: 18 }, past: 240 });
        }
      }),
    };
  },
};

export default plant;
