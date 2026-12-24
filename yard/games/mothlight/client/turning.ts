// How one page goes over into the next. The new page is there at once and can be pressed; what it takes the place of is
// a copy that goes on its way over it: what was chosen flies to where it is kept, and the rest falls away. A picture that
// fills the window (the chart, a cove) comes over the page before it, and that opens onto the sea again, each in the way
// passages.ts has for it.
//
//   const page = useTurning(kind, pace)   // on the page's outermost element: <div ref={page}>
//
// - `kind`: "open" for a page on the sea, whose pieces go one by one; "covered" for one with a picture of its own.
// - `pace`: how long the moves take (pace.ts); 0 for none.
//
// A page says what is chosen by a press on a `.deal-card` or a `.thing`, and `chosenGoes` says where such a thing goes.
// Nothing is cut (2026-12-23: Set out brightened the whole sea in one frame, the lanterns left behind flared up): what
// goes begins as it stood, dimmed or half come; the dark a page lies on goes by itself, under the page that comes; and a
// press ends all of it.

import type { RefObject } from "react";
import { useLayoutEffect, useRef } from "react";
import { nightOver } from "./asleep.ts";
import { carries, isThere, opens, setsOut, waitsFor, wayOf } from "./passages.ts";
import { useStore } from "../../../packages/shell/src/app/context.tsx";
import { NOTHING } from "../../../packages/shell/src/art/coming.ts";
import { sew } from "./sewn.ts";
import { seatOn } from "./skin/scenes/cove-plan.ts";
import { moved } from "./stall.ts";
import { holds, saidOf } from "./sums.ts";
import { asLamp, bump, lastRelic, pour, takeAway } from "./taken.ts";

export type PageForm = "open" | "covered";
type Spot = { readonly x: number; readonly y: number };

/**
 * How long the parts of a page take, in ms at the plain speed: what is chosen, what falls away, a picture coming over a
 * page or going off one, a night slept through, and the last page over the last fight. A picture `waits` for what is
 * chosen to be on its way, or for a lantern to be in Pip's hand (`hands`), and a card is sewn (`sews`) before it goes:
 * it sets out with the last stitch, and the picture comes up all the way it flies (`beside`; filmed 2026-12-23: the card
 * stood still for a quarter of a second, and the chart cut in).
 * The trading boat that lies `alongside` already is there sooner, and she falls `astern` as she is left. What `rises` is a
 * fight's hand, gone on with from the title.
 */
export const TURNS = { flies: 620, falls: 260, comes: 380, waits: 260, sews: 1080, beside: 600, sleeps: 900, ends: 900, alongside: 240, astern: 520, rises: 460 } as const;

const PIECES = ".title-side, .shore-head, .shore-foot, .shore-side, .deal > *, .things > *, .setting-out > *, .shore-main > *:not(.deal, .things, .setting-out), :is([data-over-sea], [data-sea]) [data-shade], [data-over-sea] > .road-page, :is([data-over-sea], [data-sea]) .road-picture";
const CHOICES = ".deal-card, .thing";
/** What of a page may be half come, dimmed, lifted or lit as it is left, and how that shows. */
const STANDS = `${PIECES}, ${CHOICES}, .shore-page, .deal-face, .thing-picture, .trader-rides, .trader-sways`, LIT = "button:hover, button:focus-visible";
const STOOD = ["opacity", "translate", "transform", "filter"], SET = ["display", "font-family", "font-size", "font-weight", "line-height", "letter-spacing", "text-transform", "color"], INKS = ["color", "background-color", "border-color", "box-shadow"];
/** Words the shell's own sheet dresses by a name that a copy does not have: on the title, the line under Continue ran on beside it as it went. */
const NAMED = "small[data-region]";
/** The pages with no string of lights over them. */
const BARE = '.harbour, .shore-new-run, [data-region="ending"]';
/** What begins a run: the page answers it at once, though a newer build may have to be asked for first (the shell's app/newest.ts). */
const SETS_OUT = '[data-control="start"], [data-control="again"], [data-deal], [data-sets-out]';
/** Longer than the shell takes to begin a run whatever happens. */
const GONE_MS = 4000;
/** What lies over every page of a run, and is not the page's own. */
const OVERS = '[data-region="run-bar"], [data-region="boat"]';
/** What a reader of the page finds a thing by: a copy has none of it. */
const NAMES = ["data-region", "data-zone", "data-control", "data-setting", "data-action-key", "data-action-name", "data-action-label", "data-move-on", "data-opens", "data-offer", "data-card-uid", "data-card-zone", "data-drop", "data-value-of", "data-stop", "data-words", "id", "role", "aria-label", "tabindex"];

