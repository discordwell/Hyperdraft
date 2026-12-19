// A 40 px button below a list's fold (the YARD kit, DESIGN 1.1; the verifier's probe, round 2, 2026-12-19): a shop page
// lays its wares in a list laid out to scroll down, and at the list's end, wholly below the window at rest, stands a
// button a finger scrolls to and then finds 40 by 40 CSS px. `screen.phone-press-size` must fail it: it skipped every
// press drawn past the window, and the fits check let it pass as scrolled to.

import type { Plant } from "../../checks/types.ts";
import { plantPhoneRoot } from "./phone-base.ts";

const plant: Plant = {
  id: "screen.phone-press-below-fold",
  rows: ["LN4011"],
  what: "a phone page whose list, laid out to scroll down, holds below its fold a button a finger scrolls to and finds 40 by 40 CSS px",
  async make(game, ctx) {
    return {
      game,
      ctx: plantPhoneRoot(ctx, plant.id, (pages) => {
        for (const p of Object.values(pages)) {
          const y = p.phone.window.h + 260;
          p.phone.presses.push({ id: "control:planted-below", tag: "button", acts: true, tip: null, within: null, box: { x: 120, y, w: 40, h: 40 }, hit: { w: 40, h: 40, x: 140, y: 140 }, scrolls: true, disabled: false, under: null });
        }
      }),
    };
  },
};

export default plant;
