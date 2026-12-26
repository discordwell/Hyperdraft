// What opens by a card: on a word its meaning, past the card's edge, by the pointer or a tap; off the words the card's three
// steps beside it, where it has some; by the keys, or by a finger that rests on the card, all of its words at once with them. One pair of ears for the whole page, for the cards are drawn
// in many places and some of them without React. What opens is only looked at: no press ever lands on it.

import type { Moment } from "./moment.ts";
import { meaning } from "./said.tsx";
import { lastBy, uses } from "./by.ts";
import { cloth } from "../ink/cloth.ts";
import { CSS } from "./css.ts";
import { steps } from "./play.ts";
import { Finger } from "./finger.ts";
import { Shelf } from "./put.ts";
import type { Box } from "./where.ts";
import { NEAR, beside, onPicture, past } from "./where.ts";

/** Milliseconds a pointer rests on a word before it speaks, and is away before it falls silent; and a finger on a card. */
const REST = 140, AWAY = 160, HOLD = 400;
/** The same before a card shows its steps: longer, so that a pointer on its way past opens nothing. */
const DWELL = 260;
/** What a finger or the keys can be on that has words, or a press of its own. */
const ACTS = "button, a[href], [role=button], [data-control]";
/** What a word stands on. */
const CARD = ".hff-tell, [data-card], button";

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

/** Something that opens: over one word, or beside one card. */
class Opens {
  /** What it stands by; null: it is shut. */
  at: Element | null = null;
  /** Made as it first opens: the build loads this file where there is no page. */
  private el: HTMLElement | null = null;
  private wait: ReturnType<typeof setTimeout> | undefined;
  later(ms: number, f: () => void): void { clearTimeout(this.wait); this.wait = setTimeout(f, ms); }
  stay(): void { clearTimeout(this.wait); }
  shut(): void {
    this.stay();
    this.at?.removeAttribute("data-open");
    this.at = null;
    this.el?.remove();
  }
  open(at: Element, inside: readonly (Node | null)[], place: (el: HTMLElement, page: { readonly w: number; readonly h: number }) => { readonly x: number; readonly y: number }): void {
    const all = inside.filter((x) => x !== null);
    this.shut();
    if (all.length === 0 || !at.isConnected) return;
    const el = (this.el ??= make("div", "hs-open"));
    el.setAttribute("role", "tooltip");
    el.replaceChildren(...all);
    document.body.append(el);
    this.at = at;
    delete el.dataset["lies"]; el.style.maxWidth = "";
    const p = place(el, { w: innerWidth, h: innerHeight });
    el.style.left = `${p.x}px`; el.style.top = `${p.y}px`;
  }
}
const word = new Opens(), card = new Opens(), both = [word, card] as const;
/** Nothing is read while something is pulled: what a resting finger has opened shuts. */
export const shut = (): void => { for (const x of both) x.shut(); };