/** What a copy of `x` is no longer known by. A picture's own parts find each other by their ids: without, the posts of a cove's boards went out as its page left (filmed 2026-12-23). */
export const unnamed = (x: Element): readonly string[] => (x.closest("svg") === null ? NAMES : NAMES.filter((name) => name !== "id"));

const moves = (el: Element | null): el is HTMLElement => el instanceof HTMLElement && typeof el.animate === "function";

const POSE = ["transform", "translate", "rotate", "scale", "opacity"];
/** What stirs by itself, a lantern on its rope or Pip breathing, stands in a copy as it was: a copy is still (skin/pages.ts), and all of it straightened up in one frame. */
function keepsPose(el: HTMLElement, copy: HTMLElement): void {
  const all = [el, ...el.querySelectorAll("*")], twins = [copy, ...copy.querySelectorAll<HTMLElement>("*")];
  for (const a of el.getAnimations?.({ subtree: true }) ?? []) {
    const { target, pseudoElement } = a.effect as KeyframeEffect, twin = target === null ? undefined : twins[all.indexOf(target)];
    if (!(a instanceof CSSAnimation) || pseudoElement !== null || twin === undefined || a.effect!.getTiming().iterations !== Infinity) continue;
    const now = getComputedStyle(target!);
    for (const k of POSE) twin.style.setProperty(k, now.getPropertyValue(k));
  }
}

export function copyOf(el: HTMLElement): HTMLElement {
  const copy = el.cloneNode(true) as HTMLElement, buttons = el.querySelectorAll("button"), pictures = el.querySelectorAll("img");
  // What had not come to the page comes to no copy of it: nobody sees it there. Regression (measured on the owner's line,
  // 2026-12-24): the title's sea and its Pip, 190 KB, went on coming under the story and had half the line.
  copy.querySelectorAll("img").forEach((img, i) => { if (!pictures[i]!.complete) img.src = NOTHING; });
  keepsPose(el, copy);
  // The shell dims a button that is inert, as all of a copy is.
  copy.querySelectorAll("button").forEach((b, i) => { b.style.opacity = getComputedStyle(buttons[i]!).opacity; });
  for (const [i, b] of copy.querySelectorAll("button").entries()) {
    // Nor does it keep its size without the names it is known by: Continue ran wide over the sea as it went (filmed 2026-12-23).
    const { boxSizing, width, height } = getComputedStyle(buttons[i]!);
    if (width.endsWith("px")) Object.assign(b.style, { boxSizing, width, height });
  }
  // The string of lights and Pip's boat are the next page's too, with what changed on them.
  for (const x of copy.querySelectorAll(OVERS)) x.remove();
  for (const x of [copy, ...copy.querySelectorAll("*")]) for (const name of unnamed(x)) x.removeAttribute(name);
  const rolled = el.querySelectorAll("[data-scrolls]");
  copy.querySelectorAll<HTMLElement>("[data-scrolls]").forEach((x, i) => { x.dataset["rolled"] = `${rolled[i]!.scrollLeft} ${rolled[i]!.scrollTop}`; });
  // A copy of a painted canvas is blank.
  const from = el.querySelectorAll("canvas");
  copy.querySelectorAll("canvas").forEach((c, i) => { if (from[i]!.width > 0) c.getContext("2d")?.drawImage(from[i]!, 0, 0); });
  copy.setAttribute("aria-hidden", "true");
  copy.setAttribute("data-leaving", "");
  copy.inert = true;
  copy.style.pointerEvents = "none";
  return copy;
}

/** Scrolls what scrolls in a copy to where it was: it goes back to its top each time the copy is put in the page (2026-12-23: a phone's shop left from its relics jumped to its cards). */
function rollsTo(copy: HTMLElement): void {
  for (const x of copy.querySelectorAll<HTMLElement>("[data-rolled]")) [x.scrollLeft, x.scrollTop] = x.dataset["rolled"]!.split(" ").map(Number) as [number, number];
}

