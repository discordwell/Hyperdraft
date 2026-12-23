// What opens over a card: a word's meaning over the word, by the pointer or a tap; by the keys, or by a finger that
// rests on the card, all of its words at once, beside it. One pair of ears for the whole page, for the cards are drawn
// in many places and some of them without React. What opens is only looked at: no press ever lands on it.

import type { Moment } from "./explain.ts";
import { meaning } from "./explain.ts";
import { CSS } from "./css.ts";

/** Milliseconds a pointer rests on a word before it speaks, and is away before it falls silent; and a finger on a card. */
const REST = 140, AWAY = 160, HOLD = 400;
/** What a finger or the keys can be on that has words, or a press of its own. */
const ACTS = "button, a[href], [role=button], [data-control]";

export type By = "mouse" | "finger" | "keys";
let by: By = "mouse";
/** What the player last used. */
export const lastBy = (): By => by;

/** A card that lies in a fight knows the numbers of its words. */
const moments = new WeakMap<Element, Moment>();
export const during = (card: Element, now: Moment): void => void moments.set(card, now);
const nowOf = (el: Element): Moment | undefined => { for (let at: Element | null = el; at !== null; at = at.parentElement) { const it = moments.get(at); if (it !== undefined) return it; } return undefined; };

const make = (tag: string, className: string, ...inside: readonly (string | Node)[]): HTMLElement => { const el = document.createElement(tag); if (className !== "") el.className = className; el.append(...inside); return el; };
/** One word and what it means. */
export function means(word: string, now?: Moment): HTMLElement | null {
  const it = meaning(word, now);
  return it === null ? null : make("span", "hs-means", make("b", "", it.name), it.says, ...it.now.map((line) => make("i", "", line)));
}
/** The words that stand on something, each once. */
export const wordsOn = (el: Element): readonly string[] => [...new Set([...el.querySelectorAll<HTMLElement>("[data-word]")].map((x) => x.dataset["word"] ?? ""))].filter((x) => x !== "");

type Box = { readonly left: number; readonly top: number; readonly right: number; readonly bottom: number };
/** Where something of this size stands beside a thing: over it, under it, or at a side, whole on the page and never on it. */
export function stand(at: Box, w: number, h: number, page: { readonly w: number; readonly h: number }, sides: boolean): { readonly x: number; readonly y: number } {
  const mid = Math.max(8, Math.min(page.w - w - 8, (at.left + at.right - w) / 2)), level = Math.max(8, Math.min(page.h - h - 8, at.top));
  const over = { x: mid, y: at.top - h - 7 }, under = { x: mid, y: at.bottom + 7 }, right = { x: at.right + 10, y: level }, left = { x: at.left - w - 10, y: level };
  const fits = (p: { readonly x: number; readonly y: number }): boolean => p.x >= 8 && p.y >= 8 && p.x + w <= page.w - 8 && p.y + h <= page.h - 8;
  return (sides ? [right, left, over, under] : [over, under, right, left]).find(fits) ?? { x: mid, y: Math.max(8, Math.min(page.h - h - 8, under.y)) };
}

let box: HTMLElement | null = null, anchor: Element | null = null, wait: ReturnType<typeof setTimeout> | undefined;
const shut = (): void => {
  clearTimeout(wait);
  (anchor as HTMLElement | null)?.removeAttribute("data-open");
  anchor = null;
  box?.remove();
};
function open(at: Element, inside: readonly (Node | null)[], sides: boolean): void {
  const all = inside.filter((x) => x !== null);
  shut();
  if (all.length === 0 || !at.isConnected) return;
  box ??= make("div", "hs-open");
  box.setAttribute("role", "tooltip");
  box.replaceChildren(...all);
  document.body.append(box);
  anchor = at;
  if (at instanceof HTMLElement && at.dataset["word"] !== undefined) at.dataset["open"] = "";
  // A word that is broken over two lines is two boxes, and the first of them is where it begins.
  const r = (at.getClientRects()[0] ?? at.getBoundingClientRect()), p = stand(r, box.offsetWidth, box.offsetHeight, { w: innerWidth, h: innerHeight }, sides);
  box.style.left = `${p.x}px`; box.style.top = `${p.y}px`;
}
const openWord = (el: HTMLElement): void => open(el, [means(el.dataset["word"] ?? "", nowOf(el))], false);
const openCard = (el: Element): void => open(el, wordsOn(el).map((w) => means(w, nowOf(el))), true);
const later = (ms: number, f: () => void): void => { clearTimeout(wait); wait = setTimeout(f, ms); };
const wordAt = (e: Event): HTMLElement | null => (e.target instanceof Element ? e.target.closest<HTMLElement>("[data-word]") : null);

let up = false;
/** Puts the ears on the page, once. */
export function listen(): void {
  if (up) return;
  up = true;
  document.head.append(Object.assign(document.createElement("style"), { id: "hs-css", textContent: CSS }));
  const on = <K extends keyof WindowEventMap>(type: K, f: (e: WindowEventMap[K]) => void): void => addEventListener(type, f, { capture: true, passive: true });
  let down = { x: 0, y: 0 }, held = false;
  on("pointerover", (e) => {
    if (e.pointerType !== "mouse") return;
    const el = wordAt(e);
    if (el !== null) { if (el !== anchor) later(REST, () => openWord(el)); else clearTimeout(wait); } else later(anchor === null ? 0 : AWAY, shut);
  });
  on("pointermove", (e) => {
    if (e.pointerType === "mouse") by = "mouse";
    else if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 10) clearTimeout(wait);
  });
  on("pointerdown", (e) => {
    shut();
    held = false;
    by = e.pointerType === "mouse" ? "mouse" : "finger";
    if (e.pointerType === "mouse" || !(e.target instanceof Element)) return;
    down = { x: e.clientX, y: e.clientY };
    const on = e.target.closest(ACTS);
    // A tap on a card is the card's: its words open when the finger stays.
    if (on !== null && wordsOn(on).length > 0) later(HOLD, () => { held = true; openCard(on); });
  });
  on("pointerup", (e) => { if (e.pointerType !== "mouse" && !held) clearTimeout(wait); });
  on("pointercancel", () => clearTimeout(wait));
  addEventListener("click", (e) => {
    // The finger that opened the words did not mean to press.
    if (held) { held = false; e.stopPropagation(); e.preventDefault(); return; }
    const el = wordAt(e);
    if (el !== null && by === "finger" && el.closest(ACTS) === null) openWord(el);
  }, { capture: true });
  on("keydown", (e) => {
    by = "keys";
    // Words on a card that is not a press can be reached by themselves.
    if (e.key === "Tab") for (const el of document.querySelectorAll<HTMLElement>("[data-word]")) if (el.closest(ACTS) === null) el.tabIndex = 0;
    if (e.key === "Escape") shut();
  });
  on("focusin", (e) => {
    if (!(e.target instanceof Element) || !e.target.matches(":focus-visible")) return;
    if (e.target instanceof HTMLElement && e.target.dataset["word"] !== undefined) openWord(e.target); else openCard(e.target);
  });
  on("focusout", () => { if (by === "keys") shut(); });
  on("scroll", shut);
  on("resize", shut);
  // Its card is gone from the page: so is what stood beside it.
  new MutationObserver(() => { if (anchor !== null && !anchor.isConnected) shut(); }).observe(document.body, { childList: true, subtree: true });
}
