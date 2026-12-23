// How one page goes over into the next. The new page is there at once and can be pressed; what it takes the place of is
// a copy that goes on its way over it: what was chosen flies to where it is kept, and the rest falls away. A picture that
// fills the window (the chart, a cove) comes up over the page before it, and a fight comes up out of the chart.
//
//   const page = useTurning(kind, pace)   // on the page's outermost element: <div ref={page}>
//
// - `kind`: "open" for a page on the sea, whose pieces go one by one; "covered" for one with a picture of its own.
// - `pace`: how long the moves take (pace.ts); 0 for none.
//
// A page says what is chosen by a press on a `.deal-card` or a `.thing`, and `chosenGoes` says where such a thing goes.

import type { RefObject } from "react";
import { useLayoutEffect, useRef } from "react";
import { nightOver } from "./asleep.ts";
import { bump, takeAway } from "./taken.ts";

export type PageForm = "open" | "covered";
type Spot = { readonly x: number; readonly y: number };

/** How long the parts of a page take, in ms at the plain speed: what is chosen, what falls away, a picture coming over a page or going off one, a night slept through, and the last page over the last fight. */
export const TURNS = { flies: 620, falls: 260, comes: 380, goes: 420, waits: 260, sleeps: 900, ends: 900 } as const;

const PIECES = ".shore-head, .shore-foot, .shore-side, .deal > *, .things > *, .setting-out > *, .shore-main > *:not(.deal, .things, .setting-out)";
const CHOICES = ".deal-card, .thing";
/** What a reader of the page finds a thing by: a copy has none of it. */
const NAMES = ["data-region", "data-zone", "data-control", "data-setting", "data-action-key", "data-action-name", "data-action-label", "data-move-on", "data-opens", "data-offer", "data-card-uid", "data-card-zone", "data-drop", "data-value-of", "data-stop", "data-words", "id", "role", "aria-label", "tabindex"];

const moves = (el: Element | null): el is HTMLElement => el instanceof HTMLElement && typeof el.animate === "function";

export function copyOf(el: HTMLElement): HTMLElement {
  const copy = el.cloneNode(true) as HTMLElement;
  // The run bar is the next page's too, with what changed on it.
  copy.querySelector('[data-region="run-bar"]')?.remove();
  for (const x of [copy, ...copy.querySelectorAll("*")]) for (const name of NAMES) x.removeAttribute(name);
  // A copy of a painted canvas is blank.
  const from = el.querySelectorAll("canvas");
  copy.querySelectorAll("canvas").forEach((c, i) => { if (from[i]!.width > 0) c.getContext("2d")?.drawImage(from[i]!, 0, 0); });
  copy.setAttribute("aria-hidden", "true");
  copy.setAttribute("data-leaving", "");
  copy.inert = true;
  copy.style.pointerEvents = "none";
  return copy;
}

/** Sends a thing `x`, `y` px on its way: it comes up toward you first, and is small as it gets there. */
export const fly = (thing: HTMLElement, x: number, y: number, ms: number, small = 0.1): Animation =>
  thing.animate(
    [
      { translate: "0 0", scale: 1, opacity: 1, easing: "cubic-bezier(0.2, 0.8, 0.4, 1)" },
      { translate: "0 -26px", scale: 1.07, opacity: 1, offset: 0.24, easing: "cubic-bezier(0.6, 0, 0.8, 0.4)" },
      { translate: `${x}px ${y}px`, scale: small, opacity: 1, offset: 0.92 },
      { translate: `${x}px ${y}px`, scale: small * 0.4, opacity: 0 },
    ],
    { duration: ms, fill: "both" },
  );

/** Where an element's middle is, in the px `inside` is laid out in. */
export function middle(el: Element, inside: HTMLElement): Spot {
  const a = inside.getBoundingClientRect(), r = el.getBoundingClientRect(), k = inside.offsetWidth === 0 ? 1 : a.width / inside.offsetWidth;
  return { x: (r.left + r.width / 2 - a.left) / k, y: (r.top + r.height / 2 - a.top) / k };
}

const landing = (thing: Element): Element | null => document.querySelector(thing.matches(".thing") ? '[data-region="run-bar"] [data-region="relics"], [data-value-of="deck"]' : '[data-value-of="deck"]');

/** The deck's or the relics' place on the run bar; or, for a page that says so (`data-goes`, "x y" in its own px), the lantern in Pip's hand. */
function chosenGoes(thing: Element, page: HTMLElement): Spot | null {
  const said = page.dataset["goes"]?.split(" ").map(Number);
  if (said !== undefined) return { x: said[0]!, y: said[1]! };
  const at = landing(thing);
  return at === null ? null : middle(at, page);
}

/** A copy of `el` over `home` that thins to nothing in `ms`, for a layer that is gone at once. */
export function fadeAway(el: HTMLElement, home: Element, ms: number): void {
  if (!moves(el)) return;
  const copy = copyOf(el);
  copy.style.zIndex = "3";
  home.append(copy);
  void copy.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, easing: "ease-in-out", fill: "forwards" }).finished.then(() => copy.remove(), () => copy.remove());
}

/** Whether a night went by on it: the light goes down before the next page comes. */
const sleptIn = (page: HTMLElement): boolean => page.dataset["slept"] !== undefined;

let left: { readonly copy: HTMLElement; readonly form: PageForm; readonly pace: number } | null = null;