/** A copy of a page about to go, each part as it stands now: what the pointer dims and lights, it does on the page alone. */
function copyAsItStands(el: HTMLElement): HTMLElement {
  const looks: (readonly (readonly [name: string, value: string])[])[] = [];
  for (const [what, names] of [[STANDS, STOOD], [LIT, [...STOOD, ...INKS]], [NAMED, [...STOOD, ...SET]]] as const)
    for (const x of el.querySelectorAll(what)) {
      const now = getComputedStyle(x);
      x.setAttribute("data-stood", `${looks.length}`);
      looks.push(names.map((k) => [k, now.getPropertyValue(k)]));
    }
  const copy = copyOf(el);
  for (const x of copy.querySelectorAll<HTMLElement>("[data-stood]")) for (const [k, v] of looks[Number(x.dataset["stood"])]!) x.style.setProperty(k, v);
  return copy;
}

/** At which part of its way a thing is where it is kept: what is left of it is its going in. */
export const LANDS = 0.92;
/** Sends a thing `x`, `y` px on its way, `after` ms from now: it comes up toward you first, and is small as it gets there. It `stays` there where that is its place, and else goes in. */
export const fly = (thing: HTMLElement, x: number, y: number, ms: number, small = 0.1, after = 0, stays = false): Animation =>
  thing.animate(
    [
      { translate: "0 0", scale: 1, opacity: 1, easing: "cubic-bezier(0.2, 0.8, 0.4, 1)" },
      { translate: "0 -26px", scale: 1.07, opacity: 1, offset: 0.24, easing: "cubic-bezier(0.6, 0, 0.8, 0.4)" },
      { translate: `${x}px ${y}px`, scale: small, opacity: 1, offset: LANDS },
      { translate: `${x}px ${y}px`, scale: stays ? small : small * 0.4, opacity: stays ? 1 : 0 },
    ],
    { duration: ms, delay: after, fill: "both" },
  );

/** Where an element's middle is, in the px `inside` is laid out in. */
export function middle(el: Element, inside: HTMLElement): Spot {
  const a = inside.getBoundingClientRect(), r = el.getBoundingClientRect(), k = inside.offsetWidth === 0 ? 1 : a.width / inside.offsetWidth;
  return { x: (r.left + r.width / 2 - a.left) / k, y: (r.top + r.height / 2 - a.top) / k };
}

/** The place of a relic just won is the last lamp of the string, and a card's is the deck. */
const landing = (thing: Element): Element | null =>
  (thing.matches(".thing") ? lastRelic() : null) ?? document.querySelector('[data-value-of="deck"]');

/** Where what is chosen goes: the deck's place or the lamp's own. The first lantern went into Pip's hand, and another came on the line by itself (from film, 2026-12-24). */
function chosenGoes(thing: Element, page: HTMLElement): Spot | null {
  const at = landing(thing);
  return at === null ? null : middle(at.querySelector(".lamp-picture") ?? at, page);
}

/** Puts a copy over `home` and thins it to nothing in `ms`. */
function thins(copy: HTMLElement, home: Element, ms: number, after = 0, easing = "ease-in-out"): void {
  home.append(copy);
  void copy.animate([{ opacity: 1 }, { opacity: 0 }], { duration: ms, delay: after, easing, fill: "forwards" }).finished.then(() => copy.remove(), () => copy.remove());
}

/** A copy of `el` over `home` that thins to nothing in `ms`, for a layer that is gone at once: it, or null where nothing moves. */
export function fadeAway(el: HTMLElement, home: Element, ms: number, after = 0, z = "3", easing?: string): HTMLElement | null {
  if (!moves(el)) return null;
  const copy = copyOf(el);
  copy.style.zIndex = z;
  thins(copy, home, ms, after, easing);
  return copy;
}


/** The controls in the corner of a page with no quay: the shell draws them over the page. */
const corner = (): HTMLElement | null => document.querySelector<HTMLElement>('[data-region="page-rules"]');
/** A copy of them from the last press: as the page is left, the shell has taken them off already. */
let cornerStood: HTMLElement | null = null;
function keepCorner(): void {
  const it = corner();
  cornerStood = moves(it) ? copyOf(it) : null;
  if (it === null || cornerStood === null) return;
  cornerStood.classList.add("left-corner");
  const seen = [...it.children].map((x) => getComputedStyle(x).display !== "none");
  [...cornerStood.children].forEach((x, i) => { if (!seen[i]) x.remove(); });
}

