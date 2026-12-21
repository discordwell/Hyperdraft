// A 40 px button on a phone page (the YARD kit, DESIGN 1.1): a control a finger presses, drawn 40 by 40 CSS px with
// nothing over it, under the phone's floor of 44. `screen.phone-press-size` must fail it.

import type { Plant } from "../../checks/types.ts";
import { plantPhoneRoot } from "./phone-base.ts";

const plant: Plant = {
  id: "screen.phone-press-40",
  rows: ["LN4011"],
  what: "a phone page whose button gives a finger a press area of 40 by 40 CSS px",
  async make(game, ctx) {
    return {
      game,
      ctx: plantPhoneRoot(ctx, plant.id, (pages) => {
        for (const p of Object.values(pages)) p.phone.presses.push({ id: "control:planted", tag: "button", acts: true, tip: "Planted", within: null, box: { x: 120, y: 120, w: 40, h: 40 }, hit: { w: 40, h: 40, x: 140, y: 140 }, scrolls: false, disabled: false, under: null });
      }),
    };
  },
};

export default plant;