const openWord = (el: HTMLElement): void => {
  // One at a time: on a word its meaning, off it again the steps of its card.
  card.shut();
  // A word that is broken over two lines is two boxes, and the first of them is where it begins.
  const on = el.closest(CARD), box = (x: Element | null | undefined): DOMRect | null => x?.getBoundingClientRect() ?? null;
  const own = el.closest("[data-card]:not(.hf-wide)"), under = box(own?.querySelector(".hf-words")), edge = box(on), sheet = box(own);
  // The card's own picture is all that lies over its words; in the new look that is her hand under them, in a list and in what is held out.
  const told = box(on?.querySelector(".hf-hold-told")), pic = sheet !== null && under !== null ? { left: sheet.left, right: sheet.right, top: sheet.top, bottom: under.top } : told !== null && edge !== null ? { left: edge.left, right: edge.right, top: told.bottom, bottom: edge.bottom } : box(on?.querySelector(".hf-organ, .lk-shows"));
  word.open(el, [means(el.dataset["word"] ?? "", nowOf(el))], (it, page) => {
    const at = el.getClientRects()[0] ?? el.getBoundingClientRect(), read = readBeside(on ?? el);
    const lay = () => past(at, edge, it.offsetWidth, it.offsetHeight, page, read, pic, [...el.getClientRects()]), broad = lay();
    if (pic === null || (broad.covers === 0 && broad.far <= NEAR)) return broad;
    // As narrow as the card it finds room on the card's picture, between its neighbours.
    it.style.maxWidth = `${Math.max(180, pic.right - pic.left)}px`;
    const slim = lay();
    if (slim.covers < broad.covers || (slim.covers === broad.covers && slim.far < broad.far)) return slim;
    it.style.maxWidth = "";
    return broad;
  });
  if (word.at === el) el.dataset["open"] = "";
};
/** The steps of the one card in here; null: it has none, or they are on the page beside it already. In the new look there are none, for its words and icons say it whole (asked for so, 2026-12-23). */
const stepsIn = (el: Element): HTMLElement | null => {
  if (document.documentElement.dataset["look"] === "new") return null;
  const [it, more] = el.matches("[data-card]") ? [el] : el.querySelectorAll("[data-card]");
  if (!(it instanceof HTMLElement) || more !== undefined || it.closest("figure")?.querySelector(".hs-steps") != null) return null;
  const { card: id = "", way } = it.dataset;
  return shelf().put(steps(id, way === "own" || way === "metal" ? way : null));
};
let made: Shelf | null = null;
const shelf = (): Shelf => (made ??= new Shelf());
/** Somebody who is shown whole takes less room than the place they stand in: what is left beside them is free. */
function bodyOf(el: Element): Box {
  const whole = el.matches(".hf-whole") ? el : el.querySelector(".hf-whole"), r = (whole ?? el).getBoundingClientRect(), img = whole?.querySelector("img");
  if (img == null || img.naturalWidth === 0) return r;
  // As the page fits it in: by its feet, in the middle.
  const k = Math.min(r.width / img.naturalWidth, r.height / img.naturalHeight), w = img.naturalWidth * k, mid = (r.left + r.right) / 2;
  return { left: mid - w / 2, right: mid + w / 2, top: r.bottom - img.naturalHeight * k, bottom: r.bottom };
}
/** What is looked at, read or pressed on the page beside this card: the other cards, whoever is shown whole, what can be pressed, and all words. */
function readBeside(el: Element): readonly Box[] {
  // What is only just coming in is not seen yet, and will be read all the same.
  const coming = document.getAnimations().flatMap((a) => (a.effect instanceof KeyframeEffect && a.effect.target !== null && a.playState === "running" && Number.isFinite(a.effect.getComputedTiming().endTime) ? [a.effect.target] : []));
  const all: Box[] = [], seen = (x: Element): boolean => x.checkVisibility?.({ opacityProperty: true, visibilityProperty: true }) !== false || (x.checkVisibility({ visibilityProperty: true }) && coming.some((c) => c.contains(x)));
  for (const x of document.querySelectorAll("[data-card]")) if (!x.contains(el) && !el.contains(x) && seen(x)) all.push(bodyOf(x));
  // Not over what somebody is about to press (asked for so, 2026-12-23).
  for (const x of document.querySelectorAll(ACTS)) if (!x.contains(el) && !el.contains(x) && x.closest("[data-card]") === null && seen(x)) all.push(x.getBoundingClientRect());
  const texts = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT), range = document.createRange();
  for (let n = texts.nextNode(); n !== null; n = texts.nextNode()) {
    const by = n.parentElement, card = by?.closest("[data-card]") ?? null;
    if (by === null || n.nodeValue?.trim() === "" || by.closest(".hs-open, script, style") !== null || !seen(by)) continue;
    // The whole of a card is in already; of somebody only their body is, and their words stand under it.
    if (card !== null && card !== el && card.querySelector(".hf-whole") === null) continue;
    range.selectNodeContents(n);
    const r = range.getBoundingClientRect();
    if (r.width > 0 && r.bottom > 0 && r.top < innerHeight) all.push(r);
  }
  return all;
}
const openCard = (el: Element, words: boolean): void => card.open(el, [...(words ? wordsOn(el).map((w) => means(w, nowOf(el))) : []), stepsIn(el)], (it, page) => {
  const pic = words ? null : el.querySelector(".hf-organ")?.getBoundingClientRect(), on = pic == null ? null : onPicture(pic, it.offsetWidth, it.offsetHeight, page);
  if (on !== null) return on;
  // A small card has a large one beside it while it is pointed at.
  const id = el.closest<HTMLElement>("[data-card]")?.dataset["card"] ?? el.querySelector<HTMLElement>("[data-card]")?.dataset["card"], large = el.closest(".hf-onher") === null && id !== undefined ? document.querySelector(`.hf-onher [data-card="${id}"]`)?.getBoundingClientRect() ?? null : null;
  const at = bodyOf(el), read = readBeside(el), lay = () => beside(at, it.offsetWidth, it.offsetHeight, page, large, read, el.querySelector(".hf-whole") !== null), wide = lay();
  if (wide.covers === 0) return wide;
  // Its steps one under the other are narrow enough for the gap beside a card or somebody's legs.
  it.dataset["lies"] = "down";
  const tall = lay();
  if (tall.covers < wide.covers && it.offsetHeight <= page.h - 16) return tall;
  delete it.dataset["lies"];
  return wide;
});
const over = (e: Event, css: string): HTMLElement | null => (e.target instanceof Element ? e.target.closest<HTMLElement>(css) : null);