/** Whether a night went by on it: the light goes down before the next page comes. */
const sleptIn = (page: HTMLElement): boolean => page.dataset["slept"] !== undefined;

type Left = {
  readonly copy: HTMLElement;
  /** The dark it lay on. */
  readonly dark: HTMLElement | null;
  /** The string of lights and Pip's boat, as they were over a covering page. */
  readonly overs: readonly HTMLElement[];
  readonly form: PageForm;
  readonly pace: number;
  /** No string of lights was over it. */
  readonly bare: boolean;
  /** What was owned as it was left. */
  readonly had: { readonly deck: number | null; readonly relics: number | null };
};
let left: Left | null = null;

const chosenOf = (copy: HTMLElement): Element | null => [...copy.querySelectorAll("[data-chosen]")].at(-1) ?? null;
/** Cards are made better on it. */
const sews = (copy: HTMLElement): boolean => copy.matches(".shore-study");
/** Left of where Pip sits at the bench of this act's cove, on the window: a card that is sewn stands there. */
export function clearOf(copy: HTMLElement): number {
  const { innerWidth: w, innerHeight: h } = window, half = (2.5 * w) / h, act = Number(copy.dataset["act"] ?? 1) as 1 | 2 | 3, pip = seatOn(act, half, "works");
  return (w / 2) * (1 + (pip.x - 0.6 * pip.size) / half);
}
/** How long a picture waits before it comes over this one, at the plain speed. */
function waitOf({ copy, form }: Left): number {
  if (sleptIn(copy)) return TURNS.sleeps;
  // A phone's card goes from the sheet it was read on (phone/sheet.tsx).
  if (form !== "open" || (chosenOf(copy) === null && copy.dataset["sent"] === undefined)) return 0;
  return sews(copy) ? TURNS.sews : TURNS.waits;
}
/** How long one with no way of its own takes to come. */
const comesOf = (it: Left | null): number => (it !== null && sews(it.copy) && waitOf(it) > 0 ? TURNS.beside : TURNS.comes);

const shadeOf = (el: HTMLElement): { readonly image: string; readonly opacity: string } | null => {
  const title = el.querySelector(".title-shade"), at = el.dataset["sea"] !== undefined ? getComputedStyle(el, "::before") : title !== null ? getComputedStyle(title) : null;
  return at === null || at.backgroundImage === "none" ? null : { image: at.backgroundImage, opacity: at.opacity };
};

/** The shade and the veil an open page lies on, for a layer under the page that comes: over it, they lay on that page's lights too. */
function darkOf(el: HTMLElement): HTMLElement | null {
  const dark = document.createElement("div"), shade = shadeOf(el), veil = el.querySelector<HTMLElement>(":scope > .shore-quiet");
  dark.setAttribute("aria-hidden", "true");
  dark.setAttribute("data-leaving", "");
  Object.assign(dark.style, { position: "absolute", inset: "0", zIndex: "0", pointerEvents: "none" });
  if (shade !== null) {
    const it = document.createElement("div");
    it.className = "left-shade";
    // The title's lies out past the page, to the window's edges.
    it.style.cssText = el.querySelector<HTMLElement>(".title-shade")?.parentElement?.style.cssText ?? "position: absolute; inset: 0";
    Object.assign(it.style, { backgroundImage: shade.image, opacity: shade.opacity });
    dark.append(it);
  }
  if (veil !== null) {
    const it = veil.cloneNode() as HTMLElement;
    it.style.opacity = getComputedStyle(veil).opacity;
    dark.append(it);
  }
  return dark.childElementCount === 0 ? null : dark;
}

/** The page `el` comes on: where it lies on the same dark as the last one, that stays as it is. */
function keepsDark(el: HTMLElement, dark: HTMLElement): void {
  const shade = dark.querySelector<HTMLElement>(".left-shade"), veil = dark.querySelector(".shore-quiet");
  if (shade !== null && shadeOf(el)?.image === shade.style.backgroundImage) { shade.remove(); el.dataset["shaded"] = ""; }
  if (veil !== null && el.querySelector(":scope > .shore-quiet") !== null) { veil.remove(); el.dataset["veiled"] = ""; }
}

