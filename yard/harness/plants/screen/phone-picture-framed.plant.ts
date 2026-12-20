// A picture with words cut by a frame that is no list a finger scrolls (the YARD kit, DESIGN 1.1; the kit's verifier,
// round 3, 2026-12-19): on a phone a picture across a list's fold is scrolled to and passes, and the mend that lets it
// must not let a picture a plain frame cuts pass with it. Here a price (role img, with its words) stands in a box that
// clips it and is not a scroller, 2 px of it left in view, once with no list round it and once inside the shop's list
// (the kit verifier, round 1 of the mend, 2026-12-20: inside a list it passed), where the phone walker found it in view,
// not below the fold: `screen.phone-fits` must fail it as clipped.

import type { Plant } from "../../checks/types.ts";
import { plantPhoneRoot } from "./phone-base.ts";

const plant: Plant = {
  id: "screen.phone-picture-framed",
  rows: ["LN4013"],
  what: "a phone page whose price picture is cut to 2 px by a box that clips it and does not scroll, alone and inside a list",
  async make(game, ctx) {
    return {
      game,
      ctx: plantPhoneRoot(ctx, plant.id, (pages) => {
        for (const p of Object.values(pages)) {
          const c = p.controls[0]!;
          const price = (x: number, scroller: boolean) => ({ ...c, i: p.controls.length, id: `label:Remove a card for 75 gold${scroller ? " in the list" : ""}`, tag: "span", role: "img", kind: "focusable" as const, text: "75", aria: "Remove a card for 75 gold", attrs: { tip: "Remove a card: 75 gold" }, moveOn: null, box: { x, y: 600, w: 80, h: 44 }, seen: { x, y: 600, w: 80, h: 2 }, clip: "ancestor" as const, scroller, gallery: false });
          p.controls.push(price(300, false));
          p.controls.push(price(400, true));
          p.phone.presses.push({ id: "tip:Remove a card: 75 gold", tag: "span", acts: false, tip: "Remove a card: 75 gold", within: null, box: { x: 400, y: 600, w: 80, h: 44 }, hit: { w: 80, h: 2, x: 440, y: 601 }, scrolls: false, disabled: false, under: null });
        }
      }),
    };
  },
};

export default plant;
