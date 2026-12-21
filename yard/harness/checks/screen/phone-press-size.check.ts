// Nothing a finger presses is too small on a phone (the YARD kit, DESIGN 1.1; LN4011). On every frame at every size of
// the phone grid, read in a touch context, everything a finger can press gives a press area of at least 44 CSS px
// (`screen.phone-press`) on its smaller side.
//
// What a finger can press (packages/shell/gfx/phone.ts): anything that acts when tapped, by the shell's rule (ui/Tip.tsx
// `actsOf`: a button, a link, a control, a role=button, an action, a field, a summary, unless disabled, or as
// `data-tip-acts` says), anything that opens words (`data-tip`), and every card drawn. Words inline in a sentence (a
// keyword, a wiki term) are left out, as inline links are.
//
// How it is measured: from the first point of the thing a finger lands on (its middle first), the run of points the
// page gives to it (`elementFromPoint` finds it or a part inside it) left and right, then up and down, read every 2 px
// and then to half a pixel; where those points meet both edges of its box, the box within the window. So padding counts
// (it is the box's), a hit area drawn past the box counts, and what lies over it (the next card of a fanned hand, a
// pile drawn across a button's foot) does not. A thing a finger scrolls to (below a list's fold, wholly past the window
// at rest included) is measured so where the list is scrolled to bring it into view. A side passes at 44 less the
// measure's half-pixel step.
//
// Its faults: `screen.phone-press-small` (a press area under the floor), `screen.phone-press-nested` (the same, for a
// thing that opens words inside another a finger presses: a rarity corner on a card), `screen.phone-card-small` (a card
// whose uncovered part is under the floor: a fanned hand's spines), `screen.phone-press-unreached` (no point of it is its
// own: something lies over all of it).

import type { Check, Fault } from "../types.ts";
import { tally } from "./facts.ts";
import type { PhonePage } from "./phone.ts";
import { PRESS, PRESS_STEP, deskOnly, noPhone, openPhone, phoneFault, phoneVerdict } from "./phone.ts";

const ROW = "LN4011";

/** The faults of one phone page: each thing a finger presses whose press area is under the floor, or none. */
export function pressProblems(page: Pick<PhonePage, "at" | "facts">): Fault[] {
  const out: Fault[] = [];
  const r = page.facts.phone;
  for (const p of r.presses) {
    // Drawn wholly past the window where no finger scrolls to it: `screen.phone-fits` names it. A thing a finger scrolls
    // to was read where it is scrolled to, and is held here (the verifier's probe, round 2: a 40 px button at the end of
    // the shop's list was skipped as past the window, and phone-fits let it pass as scrolled to).
    if (!p.scrolls && (p.box.x >= r.window.w || p.box.y >= r.window.h || p.box.x + p.box.w <= 0 || p.box.y + p.box.h <= 0)) continue;
    if (p.hit === null) {
      out.push(phoneFault("screen.phone-press-unreached", page, `${p.id} (${p.tag}, ${Math.round(p.box.w)}x${Math.round(p.box.h)}) has no point a finger reaches: ${p.under ?? "something"} lies over all of it`, ROW, "draw nothing over it, or move it out from under what covers it"));
      continue;
    }
    const least = Math.min(p.hit.w, p.hit.h);
    if (least >= PRESS - PRESS_STEP) continue;
    const area = `${p.hit.w}x${p.hit.h} (its box ${Math.round(p.box.w)}x${Math.round(p.box.h)})`;
    if (p.id.startsWith("card:"))
      out.push(phoneFault("screen.phone-card-small", page, `${p.id}: a finger finds ${area} of it uncovered, under ${PRESS} px`, ROW, "fan the hand less on a phone, or raise the card a finger lands on so each card shows at least the floor"));
    else if (p.within !== null)
      out.push(phoneFault("screen.phone-press-nested", page, `${p.id} (${p.tag}) inside ${p.within} gives a finger ${area}, under ${PRESS} px`, ROW, "on a phone, draw it at the floor, or let the thing it stands in open its words on a hold"));
    else out.push(phoneFault("screen.phone-press-small", page, `${p.id} (${p.tag}${p.acts ? ", acts" : ", opens words"}) gives a finger ${area}, under ${PRESS} px`, ROW, "give it a press area of the floor on a phone: padding, a larger box, or a hit area past its box"));
  }
  return out;
}

const check: Check = {
  id: "screen.phone-press-size",
  rows: [ROW],
  level: "data",
  cls: "gate",
  holds: { stage: false, why: "a small press area on a phone; the desk plays as before" },
  stages: ["T7", "G2", "G4", "J1", "F1", "F6"],
  plants: ["screen.phone-press-40", "screen.phone-press-below-fold"],
  reads: ["facts"],
  needs: "a client whose forms include the phone: every control, anchor of words and card gives a finger the press area the phone limits name at every phone size",
  async run(_game, ctx) {
    const got = await openPhone(ctx);
    if ("state" in got) return noPhone(check, ctx, got);
    if ("desk" in got) return deskOnly(check, ctx, got);
    const faults: Fault[] = [];
    let presses = 0;
    for (const page of got.set.pages()) {
      presses += page.facts.phone.presses.length;
      faults.push(...pressProblems(page));
    }
    const said = [`${presses} press areas read`, ...(faults.length === 0 ? [] : [`by code: ${tally(faults.map((f) => f.code))}`, `by thing: ${tally(faults.map((f) => f.message.split(" ")[0]!.replace(/~\d+$/, "")))}`.slice(0, 600)])];
    return phoneVerdict(check, ctx, got.set, presses, faults, said);
  },
};

export default check;