/** What of a fight comes from where, in shares of itself: its hand and what is by it out of the water, Pip's boat and the turn's board from their own sides. */
const FROM: readonly (readonly [what: string, x: string, y: string])[] = [['[data-zone="hand"]', "0", "46%"], ['[data-region="boat"]', "-110%", "0"], [".lights", "0", "110%"], [".turn-ends", "110%", "0"]];
/** Gone on with from the title, a fight laid its hand and its buttons down in one frame (filmed 2026-12-23): they come as he does. */
function risesIn(home: HTMLElement, pace: number): readonly Animation[] {
  const all: Animation[] = [], times = { duration: TURNS.rises * pace, delay: TURNS.falls * 0.5 * pace, fill: "backwards" } as const;
  for (const x of home.children) if (moves(x) && x.dataset["leaving"] === undefined) all.push(x.animate([{ opacity: 0 }, {}], { ...times, easing: "ease-out" }));
  for (const [what, x, y] of FROM) for (const it of home.querySelectorAll(what)) if (moves(it)) all.push(it.animate([{ translate: `${x} ${y}` }, { translate: "0 0" }], { ...times, easing: "cubic-bezier(0.2, 0.7, 0.3, 1)" }));
  return all;
}

/** On the way back the page before stands as it was left: nothing sails, comes in or is laid out again, and this one only fades off it. */
const BACK_MS = 140;
function goesBack(el: HTMLElement, home: HTMLElement, pace: number): void {
  left?.copy.remove();
  left?.dark?.remove();
  left = cornerStood = null;
  isThere();
  const copy = copyAsItStands(el), over = (): void => copy.remove();
  copy.style.zIndex = "3";
  home.append(copy);
  rollsTo(copy);
  void copy.animate([{ opacity: 1 }, { opacity: 0 }], { duration: BACK_MS * pace, fill: "forwards" }).finished.then(over, over);
}

/** The page `el` is about to be taken off: a copy of it stands in its place until the next page is there. */
function leave(el: HTMLElement, form: PageForm, pace: number, back: boolean): void {
  const home = el.parentElement;
  if (pace === 0 || home === null || !moves(el)) return;
  if (back) return goesBack(el, home, pace);
  setsOut(el, form === "covered", pace);
  left?.copy.remove();
  left?.dark?.remove();
  const copy = copyAsItStands(el), dark = form === "open" ? darkOf(el) : null;
  const overs = form === "open" ? [] : [...home.querySelectorAll<HTMLElement>(OVERS)].filter((x) => x.closest("[data-leaving]") === null).map(copyOf);
  copy.style.zIndex = "3";
  if (dark !== null) {
    copy.querySelector(":scope > .shore-quiet")?.remove();
    copy.querySelector(".title-shade")?.parentElement?.remove();
    home.prepend(dark);
  }
  home.append(copy);
  rollsTo(copy);
  if (cornerStood !== null) thins(cornerStood, home, TURNS.falls * pace);
  cornerStood = null;
  left = { copy, dark, overs, form, pace, bare: el.matches(BARE), had: { deck: saidOf("deck"), relics: saidOf("relics") } };
  // Every part of the next page is in place by then, in the same drawing.
  queueMicrotask(() => {
    if (left?.copy !== copy) return;
    const goes = go(null);
    untilPressed(copy.matches(".harbour") && home.querySelector('[data-region="fight"]') !== null ? [...goes, ...risesIn(home, pace)] : goes);
  });
}

/** The title's name goes up, and its boards one by one into the water they stand in, the lowest first: the next page's come up out of it (skin/pages.ts). */
function sinks(side: HTMLElement, pace: number): readonly Animation[] {
  const boards = [...side.querySelectorAll("nav > *")].reverse();
  return [...[...side.children].filter((x) => !x.matches("nav")), ...boards].filter(moves).map((x) => {
    const n = boards.indexOf(x);
    return x.animate([{}, { opacity: 0, translate: n < 0 ? "0 -28px" : "0 48px" }], { duration: (n < 0 ? 160 : 200) * pace, delay: Math.max(0, n) * 18 * pace, easing: n < 0 ? "ease-out" : "ease-in", fill: "both" });
  });
}

