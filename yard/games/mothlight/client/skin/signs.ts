// The signs of what lasts (Exposed, Bleeding, Shaken, Flame). What brings one is seen to get to a body; there its sign
// comes up, goes down to its place on the plate, and is a mark there as it lands. What adds to a blow jumps where it
// stands: Pip's Flame, a foe's Exposed, the Block or the energy a card counts; and so does a foe's rule that halves it.

import { designRect } from "../../../../packages/shell/src/ui/drag.ts";
import type { FigureId } from "../../../../packages/shell/src/game.ts";
import { glyphs } from "../glyphs.tsx";
import type { Adds } from "./light.ts";
import type { Box } from "./numbers.ts";

const EDGE = "#04101e", INK = "#fff6dc", BLOOD = "#ff8a96", FLAME = "#ffd27a";
const INKS: Readonly<Record<string, string>> = { bleeding: BLOOD, grit: FLAME };
/** How large a sign stands on a body, and how large its glyph is in its place, in px. */
const LARGE = 76, SMALL = 20;
/** The order the marks of a plate stand in, a foe's own rule first. */
const ORDER = ["grit", "exposed", "shaken", "bleeding"];

const chipsOf = (who: FigureId): HTMLElement[] => [...document.querySelectorAll<HTMLElement>(`[data-status-of="${who}"]`)];
const chipOf = (who: FigureId, glyph: string): HTMLElement | null => document.querySelector<HTMLElement>(`[data-status-of="${who}"][data-status="${glyph}"]`);

/** Where the middle of a mark's glyph stands on its plate, or will once it is there: `late` others come before it. Under a plate with none, which opens for the first. */
function placeOf(who: FigureId, glyph: string, late: number): { readonly x: number; readonly y: number } | null {
  const inside = (r: Box, across = 0) => ({ x: r.x + across + Math.min(16, r.w / 2), y: r.y + r.h / 2 }), own = chipOf(who, glyph);
  if (own !== null) return inside(designRect(own));
  const others = chipsOf(who), rank = ORDER.indexOf(glyph), before = others.filter((x) => ORDER.indexOf(x.dataset["status"] ?? "") < rank).at(-1);
  if (before !== undefined) { const r = designRect(before); return inside({ ...r, x: r.x + r.w + 4 }, 44 * late); }
  if (others[0] !== undefined) return inside(designRect(others[0]));
  const row = document.querySelector(`[data-status-row="${who}"]`), plate = document.querySelector(`[data-plate-of="${who}"]`);
  if (row === null && plate === null) return null;
  const r = designRect(row ?? plate);
  return row !== null ? inside(r, 44 * late) : { x: r.x + 24 + 44 * late, y: r.y + r.h + 13 };
}

/** Where what is no mark on a plate stands. */
const WHERE: Readonly<Partial<Record<Adds["what"], (who: FigureId) => Element | null>>> = {
  block: (who) => document.querySelector(`[data-value-of="${who}.block"]`)?.parentElement ?? null,
  energy: () => document.querySelector('[data-value-of="energy"]'),
  red: () => document.querySelector('[data-in-play="moth_red"]'),
};

