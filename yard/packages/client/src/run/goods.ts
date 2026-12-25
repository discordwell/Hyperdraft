// What a day off's page has to offer is laid out as he looks in, the first time that day: each thing comes to its place,
// one after another. What takes his press stands there from the page's first frame, and only what is drawn in it is on its
// way; a press meanwhile has everything lie there at once.

import { useLayoutEffect } from "react";
import { sound } from "../audio/door.ts";
import { paced } from "../shared/app/pace.ts";

/** A thing on its way: from where (a transform), when it sets out and how long it takes, in ms at Normal from the page's first frame. */
export type Good = { readonly el: Element; readonly from: string; readonly at: number; readonly ms: number };

/** When the first of his cards leaves his deck in the study, in ms at Normal from the page's first frame. */
export const DEALT = 160;

/** The visit whose goods were laid out last: which page, of which run, on which day. */
let lies = "";

/** Every part of `el` that is drawn: what only holds others gives way to them. */
export const drawn = (el: Element): readonly Element[] => (getComputedStyle(el).display === "contents" ? [...el.children].flatMap(drawn) : [el]);

/** `visit`: whose goods these are; null for a page whose day is taken already. `goods` finds them on `page`, as they stand. */
export function useGoods(page: { readonly current: HTMLElement | null }, visit: string | null, goods: (page: HTMLElement) => readonly Good[]): void {
  useLayoutEffect(() => {
    const el = page.current;
    if (el === null || visit === null || lies === visit) return;
    lies = visit;
    if (paced(1) === 0) return;
    const all = goods(el);
    if (all.length === 0) return;
    el.dataset["laying"] = "true";
    // Nothing of a thing is seen before it sets out.
    const ways = all.map((g) => g.el.animate([{ transform: g.from, opacity: 0 }, { opacity: 1, offset: 0.02 }, { transform: "none" }], { duration: paced(g.ms), delay: paced(g.at), easing: "cubic-bezier(0.16, 0.8, 0.3, 1)", fill: "backwards" }));
    const lands = all.map((g) => g.at + g.ms);
    for (const at of new Set([Math.min(...lands), Math.max(...lands)])) sound("laid", { inMs: paced(at) });
    const press = (): void => ways.forEach((w) => w.finish());
    const over = (): void => {
      delete el.dataset["laying"];
      // How much lies below its foot can be read now (shared/ui/ScrollMore.tsx).
      el.dispatchEvent(new Event("scroll"));
      window.removeEventListener("pointerdown", press, true);
      window.removeEventListener("keydown", press, true);
    };
    window.addEventListener("pointerdown", press, true);
    window.addEventListener("keydown", press, true);
    void Promise.allSettled(ways.map((w) => w.finished)).then(over);
    return over;
  }, [visit]);
}