/** A piece that goes leaves the list that scrolls first: at the list's edge it was cut off (filmed 2026-12-23). */
function outOfList(piece: HTMLElement, copy: HTMLElement): void {
  const list = piece.closest<HTMLElement>(".deal[data-scrolls]");
  if (list === null) return;
  const at = middle(piece, copy), w = piece.offsetWidth, h = piece.offsetHeight, out = list.cloneNode() as HTMLElement;
  out.removeAttribute("data-scrolls");
  Object.assign(out.style, { position: "absolute", left: `${at.x - w / 2}px`, top: `${at.y - h / 2}px`, width: `${w}px`, height: `${h}px`, maxWidth: "none" });
  out.append(piece);
  copy.append(out);
}

/** The trading boat falls astern: Pip sails on. On the sea itself (skin/scenes/shop.ts) what hung on her goes in one drawing with her. */
function fallsAstern({ copy, form, pace }: Left): readonly Animation[] {
  const boat = copy.dataset["left"] === undefined ? null : copy.querySelector(".trader-comes");
  if (!moves(boat)) return [];
  const goes = boat.animate(form === "open" ? [{ left: "0px" }, { left: "-760px" }] : [{}, { translate: "-760px 0", scale: 0.94 }], { duration: TURNS.astern * pace, easing: "cubic-bezier(0.3, 0.1, 0.7, 0.8)", fill: "forwards" });
  moved("astern", goes);
  return [goes];
}

/** Sends the page left behind on its way. `over`: the next one, where that is a picture that takes `comes` to come over it. */
function go(over: HTMLElement | null, comes = 0): readonly Animation[] {
  if (left === null) return [];
  const { copy, dark, overs, form, pace, had } = left, ends: Animation[] = [...fallsAstern(left)], waits = waitOf(left);
  left = null;
  if (dark !== null) {
    // Where a card is sewn the light of the cove is on it: the list's dark goes first.
    const goes = over !== null ? dark.animate(sews(copy) && waits > 0 ? [{ opacity: 1 }, { opacity: 0, offset: 0.2 }, { opacity: 0 }] : [{ opacity: 1 }, { opacity: 1 }], { duration: (waits + comes) * pace }) : dark.animate([{ opacity: 1 }, { opacity: 0 }], { duration: TURNS.falls * pace, easing: "ease-in-out", fill: "forwards" });
    void goes.finished.then(() => dark.remove(), () => dark.remove());
    if (over !== null) ends.push(goes);
  }
  if (form === "covered") {
    if (over !== null) {
      copy.style.zIndex = "0";
      copy.parentElement?.prepend(copy);
      rollsTo(copy);
      const slept = sleptIn(copy) ? TURNS.sleeps * pace : 0;
      if (slept > 0) ends.push(nightOver(copy, slept, "left"));
      ends.push(copy.animate([{ opacity: 1 }, { opacity: 1 }], { duration: slept + comes * pace }));
    } else {
      // The next page's own are seen where his light has come.
      copy.append(...overs);
      ends.push(...opens(copy, pace));
    }
  } else if (over !== null && waits === 0) {
    // With nothing chosen on it, it stands there until the next page is over it.
    copy.style.zIndex = "0";
    if (dark === null) copy.parentElement?.prepend(copy); else dark.after(copy);
    rollsTo(copy);
    ends.push(copy.animate([{ opacity: 1 }, { opacity: 1 }], { duration: comes * pace }));
  } else {
    const thing = chosenOf(copy);
    // It flies over the clouds the chart comes through (they lay on it, filmed 2026-12-24).
    if (over !== null) copy.style.zIndex = "4";
    for (const piece of copy.querySelectorAll(PIECES)) {
      if (!moves(piece)) continue;
      if (piece.matches(".title-side")) { ends.push(...sinks(piece, pace)); continue; }
      const to = thing !== null && piece.contains(thing) ? chosenGoes(thing, copy) : null;
      if (to === null) {
        const drops = piece.matches(".deal > *, .things > *");
        ends.push(piece.animate([{}, { opacity: 0, translate: drops ? "0 60px" : "0 0" }], { duration: TURNS.falls * pace, easing: drops ? "ease-in" : "ease-out", fill: "both" }));
        continue;
      }
      outOfList(piece, copy);
      // It was copied under the press, and is let go of (press.ts).
      if (moves(thing)) thing.style.filter = thing.style.translate = "";
      // A thing goes, and what was said of it stays behind.
      const words = piece.querySelector(".thing-words"), shown = piece.querySelector(".thing-picture") ?? thing!, from = middle(shown, copy), x = to.x - from.x, y = to.y - from.y;
      // One card of a pile goes: those under it stay behind with the rest.
      for (const more of piece.querySelectorAll(".under, .count")) if (moves(more)) ends.push(more.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 120 * pace, fill: "both" }));
      if (moves(words)) ends.push(words.animate([{ opacity: 1 }, { opacity: 0 }], { duration: 160 * pace, fill: "both" }));
      piece.style.zIndex = "1";
      // It grows small about what is seen of it: about the middle of a lantern and its words, it came down beside Pip's hand.
      const about = middle(shown, piece);
      piece.style.transformOrigin = `${about.x}px ${about.y}px`;
      const face = thing!.querySelector(".deal-face"), sewn = sews(copy) && moves(face) ? sew(face, piece.querySelector<HTMLElement>(".deal-was > .deal-face"), pace, TURNS.sews, clearOf(copy)) : [], after = sewn.length === 0 ? 0 : TURNS.sews * pace;
      const lamp = thing!.matches(".thing") ? asLamp(landing(thing!), shown.getBoundingClientRect().width) : null;
      const way = fly(piece, x, y, TURNS.flies * pace, lamp ?? 0.1, after, lamp !== null);
      ends.push(...sewn, way);
      const relic = thing!.matches(".thing"), sum = relic ? "relics" : "deck", lands = sews(copy) ? () => {} : holds(sum, had[sum]);
      void way.finished.then(() => { lands(); if (lamp !== null) piece.style.visibility = "hidden"; bump(landing(thing!), pace); }, () => lands());
    }
  }
  void Promise.allSettled(ends.map((a) => a.finished)).then(() => copy.remove());
  return ends;
}

