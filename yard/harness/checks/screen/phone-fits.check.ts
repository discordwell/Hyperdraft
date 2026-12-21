// A phone page fits the phone (the YARD kit, DESIGN 1.1; LN4013). On every frame at every size of the phone grid held on
// its side, read in a touch context (packages/shell/gfx/phone.ts):
//
// - the page is drawn in the phone form, with no ask over it (`screen.phone-form-lost`, `screen.phone-asked`): every
//   size of the phone grid is in the phone box's range, so an ask there is a page that does not fit;
// - the design box is drawn at scale 1, or no smaller than the phone form's floor (FORMS.phone.minScale), and the page
//   is at the browser's own zoom (`screen.phone-scale`, `screen.phone-zoomed`);
// - nothing scrolls sideways: the page's scroll width is the window's (`screen.phone-scrolls-sideways`);
// - nothing is drawn past the design box or the window, outside a box that scrolls to it, and nothing is cut by a box on
//   a side that box was not laid out to scroll (a row too wide for a list laid out to scroll down): a control, a card, a
//   run of words (`screen.phone-outside`);
// - no box scrolls a way it was not laid out to scroll: a list asked to scroll down alone scrolls sideways when
//   something in it is too wide, and a finger swiping it pans it (`screen.phone-box-scrolls`);
// - no words under the phone's floors: every run of words with a letter or a digit at `screen.phone-text` or above,
//   and rules at `screen.phone-rules` or above, in CSS px as drawn (`screen.phone-text-small`, `screen.phone-rules-small`):
//   the runs in view (the frame facts) and the runs a finger scrolls to, below a list's fold (the walker's
//   `scrolledWords`; the verifier's probe, round 2: 9 px words at the end of the shop's list were never measured);
// - nothing clipped, by the desk's own verdict (clipping.check.ts `clipping`) on the frame facts a phone page carries: a
//   control cut by a frame or the window outside a scroller, words cut inside a control, letters' ink cut by a box, a
//   card's name broken inside a word or cut by its box, a card's words past their box (`screen.phone-clipped`,
//   `screen.phone-name-broken`, `screen.phone-name-cut`, `screen.phone-card-words-past`). The kit's verifier, round 2:
//   phone pages were read by no clipping verdict, and a card's name cut on the bench's study page passed. Read in the
//   phone form (`clipping(f, f.phone)`): a picture in a list, cut by the list's fold, is scrolled to, as any control
//   there is (the kit's verifier, round 3: a price 2 px above the fold of the bench's shop failed as clipped), where the
//   phone walker found it below the fold; a picture a frame that is no scroller cuts, in a list or not, is held to the
//   picture rule as on the desk.

import type { Check, Fault } from "../types.ts";
import type { Clipped } from "./clipping.check.ts";
import { clipping } from "./clipping.check.ts";
import { tally } from "./facts.ts";
import type { PhonePage } from "./phone.ts";
import { PHONE_MIN_SCALE, RULES, TEXT, deskOnly, noPhone, openPhone, phoneFault, phoneVerdict } from "./phone.ts";

const ROW = "LN4013";

/** The desk verdict's codes as the phone names them, with the fix on a phone. */
const CLIPPED: Readonly<Record<NonNullable<Clipped["code"]> | "screen.clipped", readonly [code: string, fix: string]>> = {
  "screen.clipped": ["screen.phone-clipped", "keep every control and its words whole inside the window and the boxes round it on a phone; a box that cuts on purpose scrolls"],
  "screen.name-broken": ["screen.phone-name-broken", "draw the card's name with the shell's Card, whose last steps keep each word whole; else give the phone's face more room"],
  "screen.name-cut": ["screen.phone-name-cut", "give the face room for its name on a phone: a wider face, or a name that fits it"],
  "screen.card-words-past": ["screen.phone-card-words-past", "draw the card with the shell's Card, whose fit reads its words' width as well as their height; else give the phone's face more room"],
};