export function makeSigns() {
  let live = new Set<HTMLElement>();
  /** What flies over the plates and the hand is drawn in one layer of the page (rises.tsx). */
  const host = (): HTMLElement | null => document.querySelector<HTMLElement>('[data-region="rises"]');
  const put = (el: HTMLElement, on: HTMLElement, keys: Keyframe[], timing: KeyframeAnimationOptions) => {
    on.append(el);
    live.add(el);
    const gone = () => { el.remove(); live.delete(el); };
    const run = el.animate(keys, { fill: "both", ...timing });
    run.onfinish = gone;
    run.oncancel = gone;
  };
  function glows(at: { readonly x: number; readonly y: number }, wide: number, after: number, ms: number) {
    const on = host(), el = document.createElement("i");
    if (on === null) return;
    el.className = "rise-glow";
    Object.assign(el.style, { left: `${at.x}px`, top: `${at.y}px` });
    put(el, on, [{ opacity: 0, scale: 0.3 * wide }, { opacity: 0.95, scale: wide, offset: 0.2 }, { opacity: 0, scale: 1.5 * wide }], { duration: ms, delay: after, easing: "ease-out" });
  }
  /** `el` once the page has drawn it: the change it is part of is told in this frame and drawn in the next. */
  function once(find: () => Element | null, then: (el: Element) => void, tries = 4) {
    const el = find();
    if (el !== null) then(el);
    else if (tries > 0) requestAnimationFrame(() => once(find, then, tries - 1));
  }
  function jumps(el: Element, high: number, after: number, pace: number) {
    const r = designRect(el);
    el.animate([{ translate: "0 0", scale: 1 }, { translate: "0 -7px", scale: high, offset: 0.3, easing: "ease-in-out" }, { translate: "0 0", scale: 0.94, offset: 0.72 }, { translate: "0 0", scale: 1 }], { duration: 300 * pace, delay: after });
    glows({ x: r.x + Math.min(16, r.w / 2), y: r.y + r.h / 2 }, 0.7, after, 380 * pace);
  }
  return {
    /** The sign comes up on `body`, is there `ms` long, and lands on the plate `lands` from now. */
    brings(who: FigureId, glyph: string, late: number, body: Box, lands: number, ms: number, k: number) {
      const on = host(), to = placeOf(who, glyph, late), svg = glyphs[glyph]?.svg;
      if (on === null || to === null || svg === undefined || typeof on.animate !== "function") return;
      const el = document.createElement("i"), size = LARGE * k, x = body.x + body.w / 2 - to.x, y = body.y + 0.56 * body.h - to.y, small = (SMALL * Math.min(1, k * 1.2)) / size;
      el.dataset["sign"] = glyph;
      Object.assign(el.style, { position: "absolute", left: `${to.x - size / 2}px`, top: `${to.y - size / 2}px`, width: `${size}px`, height: `${size}px`, color: INKS[glyph] ?? INK });
      el.innerHTML = `<svg viewBox="0 0 24 24" width="${size}" height="${size}" style="display:block;overflow:visible;stroke:${EDGE};stroke-width:2.6;paint-order:stroke;filter:drop-shadow(0 0 6px ${EDGE})">${svg}</svg>`;
      const there = `${x}px ${y}px`;
      put(el, on, [
        { translate: there, scale: 1.9, opacity: 0, easing: "cubic-bezier(0.3, 0, 0.6, 1)" },
        { translate: there, scale: 0.92, opacity: 1, offset: 0.26 },
        { translate: there, scale: 1, opacity: 1, offset: 0.46, easing: "cubic-bezier(0.55, 0, 0.9, 0.55)" },
        { translate: "0 0", scale: small, opacity: 1 },
      ], { duration: ms, delay: Math.max(0, lands - ms) });
    },
    /** The mark is on the plate now. `stamped`: no sign went before it, and it comes down there all at once. */
    lands(who: FigureId, glyph: string, stamped: boolean, pace: number) {
      once(() => chipOf(who, glyph), (el) => { if (typeof el.animate === "function") jumps(el, stamped ? 2 : 1.6, 0, pace); });
    },
    /** Something that adds to a blow says so, `after` from now. */
    adds({ what }: Adds, who: FigureId, after: number, pace: number) {
      const el = WHERE[what] === undefined ? chipOf(who, what) : WHERE[what](who);
      if (el !== null && typeof el.animate === "function") jumps(el, 1.55, after, pace);
    },
    /** The last `n` lights lift off the water and go to `body`, which draws them: its tide only took a number down (filmed 2026-12-24). */
    ebbs(who: FigureId, n: number, body: Box, ms: number) {
      const on = host(), lit = [...document.querySelectorAll('.lights .light[data-lit] .light-flame')].slice(-n), to = { x: body.x + body.w / 2, y: body.y + 0.45 * body.h }, pulls = chipOf(who, "foe-pulls");
      if (on === null || typeof on.animate !== "function") return;
      if (pulls !== null) jumps(pulls, 1.6, 0, ms / 700);
      lit.forEach((light, i) => {
        const r = designRect(light), from = { x: r.x + r.w / 2, y: r.y + r.h * 0.8 }, el = document.createElement("i"), x = to.x - from.x, y = to.y - from.y, late = i * 90;
        el.className = "spent-light";
        Object.assign(el.style, { left: `${from.x}px`, top: `${from.y}px` });
        // It is lifted straight up first, and drawn faster the nearer it comes.
        put(el, on, [0, 0.2, 0.4, 0.6, 0.8, 1].map((u): Keyframe => ({ translate: `${x * u ** 2.2}px ${y * u ** 1.3 - 70 * Math.sin(Math.PI * u)}px`, scale: 1.5 - 0.8 * u, opacity: u === 1 ? 0.5 : 1 })), { duration: ms, delay: late, easing: "ease-in" });
        glows(from, 0.8, late, ms * 0.6);
        glows(to, 2.2, late + ms * 0.94, ms * 0.8);
      });
    },
    clear() { for (const el of [...live]) el.remove(); live = new Set(); },
  };
}
