// A picture with words cut by a frame that is no list a finger scrolls (the YARD kit, DESIGN 1.1; the kit's verifier,
// round 3, 2026-12-19): on a phone a picture across a list's fold is scrolled to and passes, and the mend that lets it
// must not let a picture a plain frame cuts pass with it. Here a price (role img, with its words) stands in a box that
// clips it and is not a scroller, with no list round it, 2 px of it left in view: `screen.phone-fits` must fail it as
// clipped. The same price inside a list: phone-picture-framed-in-list.plant.ts.

import type { Plant } from "../../checks/types.ts";
import { plantPhoneRoot } from "./phone-base.ts";
import { framedPrice } from "./phone-picture-framed-in-list.plant.ts";

const plant: Plant = {
  id: "screen.phone-picture-framed",
  rows: ["LN4013"],
  what: "a phone page whose price picture is cut to 2 px by a box that clips it and does not scroll",
  async make(game, ctx) {
    return { game, ctx: plantPhoneRoot(ctx, plant.id, (pages) => Object.values(pages).forEach((p) => framedPrice(p, 300, false))) };
  },
};

export default plant;