/** The faults of one phone page. */
export function fitProblems(page: Pick<PhonePage, "at" | "facts">): Fault[] {
  const out: Fault[] = [];
  const f = page.facts;
  const r = f.phone;
  if (r.form !== "phone") out.push(phoneFault("screen.phone-form-lost", page, `the page drew the ${r.form ?? "no"} form at a phone size held on its side`, ROW, "keep \"phone\" in the client's forms; the shell draws the phone box across the whole phone grid"));
  for (const a of r.asks) if (a.shown) out.push(phoneFault("screen.phone-asked", page, `the ask "${a.words}" (${a.ask}) is drawn over the page at a phone size held on its side`, ROW, "the phone box covers this size: lay the page out so the box fits it, at scale 1"));
  if (r.app !== null && r.app.k < PHONE_MIN_SCALE - 0.005) out.push(phoneFault("screen.phone-scale", page, `the design box is drawn at scale ${r.app.k}, under the phone form's floor of ${PHONE_MIN_SCALE}`, ROW, "lay the page out for the phone box, so it is drawn at scale 1"));
  if (Math.abs(r.zoom - 1) > 0.001) out.push(phoneFault("screen.phone-zoomed", page, `the page is zoomed to ${r.zoom}`, ROW, "keep the page's viewport at the device's width (the shell's page does), so the browser does not zoom it"));
  if (r.scroll.w > r.window.w + 1) out.push(phoneFault("screen.phone-scrolls-sideways", page, `the page is ${r.scroll.w} px wide in a window of ${r.window.w}: it scrolls sideways`, ROW, "keep everything inside the design box; a row too long for the phone wraps, scrolls in its own box, or is cut"));
  for (const o of r.outside)
    out.push(
      o.in === undefined
        ? phoneFault("screen.phone-outside", page, `${o.id} (${o.what}) is drawn ${o.past} px past the design box or the window`, ROW, "lay it out inside the phone box")
        : phoneFault("screen.phone-outside", page, `${o.id} (${o.what}) is cut ${o.past} px past the side of ${o.in}, a box not laid out to scroll that way`, ROW, "lay it out inside the box's width (wrap it, or let it shrink); a box meant to scroll that way asks for it (overflow-x: auto)"),
    );
  for (const b of r.boxes)
    out.push(phoneFault("screen.phone-box-scrolls", page, `${b.id} scrolls ${b.axis === "x" ? "sideways" : "down"} by ${b.by} px, and it was laid out to scroll ${b.axis === "x" ? "down" : "sideways"} alone`, ROW, `keep what is in it inside its ${b.axis === "x" ? "width" : "height"}; a box meant to scroll both ways asks for both`));
  for (const c of clipping(f, r).faults) {
    const [code, fix] = CLIPPED[c.code ?? "screen.clipped"];
    out.push(phoneFault(code, page, c.message, ROW, fix));
  }
  for (const t of [...f.text, ...r.scrolledWords]) {
    if (!(t.font > 0) || !/[\p{L}\p{N}]/u.test(t.text)) continue;
    const words = `"${t.text.replace(/\s+/g, " ").slice(0, 30)}"`;
    const where = "in" in t ? `, where a finger scrolls ${t.in} to them` : "";
    if (t.kind === "rules" && t.font < RULES) out.push(phoneFault("screen.phone-rules-small", page, `rules ${words} are drawn at ${t.font} px, under the phone's ${RULES} px${where}`, ROW, "draw a card's rules at the phone's floor in the phone form"));
    else if (t.font < TEXT) out.push(phoneFault("screen.phone-text-small", page, `words ${words} are drawn at ${t.font} px, under the phone's ${TEXT} px${where}`, ROW, "draw words at the phone's floor in the phone form"));
  }
  return out;
}

const check: Check = {
  id: "screen.phone-fits",
  rows: [ROW],
  level: "data",
  cls: "gate",
  holds: { stage: false, why: "a page that does not fit a phone; the desk is drawn as before" },
  stages: ["T7", "G2", "G4", "J1", "F1", "F6"],
  plants: ["screen.phone-row-overflow", "screen.phone-row-in-list", "screen.phone-words-below-fold", "screen.phone-row-in-panel", "screen.phone-name-cut", "screen.phone-picture-framed", "screen.phone-picture-framed-in-list"],
  reads: ["facts"],
  needs: "a client whose forms include the phone: every page fits the phone box held on its side, never drawn smaller than the phone form allows, with nothing past the box or cut by a list it stands in, nothing that scrolls sideways, and words at the phone's floors",
  async run(_game, ctx) {
    const got = await openPhone(ctx);
    if ("state" in got) return noPhone(check, ctx, got);
    if ("desk" in got) return deskOnly(check, ctx, got);
    const faults: Fault[] = [];
    let n = 0;
    let least = Infinity;
    for (const page of got.set.pages()) {
      n++;
      for (const t of [...page.facts.text, ...page.facts.phone.scrolledWords]) if (t.font > 0 && /[\p{L}\p{N}]/u.test(t.text)) least = Math.min(least, t.font);
      faults.push(...fitProblems(page));
    }
    const said = [`the smallest words drawn on a phone page: ${least === Infinity ? "none" : `${least} px`}`, ...(faults.length === 0 ? [] : [`by code: ${tally(faults.map((f) => f.code))}`])];
    return phoneVerdict(check, ctx, got.set, n, faults, said);
  },
};

export default check;