/** What a press was meant for: the edge of a card under a pile is that pile's card (it went off with the rest, filmed 2026-12-23). */
export const meantBy = (pressed: Element): Element => pressed.closest(".deck-pile")?.querySelector(".deal-card") ?? pressed;

let pressedAt = -Infinity;
/** A press anywhere has all of it done at once. */
function untilPressed(all: readonly Animation[]): void {
  const stand = (): void => { pressedAt = performance.now(); for (const a of all) a.finish(); }, over = (): void => window.removeEventListener("pointerdown", stand, { capture: true });
  window.addEventListener("pointerdown", stand, { once: true, capture: true });
  void Promise.allSettled(all.map((a) => a.finished)).then(over);
}

/** How long the press that brought a page in is under way: it was not meant for what came up under it. */
const PRESS_MS = 350;
/** A page that is not to be seen for `ms` takes no press until it is: a second one, meant for the last page, sailed on from this one. */
function noPressIn(el: HTMLElement, ms: number): Animation {
  el.style.pointerEvents = "none";
  const takes = (): void => { el.style.pointerEvents = ""; }, seen = (): void => { if (performance.now() - pressedAt < PRESS_MS) setTimeout(takes, PRESS_MS); else takes(); };
  const waits = el.animate([{ visibility: "visible" }, { visibility: "visible" }], { duration: ms });
  void waits.finished.then(seen, seen);
  return waits;
}

