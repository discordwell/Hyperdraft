// What the player pressed last, and where it lay: what comes of a press starts from there, though its page is gone by then.

import { onTheWay } from "../../../../packages/shell/src/app/keys.ts";

export type Spot = { readonly x: number; readonly y: number };
export type Pressed = {
  readonly when: number;
  readonly undo: boolean;
  /** The page it was on, and where that lay. */
  readonly page: { readonly el: HTMLElement; readonly at: DOMRect } | null;
  /** Where on the page things come out of it: the ship it was cut from, or the thing itself. */
  readonly source: DOMRect;
  /** The picture on what was pressed, where it has one. */
  readonly thing: Lay | null;
  /** Each card that lay on the page, by its id. The one pressed goes before others of its kind. */
  readonly cards: ReadonlyMap<string, Lay>;
};
/** A card, or somebody's picture: its size on the page, its place in the window, and that of the picture on it. */
export type Lay = { readonly el: HTMLElement; readonly w: number; readonly h: number; readonly at: DOMRect; readonly pic: DOMRect };
const lay = (el: HTMLElement): Lay => ({ el, w: el.offsetWidth, h: el.offsetHeight, at: el.getBoundingClientRect(), pic: (el.querySelector(".hf-pic") ?? el).getBoundingClientRect() });

/** So long a press may be answered: whatever changes later has another cause. */
const ANSWERED = 4000;
let last: Pressed | null = null;
const hears = new Set<() => void>();
/** Called as something is pressed, before the page answers. */
export const onPress = (h: () => void): void => void hears.add(h);
export const pressed = (): Pressed | null => (last !== null && performance.now() - last.when < ANSWERED ? last : null);

function remember(on: Element): void {
  const page = on.closest<HTMLElement>(".hf"), cards = new Map<string, Lay>();
  const all = [...on.querySelectorAll<HTMLElement>("[data-card]"), ...(page?.querySelectorAll<HTMLElement>("[data-card]") ?? [])];
  for (const el of all) if (!cards.has(el.dataset["card"]!)) cards.set(el.dataset["card"]!, lay(el));
  const thing = on.querySelector<HTMLElement>(".hf-whole, .hf-figure") ?? on.querySelector<HTMLElement>(".hf-card, .hf-photo");
  const of = on.closest(".hf-wreck")?.querySelector(".hf-held") ?? on;
  last = { when: performance.now(), undo: on.matches('[data-control="undo"]'), page: page === null ? null : { el: page, at: page.getBoundingClientRect() }, source: of.getBoundingClientRect(), thing: thing === null ? null : lay(thing), cards };
}
if (typeof window !== "undefined") {
  window.addEventListener("click", (e) => {
    const on = e.target instanceof Element ? e.target.closest('.hf [data-action-key]:not(:disabled), [data-control="undo"]') : null;
    if (on === null) return;
    for (const h of hears) h();
    remember(on);
  }, true);
  // Undo by its key, and the way forward again, have no place, and nothing comes out of them.
  window.addEventListener("keydown", (e) => {
    if (!onTheWay(e)) return;
    for (const h of hears) h();
    last = { when: performance.now(), undo: true, page: null, source: new DOMRect(), thing: null, cards: new Map() };
  }, true);
}
