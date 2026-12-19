// A picture with words cut by a frame that is no list a finger scrolls (the YARD kit, DESIGN 1.1; the kit's verifier,
// round 3, 2026-12-19): on a phone a picture across a list's fold is scrolled to and passes, and the mend that lets it
// must not let a picture a plain frame cuts pass with it. Here a price (role img, with its words) stands in a box that
// clips it and is not a scroller, 2 px of it left in view: `screen.phone-fits` must fail it as clipped.

import type { Plant } from "../../checks/types.ts";
import { plantPhoneRoot } from "./phone-base.ts";

const plant: Plant = {
  id: "screen.phone-picture-framed",
  rows: ["LN4013"],
  what: "a phone page whose price picture is cut to 2 px by a box that clips it and does not scroll",
  async make(game, ctx) {
    return {
      game,
      ctx: plantPhoneRoot(ctx, plant.id, (pages) => {
        for (const p of Object.values(pages)) {
          const c = p.controls[0]!;
          p.controls.push({ ...c, i: p.controls.length, id: "label:Remove a card for 75 gold", tag: "span", role: "img", kind: "focusable", text: "75", aria: "Remove a card for 75 gold", attrs: { tip: "Remove a card: 75 gold" }, moveOn: null, box: { x: 300, y: 600, w: 80, h: 44 }, seen: { x: 300, y: 600, w: 80, h: 2 }, clip: "ancestor", scroller: false, gallery: false });
        }
      }),
    };
  },
};

export default plant;