export function useTurning(form: PageForm, pace: number): RefObject<HTMLDivElement | null> {
  const page = useRef<HTMLDivElement>(null), now = useRef({ form, pace }), store = useStore(), back = (): boolean => store.getSnapshot().shell.back === true;
  now.current = { form, pace };
  useLayoutEffect(() => {
    const el = page.current;
    if (el === null) return;
    const { form: into } = now.current, takes = back() ? 0 : now.current.pace;
    if (back()) el.dataset["stands"] = "";
    const last = el.dataset["region"] === "ending", over = corner();
    if (takes > 0 && moves(over)) over.animate([{ opacity: 0 }, {}], { duration: TURNS.falls * takes, easing: "ease-in-out" });
    if (left !== null) el.dataset["follows"] = "";
    if (left?.bare === true) for (const x of document.querySelectorAll(`${OVERS}, [data-region="corner"]`)) x.setAttribute("data-comes", "");
    if (into === "open" && left !== null && left.dark !== null) keepsDark(el, left.dark);
    if (into === "covered" && takes > 0 && moves(el) && (left !== null || last)) {
      const was = left?.form === "covered" ? left.copy : null, home = el.parentElement;
      const waits = left === null ? 0 : waitOf(left), way = last ? null : wayOf(el, was), fades = last ? TURNS.ends : el.querySelector(".trader") !== null ? TURNS.alongside : comesOf(left), comes = way?.ms ?? fades;
      el.dataset["turns"] = "";
      waitsFor(waits * takes, comes * takes);
      // Where he stands on it is measured before the page itself moves.
      const all = [...go(el, comes), ...carries(el)];
      if (way !== null && home !== null) all.push(...way.run({ el, home, was, after: waits * takes, pace: takes }));
      else all.push(el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: comes * takes, delay: waits * takes, easing: comes === TURNS.beside ? "ease-in-out" : "ease-out", fill: "backwards" }));
      if (waits > 0) all.push(noPressIn(el, waits * takes));
      untilPressed(all);
    }
    // The last page of a run lost lies on the water of its last fight, which goes on under it.
    if (into === "open" && last && takes > 0 && moves(el)) el.animate([{ opacity: 0 }, { opacity: 1 }], { duration: TURNS.ends * takes, easing: "ease-in-out" });
    // The pointer lies where the last page left it: what comes up under it is not pointed at until it moves. After a fight
    // it lay on one prize of three, and the others stood dimmed (filmed 2026-12-23).
    el.dataset["unmoved"] = "";
    const moved = (e: PointerEvent) => {
      if (e.movementX === 0 && e.movementY === 0) return;
      delete el.dataset["unmoved"];
      el.removeEventListener("pointermove", moved);
    };
    el.addEventListener("pointermove", moved);
    let going: ReturnType<typeof setTimeout> | undefined;
    const pressed = (e: MouseEvent) => {
      if (!(e.target instanceof Element)) return;
      keepCorner();
      // The second click of a double one begins nothing on the title: it has only just been asked there (the shell's starts.ts, `SURE_MS`).
      if (e.target.closest(SETS_OUT) !== null && e.detail < 2 && now.current.pace > 0) {
        el.dataset["going"] = "";
        clearTimeout(going);
        going = setTimeout(() => { delete el.dataset["going"]; }, GONE_MS);
      }
      const rests = e.target.closest('[data-action-key][data-control="rest"]') !== null;
      if (rests) el.dataset["slept"] = "";
      // What is bought off the trading boat goes as from any page with a picture of its own, on the sea itself too.
      if (now.current.form === "covered" || el.dataset["region"] === "fence") {
        const by = e.target.closest('[data-move-on="take"], [data-at-once]') !== null ? el.querySelector("[data-picked]") ?? e.target : e.target, done = e.target.closest("[data-action-key]");
        if (done?.matches('[data-move-on="leave"]') === true) el.dataset["left"] = "";
        if (done?.matches('[data-control="bed"]') === true && now.current.pace > 0 && moves(el)) nightOver(el, TURNS.sleeps * now.current.pace, "morning");
        const pays = done?.querySelector<HTMLElement>("[data-pays]"), had = saidOf("gold");
        if (pays != null && had !== null) pour(pays, "gold", { of: "gold", was: had, n: Number(pays.dataset["pays"]) }, now.current.pace, 0, el);
        if (done != null) takeAway(meantBy(by.closest("[data-action-key]") ?? by), el, now.current.pace);
        return;
      }
      const thing = meantBy(e.target).closest(CHOICES);
      // On a phone a thing is picked first and taken by the button under it: that press leaves it chosen.
      if (thing === null && e.target.closest('[data-move-on="take"]') !== null) return;
      for (const was of el.querySelectorAll("[data-chosen]")) was.removeAttribute("data-chosen");
      thing?.setAttribute("data-chosen", "");
    };
    el.addEventListener("click", pressed, true);
    return () => {
      clearTimeout(going);
      el.removeEventListener("click", pressed, true);
      el.removeEventListener("pointermove", moved);
      leave(el, now.current.form, now.current.pace, back());
    };
  }, []);
  return page;
}
