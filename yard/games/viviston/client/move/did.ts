// What a press has taken or paid for is said at once on the very place that was pressed, and that place takes no other press until what stands there now has been seen.
// Reported 2026-12-24: two wrecks had the same part, the second one's came to stand where the first one's had been, its button said the same words, and a second click took it too.
// Every other place takes a press at once: nothing is slowed down for whoever wants the next thing.

import { shutsPlaces } from "../../../../packages/shell/src/ui/click.ts";
import type { Observation } from "../../rules/observe.ts";
import { comesStill } from "../settled.ts";
import { DID } from "../words.ts";

/** So long, in ms, what stands there now has been on the screen before the place takes a press again. A second click comes 100 to 600 ms after the first. */
export const SEEN = 800;
/** Whatever the page waits for, it is not longer than this: until the run has it, and then until its page is there. */
const MOST = { unsent: 4000, sent: 12000 } as const;
/** So far round the spot that was pressed, in px, it is the same place, and from so far on a press is a pull. */
const ROUND = 24, PULLS = 9;

type Spot = { readonly x: number; readonly y: number };
type Box = Pick<DOMRect, "left" | "top" | "right" | "bottom">;
/** The place where something was done last. `box`: the thing that was pressed; `key`: a key pressed it. */
export type Shut = { readonly spot: Spot; readonly box: Box | null; readonly byKey: boolean; readonly since: number; /** The run has it. */ readonly sent: boolean; /** The last picture in which the new page did not stand there yet. */ readonly drawn: number };

export const isShut = (s: Shut, at: number): boolean => at - s.since < (s.sent ? MOST.sent : MOST.unsent) && (!s.sent || at - s.drawn < SEEN);
export const covers = ({ spot, box }: Pick<Shut, "spot" | "box">, { x, y }: Spot): boolean => Math.hypot(x - spot.x, y - spot.y) <= ROUND || (box !== null && x >= box.left && x <= box.right && y >= box.top && y <= box.bottom);

/** The word for what a press on this has done, in the page it was pressed on; null where nothing is taken or paid for yet, or the thing itself says it. */
export function wordOf(key: string, { page, racks }: Pick<Observation, "page" | "racks">): string | null {
  const [verb = "", nth] = key.split(":");
  if ("ask" in page) switch (verb) {
    // Where no cubicle is free it is asked first what is cut loose for it.
    case "graft": return page.ask === "wrecks" && !page.graft.overboard ? DID.taken : null;
    case "eat": return DID.eaten;
    case "strip": return DID.stripped;
    case "take": return page.ask !== "parts" || page.take.overboard ? null : page.from === "grow" ? DID.grown : DID.taken;
    case "arm": return DID.grown;
    case "yes": return DID.aboard;
    case "way": return DID.better;
    case "over": return DID.loose;
    case "home": return page.ask !== "home" ? null : page.into !== undefined ? DID.used : page.days !== undefined ? DID.sent : DID.left;
    default: return null;
  }
  if (page.at === "quiet") return verb === "heal" ? DID.done : null;
  if (page.at !== "port" || verb !== "deal") return null;
  const deal = page.deals.find((d) => d.key === key || d.key === nth);
  switch (deal?.goods.kind) {
    case "person": return DID.hired;
    case "blood": return DID.taken;
    case "part": return racks.free + deal.price > 0 ? DID.taken : null;
    default: return null;
  }
}

/** The press that was made last: when, and when the page heard of it, which may have stood still between the two. `says`: where a word can stand for it, in letters so large; a pull has none, for one sees the thing go. */
type Press = { readonly at: number; readonly heard: number; readonly spot: Spot; readonly box: Box | null; readonly byKey: boolean; readonly pull: boolean; readonly says: { readonly x: number; readonly y: number; readonly wide: number; readonly font: string } | null };
/** `now`: where something was done last. It is kept once it is open again: a press may have been made before that, and the page may hear of it only then. */
let last: Press | null = null, down: Spot | null = null, now: (Shut & { readonly key: string; readonly passes: boolean }) | null = null, plate: HTMLElement | null = null, walked = false;
/** A press answers for what the run does so long after the page has heard it. */
const ANSWERS = 4000;

/** The page of what was done is not there yet: it is on its way, its hands are, or a step still plays. */
const plays = (): boolean => document.querySelector('[data-busy="true"]') !== null, comes = (): boolean => comesStill() || plays() || document.querySelector(".hf-hold[data-coming]") !== null;

