// A picture with words cut by a plain frame inside a list a finger scrolls (the YARD kit, DESIGN 1.1): the kit
// verifier, round 1 of harness-mend, 2026-12-20, found it passed, read as scrolled to because a list stood round it;
// round 2 found the plant that held it (phone-picture-framed, then both prices in one plant) caught on the code before
// the mend too, by its lone price. Here a price (role img, with its words) stands in a box that clips it and is not a
// scroller, inside the shop's list, 2 px of it left in view, and the phone walker found it in view, not below the list's
// fold: `screen.phone-fits` must fail it as clipped.

import type { PhoneFile } from "../../../packages/shell/gfx/phone.ts";
import type { Plant } from "../../checks/types.ts";
import type { Mutable } from "./base.ts";
import { plantPhoneRoot } from "./phone-base.ts";

/**
 * A price picture at `x`, 80 by 44, cut to 2 px by a box that clips it (`clip` ancestor), inside a list laid out to
 * scroll (`scroller`) or not; inside one, with the phone walker's press for it found in view (`scrolls` false).
 */
export function framedPrice(p: Mutable<PhoneFile>, x: number, scroller: boolean): void {
  const c = p.controls[0]!;
  const words = "Remove a card: 75 gold";
  p.controls.push({ ...c, i: p.controls.length, id: `label:Remove a card for 75 gold${scroller ? " in the list" : ""}`, tag: "span", role: "img", kind: "focusable", text: "75", aria: "Remove a card for 75 gold", attrs: { tip: words }, moveOn: null, box: { x, y: 600, w: 80, h: 44 }, seen: { x, y: 600, w: 80, h: 2 }, clip: "ancestor", scroller, gallery: false });
  if (scroller) p.phone.presses.push({ id: `tip:${words}`, tag: "span", acts: false, tip: words, within: null, box: { x, y: 600, w: 80, h: 44 }, hit: { w: 80, h: 2, x: x + 40, y: 601 }, scrolls: false, disabled: false, under: null });
}

const plant: Plant = {
  id: "screen.phone-picture-framed-in-list",
  rows: ["LN4013"],
  what: "a phone page whose price picture, inside a list, is cut to 2 px by a box that clips it and does not scroll",
  async make(game, ctx) {
    return { game, ctx: plantPhoneRoot(ctx, plant.id, (pages) => Object.values(pages).forEach((p) => framedPrice(p, 400, true))) };
  },
};

export default plant;