let up = false;
/** Puts the ears on the page, once. */
export function listen(): void {
  if (up) return;
  up = true;
  document.head.append(Object.assign(document.createElement("style"), { id: "hs-css", textContent: cloth(CSS) }));
  const on = <K extends keyof WindowEventMap>(type: K, f: (e: WindowEventMap[K]) => void): void => addEventListener(type, f, { capture: true, passive: true });
  let down = { x: 0, y: 0 }, still = false;
  const finger = new Finger(HOLD);
  const pointed = (e: Event): void => {
    for (const [it, el, open, rest] of [[word, over(e, "[data-word]"), openWord, REST], [card, over(e, "[data-card]"), (at: HTMLElement) => { if (word.at === null) openCard(at, false); }, DWELL]] as const) {
      if (el === null) it.later(it.at === null ? 0 : AWAY, () => it.shut()); else if (el === it.at) it.stay(); else it.later(rest, () => open(el));
    }
  };
  // What comes under a mouse that has pressed and has not moved since is not pointed at.
  on("pointerover", (e) => { if (e.pointerType === "mouse" && !still) pointed(e); });
  on("pointermove", (e) => {
    if (e.pointerType === "mouse") {
      uses("mouse");
      if (still && e.buttons === 0 && Math.hypot(e.clientX - down.x, e.clientY - down.y) > 4) { still = false; pointed(e); }
    // A finger that begins to pull shuts what it has opened by resting (asked for so, 2026-12-23).
    } else if (Math.hypot(e.clientX - down.x, e.clientY - down.y) > 10) { finger.leaves(); shut(); }
  });
  on("pointerdown", (e) => {
    shut();
    uses(e.pointerType === "mouse" ? "mouse" : "finger");
    down = { x: e.clientX, y: e.clientY };
    still = e.pointerType === "mouse";
    const on = still || !(e.target instanceof Element) ? null : e.target.closest(ACTS);
    // A tap on a card is the card's: its words open when the finger stays.
    finger.lands(e.timeStamp, performance.now(), on !== null && (wordsOn(on).length > 0 || stepsIn(on) !== null) ? { open: () => openCard(on, true), shut: () => card.shut() } : null);
  });
  on("pointerup", (e) => { if (e.pointerType !== "mouse") finger.lifts(e.timeStamp); });
  on("pointercancel", () => finger.leaves());
  addEventListener("click", (e) => {
    // The finger that opened the words did not mean to press.
    if (finger.read()) { e.stopPropagation(); e.preventDefault(); return; }
    const el = over(e, "[data-word]");
    if (el !== null && lastBy() === "finger" && el.closest(ACTS) === null) openWord(el);
  }, { capture: true });
  on("keydown", (e) => {
    uses("keys");
    // Words on a card that is not a press can be reached by themselves.
    if (e.key === "Tab") for (const el of document.querySelectorAll<HTMLElement>("[data-word]")) if (el.closest(ACTS) === null) el.tabIndex = 0;
    if (e.key === "Escape") shut();
  });
  on("focusin", (e) => {
    const el = e.target;
    // What is opened over the page has the focus as a whole, by the key that opened it: it is no card, and nobody asked for all its words at once.
    if (!(el instanceof HTMLElement) || !el.matches(":focus-visible") || el.matches("[role=dialog]")) return;
    // The page may still be being drawn as it gives something the focus.
    if (el.dataset["word"] !== undefined) word.later(0, () => openWord(el)); else card.later(0, () => openCard(el, true));
  });
  on("focusout", () => { if (lastBy() === "keys") shut(); });
  on("scroll", shut);
  on("resize", shut);
  // Its card is gone from the page: so is what stood beside it.
  new MutationObserver(() => { for (const x of both) if (x.at !== null && !x.at.isConnected) x.shut(); }).observe(document.body, { childList: true, subtree: true });
}