/** The page `el` is about to be taken off: a copy of it stands in its place until the next page is there. */
function leave(el: HTMLElement, form: PageForm, pace: number): void {
  const home = el.parentElement;
  if (pace === 0 || home === null || !moves(el)) return;
  left?.copy.remove();
  const copy = copyOf(el);
  copy.style.zIndex = "3";
  home.append(copy);
  left = { copy, form, pace };
  // Every part of the next page is in place by then, in the same drawing.
  queueMicrotask(() => { if (left?.copy === copy) go(null); });
}

/** Sends the page left behind on its way. `under`: the next one, where that is a picture that comes up over it. */
function go(under: HTMLElement | null): void {
  if (left === null) return;
  const { copy, form, pace } = left, ends: Animation[] = [];
  left = null;
  if (form === "covered") {
    if (under !== null) {
      copy.style.zIndex = "0";
      copy.parentElement?.prepend(copy);
      const slept = sleptIn(copy) ? TURNS.sleeps * pace : 0;
      if (slept > 0) ends.push(nightOver(copy, slept, "left"));
      ends.push(copy.animate([{ opacity: 1 }, { opacity: 1 }], { duration: slept + TURNS.comes * pace }));
    } else ends.push(copy.animate([{ opacity: 1, scale: 1 }, { opacity: 0, scale: 1.1 }], { duration: TURNS.goes * pace, easing: "ease-in", fill: "forwards" }));
  } else {
    const thing = [...copy.querySelectorAll("[data-chosen]")].at(-1) ?? null;
    for (const piece of copy.querySelectorAll(PIECES)) {
      if (!moves(piece)) continue;
      const to = thing !== null && piece.contains(thing) ? chosenGoes(thing, copy) : null;
      if (to === null) {
        const drops = piece.matches(".deal > *, .things > *");
        ends.push(piece.animate([{ opacity: 1, translate: "0 0" }, { opacity: 0, translate: drops ? "0 60px" : "0 0" }], { duration: TURNS.falls * pace, easing: "ease-in", fill: "both" }));
        continue;
      }
      // A thing goes, and what was said of it stays behind.
      const words = piece.querySelector(".thing-words"), from = middle(piece.querySelector(".thing-picture") ?? thing!, copy), x = to.x - from.x, y = to.y - from.y;
      // One card of a pile goes: those under it stay behind with the rest.
      for (const more of piece.querySelectorAll(".under, .count")) if (moves(more)) ends.push(more.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120 * pace, fill: "both" }));
      if (moves(words)) ends.push(words.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160 * pace, fill: "both" }));
      piece.style.zIndex = "1";
      const way = fly(piece, x, y, TURNS.flies * pace);
      ends.push(way);
      if (copy.dataset["goes"] === undefined) void way.finished.then(() => bump(landing(thing!), pace), () => {});
    }
  }
  void Promise.allSettled(ends.map((a) => a.finished)).then(() => copy.remove());
}

export function useTurning(form: PageForm, pace: number): RefObject<HTMLDivElement | null> {
  const page = useRef<HTMLDivElement>(null), now = useRef({ form, pace });
  now.current = { form, pace };
  useLayoutEffect(() => {
    const el = page.current;
    if (el === null) return;
    const { form: into, pace: takes } = now.current;
    const last = el.dataset["region"] === "ending";
    if (into === "covered" && takes > 0 && moves(el) && (left !== null || last)) {
      const waits = left === null ? 0 : sleptIn(left.copy) ? TURNS.sleeps : left.form === "open" && left.copy.querySelector("[data-chosen]") !== null ? TURNS.waits : 0;
      go(el);
      el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: (last ? TURNS.ends : TURNS.comes) * takes, delay: waits * takes, easing: "ease-out", fill: "backwards" });
      // A page that is not to be seen yet takes no press: a second one, meant for the last page, sailed on from this one.
      if (waits > 0) {
        el.style.pointerEvents = "none";
        const seen = (): void => { el.style.pointerEvents = ""; };
        void el.animate([{ visibility: "visible" }, { visibility: "visible" }], { duration: waits * takes }).finished.then(seen, seen);
      }
    }
    // The pointer lies where the last page left it: what comes up under it is not pointed at until it moves. After a fight
    // it lay on one prize of three, and the others stood dimmed (filmed 2026-12-23).
    el.dataset["unmoved"] = "";
    const moved = (e: PointerEvent) => {
      if (e.movementX === 0 && e.movementY === 0) return;
      delete el.dataset["unmoved"];
      el.removeEventListener("pointermove", moved);
    };
    el.addEventListener("pointermove", moved);
    const pressed = (e: Event) => {
      if (!(e.target instanceof Element)) return;
      if (now.current.form === "covered") {
        const by = e.target.closest('[data-move-on="take"], [data-at-once]') !== null ? el.querySelector("[data-picked]") ?? e.target : e.target, done = e.target.closest("[data-action-key]");
        if (done?.matches('[data-control="rest"]') === true) el.dataset["slept"] = "";
        if (done?.matches('[data-control="bed"]') === true && now.current.pace > 0 && moves(el)) nightOver(el, TURNS.sleeps * now.current.pace, "morning");
        if (done != null) takeAway(by.closest("[data-action-key]") ?? by, el, now.current.pace);
        return;
      }
      const thing = e.target.closest(CHOICES);
      // On a phone a thing is picked first and taken by the button under it: that press leaves it chosen.
      if (thing === null && e.target.closest('[data-move-on="take"]') !== null) return;
      for (const was of el.querySelectorAll("[data-chosen]")) was.removeAttribute("data-chosen");
      thing?.setAttribute("data-chosen", "");
    };
    el.addEventListener("click", pressed, true);
    return () => {
      el.removeEventListener("click", pressed, true);
      el.removeEventListener("pointermove", moved);
      leave(el, now.current.form, now.current.pace);
    };
  }, []);
  return page;
}