function pressOf(on: Element | null, spot: Spot, byKey: boolean, at: number): Press {
  const heard = performance.now(), thing = on?.closest<HTMLElement>("button, .hf-thing-at, .hf-goes > [data-press]") ?? null; if (thing === null) return { at, heard, spot, box: null, byKey, pull: false, says: null };
  const name = thing.matches(".hf-press") ? thing : (thing.querySelector<HTMLElement>(".hf-press") ?? thing.querySelector<HTMLElement>(".hf-named") ?? thing), r = name.getBoundingClientRect(), { fontSize, fontFamily } = getComputedStyle(name), k = name.offsetHeight > 0 ? r.height / name.offsetHeight : 1;
  return { at, heard, spot, box: thing.getBoundingClientRect(), byKey, pull: false, says: { x: r.left + r.width / 2, y: r.top + r.height / 2, wide: r.width, font: `700 ${(parseFloat(fontSize) * k).toFixed(1)}px/1.1 ${fontFamily}` } };
}

const unsaid = (): void => { plate?.remove(); plate = null; }, opens = (): void => { now = null; unsaid(); };
/** `nth`: the picture since the run has it. The first draws the new page, and by the second it stands on the screen. */
function look(mine: NonNullable<typeof now>, nth = 0): void {
  if (now?.key !== mine.key || now.since !== mine.since) return;
  const at = performance.now(), next = now.sent ? nth + 1 : 0; if (next <= 2 || comes()) now = { ...now, drawn: at };
  if (isShut(now, at)) requestAnimationFrame(() => look(mine, next)); else unsaid();
}
/** It is done here, and the run may not have it yet: her hand closes first. */
export function does(key: string, before: Pick<Observation, "page" | "racks">, sent = false, passes = false): void {
  const at = performance.now(); if (now !== null && now.key === key && !now.sent && isShut(now, at)) { now = { ...now, sent, drawn: at, passes }; return; }
  if (last === null || at - last.heard > ANSWERS) return;
  unsaid(); const word = wordOf(key, before), mine = (now = { key, spot: last.spot, box: last.box, byKey: last.byKey, since: at, sent, drawn: at, passes }), { says } = last; walked = false;
  if (word !== null && says !== null) { plate = Object.assign(document.createElement("span"), { className: "hf-press hf-did", textContent: word }); plate.style.cssText = `left:${says.x}px;top:${says.y}px;min-width:${says.wide.toFixed(0)}px;font:${says.font}`; plate.ariaHidden = "true"; document.body.append(plate); }
  last = null; requestAnimationFrame(() => look(mine));
}
/** The run has it. `passes`: what plays for it is hurried by a press, wherever that is: the way she sails, and the end of a fight. */
export const done = (key: string, before: Pick<Observation, "page" | "racks">, passes: boolean): void => { if (typeof document !== "undefined") does(key, before, true, passes); };

const undoes = (e: Event): boolean => e.target instanceof Element && e.target.closest('[data-control="undo"]') !== null;
/** Listens from here on, before anything else does. */
export function watches(): void {
  shutsPlaces((at, spot) => now !== null && isShut(now, at) && (spot === null || covers(now, spot)));
  addEventListener("pointerdown", (e) => { down = { x: e.clientX, y: e.clientY }; }, true);
  addEventListener("pointerup", (e) => { if (down !== null && Math.hypot(e.clientX - down.x, e.clientY - down.y) >= PULLS) last = { at: e.timeStamp, heard: performance.now(), spot: { x: e.clientX, y: e.clientY }, box: null, byKey: false, pull: true, says: null }; }, true);
  addEventListener("keydown", (e) => {
    const press = e.key === "Enter" || e.key === " ";
    // A key that is held down is one press.
    if (press && e.repeat && e.target instanceof Element && e.target.closest(".hf button") !== null) { e.preventDefault(); e.stopImmediatePropagation(); } else if (!press) walked = true;
  }, true);
  addEventListener("click", (e) => {
    // When it was made, and not when a page that stood still for a while hears of it.
    const at = e.timeStamp, byKey = e.detail === 0 && e.isTrusted, spot = { x: e.clientX, y: e.clientY };
    if (undoes(e)) return opens();
    if (now !== null && isShut(now, at) && !(now.passes && plays()) && (byKey ? now.byKey && !walked : covers(now, spot))) { e.preventDefault(); e.stopImmediatePropagation(); return; }
    // The click that ends a pull is none of its own.
    if (last?.pull === true && at - last.at < 60) return;
    last = pressOf(e.target instanceof Element ? e.target : null, spot, byKey, at);
  }, true);
}
