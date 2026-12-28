import { useEffect, useRef } from "react";
import type { PressAt } from "./again.ts";
import { AGAIN_PX, isAgain } from "./again.ts";

export type { PressAt } from "./again.ts";
export { isAgain } from "./again.ts";

/**
 * Swallows the click the press under way makes as it ends, wherever that click lands, and only that one. A press's
 * click comes before any new press, so a new press ends the guard; so does a second without one (a touch drag makes no
 * click), the press's pointer taken by the browser (`pointercancel`: no click follows), and a key pressed (a key's
 * click is the keyboard's, and any click of the press came before it). Regression (scry look, defect 1, 2026-12-06): a
 * flag set on a drag's release and cleared only by the next card tap outlived a drag whose click landed on the panel,
 * not a card, and ate the next tap, into the next scry too.
 * Used by the tap that closes a finger's pinned popout (Tip.tsx `tapWhilePinned`), by a tap that skips a replay the
 * player did not start (App.tsx), and by a press that lifted a card (ui/drag.ts), none of which may press what lies
 * under it. `on` is the window (a test's stand-in); `pass`, where given, says what becomes of the click: true lets it go
 * on, false swallows it, and a function is run in its place once it is swallowed.
 *
 * Regression (shell-touch verify, 2026-12-19): the guard also ended on a clock (1000 ms), so a page that stalled over a
 * second between the closing tap's press and its click let the click through to what lay under it (END TURN). It ends
 * on events alone now.
 */
export function swallowReleaseClick(on: EventTarget = window, pass?: (e: Event) => boolean | (() => void)): void {
  const click = (e: Event) => {
    // The click the press makes, let go on where `pass` says it may land (App.tsx: a press on a control during a replay
    // the player did not start, once the replay is at its end).
    const goes = pass?.(e) ?? false;
    if (goes === true) return done();
    e.preventDefault();
    e.stopImmediatePropagation();
    done();
    if (goes !== false) goes();
  };
  const done = () => {
    on.removeEventListener("click", click, { capture: true });
    on.removeEventListener("pointerdown", done, { capture: true });
    on.removeEventListener("pointercancel", done, { capture: true });
    on.removeEventListener("keydown", done, { capture: true });
  };
  on.addEventListener("click", click, { capture: true });
  // Added during a press's own dispatch, these hear only the events after it.
  on.addEventListener("pointerdown", done, { capture: true });
  on.addEventListener("pointercancel", done, { capture: true });
  on.addEventListener("keydown", done, { capture: true });
}

/**
 * The click a press was meant as, where the browser makes none (ui/kept-click.ts), one that lands elsewhere (ui/drag.ts) or
 * one too early (ui/kept-press.ts): a true one, which every guard on a press's click meets as it would the browser's.
 * `mark` has it before it is made.
 */
export function clickFor(on: EventTarget, at: Pick<PointerEvent, "clientX" | "clientY">, mark?: (click: Event) => void): void {
  const click = new MouseEvent("click", { bubbles: true, cancelable: true, view: window, detail: 1, clientX: at.clientX, clientY: at.clientY });
  made.add(click);
  mark?.(click);
  on.dispatchEvent(click);
}
const made = new WeakSet<Event>();
/** Whether a click is one of the page's own (`clickFor`), and none of the browser's. */
export const isMade = (click: Event): boolean => made.has(click);

const kept = new WeakSet<Event>();
/** Marks a click as that of a press kept for the page that comes (ui/kept-press.ts). */
export const keptClick = (click: Event): void => void kept.add(click);
/**
 * Whether a click is a kept press's: the page swallows the browser's own click of that press, and not this one. Nor does a
 * guard against one press too many, for the last press before a page came may be that very one. Regression (2026-12-27): it
 * was taken for its own second (`pageCame`), and whoever began a run on the title and pressed at once where the story has its
 * way on had pressed for nothing.
 */
export const isKept = (click: Event): boolean => kept.has(click);

/**
 * Presses `el` as a finger lifts from it after a hold that opened nothing (Tip.tsx `slowPress`). Some browsers send a
 * click after a touch held that long and some send none: where none has come once the lift has been heard, this one is it,
 * and one that comes later presses nothing more.
 */
export function pressAtLift(el: Element, at: { readonly clientX: number; readonly clientY: number }, on: EventTarget = window): void {
  let came = false;
  const heard = () => void (came = true);
  on.addEventListener("click", heard, { capture: true });
  setTimeout(() => {
    on.removeEventListener("click", heard, { capture: true });
    if (came || !el.isConnected) return;
    clickFor(el, at);
    swallowReleaseClick(on);
  }, 0);
}

const pressAt = (e: Event): PressAt => ({ x: (e as Partial<MouseEvent>).clientX ?? 0, y: (e as Partial<MouseEvent>).clientY ?? 0, at: e.timeStamp });

/** The last click on the page, whatever it landed on: what opens over the page asks which press opened it. */
let last: PressAt | null = null;
/** And on which control (`controlOf`). */
let lastOn: string | null = null;
if (typeof window !== "undefined") window.addEventListener?.("click", (e) => { last = pressAt(e); lastOn = controlOf(e.target); }, { capture: true });
export const lastPress = (): PressAt | null => last;

/** A control by what a press on it does: drawn anew for the next page (CONTINUE, UNDO) it is the same one. Null: it is on none. */
export function controlOf(at: EventTarget | null): string | null {
  const on = typeof Element !== "undefined" && at instanceof Element ? at.closest<HTMLElement>("[data-action-key], [data-control], button, a[href], [role=button]") : null;
  return on === null ? null : (on.dataset["actionKey"] ?? on.dataset["control"] ?? on.getAttribute("aria-label") ?? on.textContent);
}

/** So long after a page has been drawn a press just where the last one was made was meant for the page before it, ms. */
export const COMES_MS = 700;
/** The last press before a page came, the control it was on, and when that page was drawn. */
let come: { readonly press: PressAt; readonly on: string | null; drawn: number; readonly ends: () => void } | null = null;
/** Whether a press now is one more of those that were made for the page before: just where the last of them was, soon after this one was drawn, and what is there now is not what was there then. */
const fallsThrough = (next: PressAt, on: string | null): boolean => come !== null && next.at >= come.press.at && next.at - come.drawn < COMES_MS && Math.hypot(next.x - come.press.x, next.y - come.press.y) <= AGAIN_PX && (on === null || on !== come.on);

/**
 * A page has come: a press meant for the one before chooses nothing on it. Two quick ones are told apart by `swallowAgain`; this is for whoever presses once more
 * because nothing seemed to happen, or because the last thing wanted two presses. It ends with a press anywhere else, and by itself.
 *
 * Regression (two of four who had never played a game, 2026-12-27): a second press where the first had opened the choice of a part fell on that page and chose the part that
 * had come to lie there. The rule of every game is that a click never spends or chooses anything by accident.
 */
export function pageCame(press: PressAt, on: string | null, to: EventTarget = window, frames: (then: (at: number) => void) => void = nextFrames, controlAt: (e: Event) => string | null = (e) => controlOf(e.target)): void {
  come?.ends();
  const click = (e: Event): void => {
    // A key's click has no place.
    if ((e as Partial<MouseEvent>).detail === 0) return;
    if (isKept(e) || !fallsThrough(pressAt(e), controlAt(e))) return mine.ends();
    e.preventDefault();
    e.stopImmediatePropagation();
  };
  const mine = { press, on, drawn: press.at, ends: () => { come = null; to.removeEventListener("click", click, { capture: true }); } };
  come = mine;
  to.addEventListener("click", click, { capture: true });
  frames((at) => void (mine.drawn = at));
}

/** Tells of each page that comes, `page` being what it is known by: a fight is one page however many steps are taken in it. */
export function usePageCame(page: unknown): void {
  const known = useRef(page);
  useEffect(() => {
    if (known.current === page) return;
    known.current = page;
    if (last !== null) pageCame(last, lastOn);
  }, [page]);
}

/** The press whose second does nothing now (`swallowAgain`), when what it brought was drawn, and whether it took a step (`useStepsOnce`). */
let guarded: { readonly first: PressAt; readonly step: boolean; drawn: number } | null = null;
/** A game's own say in it, where a place takes no press for longer than two quick ones last: whether that is so at a spot, or anywhere, at a time by the page's clock. */
type Shut = (at: number, spot: { readonly x: number; readonly y: number } | null) => boolean;
let shut: Shut = () => false;
export const shutsPlaces = (by: Shut): void => void (shut = by);
/** Whether a finger's press is that second one, for what a tap does with no click: it opens the words under it as it lifts (ui/Tip.tsx). */
export const isGuarded = (next: PressAt): boolean => (guarded !== null && isAgain(guarded.first, next, guarded.drawn)) || shut(next.at, next) || (come !== null && fallsThrough(next, controlOf(document.elementFromPoint(next.x, next.y))));

/**
 * Whether a press at `at` where the last guarded one was made does nothing: what a machine that presses at once waits out
 * (page.ts `ShellHooks.pressable`). Where a step was taken is asked by its place: a machine takes the next one elsewhere
 * as a rule, and would wait a third of a second after each.
 */
export const isGuarding = (at: number): boolean => shut(at, null) || (guarded !== null && !guarded.step && isGuarded({ ...guarded.first, at }));

/** Says when the page's next two frames begin: the first draws what a press has just changed, and by the second it stands on the screen. */
function nextFrames(then: (at: number) => void): void {
  const frame = (globalThis as { requestAnimationFrame?: (f: () => void) => number }).requestAnimationFrame;
  const now = () => then(performance.now());
  frame?.(() => (now(), frame(now)));
}

/**
 * A press put another page under the pointer: its second, where it was made, presses nothing there. Told by the presses'
 * own times, never by a timer, so a page that stalls between the two still tells them; the next click ends it, whichever
 * it is. Regressions (2026-12-22): on a trader's page on a phone a second quick tap where the removal was opened landed on
 * a card of the deck it had opened, and took it out; the same taps on the deck's way back opened the words of what stood
 * under it, which the next tap only closed (`isGuarded`); and where the deck took 300 ms to draw, a tap made for want of
 * an answer came later than a double click does, and picked a card (`drawn`).
 */
export function swallowAgain(first: PressAt, on: EventTarget = window, frames: (then: (at: number) => void) => void = nextFrames, step = false): void {
  const mine = { first, step, drawn: first.at };
  guarded = mine;
  frames((at) => void (mine.drawn = at));
  on.addEventListener(
    "click",
    (e) => {
      // A key's click has no place, and is no second press of a finger or a mouse.
      if ((e as Partial<MouseEvent>).detail === 0 || isKept(e) || !isAgain(first, pressAt(e), mine.drawn)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    },
    { capture: true, once: true },
  );
}

/**
 * A close mark's press: the second of two quick ones presses nothing of the page that comes to stand under it. Regression (a
 * player's run, 2026-12-23): the rules' mark and a drawer's stand where the menu's button is, so a second press as either
 * went opened the settings.
 */
export const closes = (close: () => void, on?: EventTarget) => (e: Pick<MouseEvent, "detail" | "clientX" | "clientY" | "timeStamp">): void => {
  if (e.detail !== 0) swallowAgain({ x: e.clientX, y: e.clientY, at: e.timeStamp }, on);
  close();
};

/** The longest a page takes from a press to what it opens: an older press opened something else. */
const OPENS_MS = 1500;

/**
 * The press that opened what has just come over the page: the last one heard, if it was made a moment ago. Regression
 * (2026-12-24, a game whose fight is a window of its own in the page, where no press is heard here): a drawer opened from
 * it took its own first quick press for the second of the last one heard, minutes old and made at the same place, and the
 * button under it did nothing.
 */
export const openedBy = (last: PressAt | null, now: number): PressAt | null => (last !== null && now - last.at < OPENS_MS ? last : null);

/** The key whose holding down made a button's click: a repeated Enter makes one again and again, a Space held long makes its one as it is let go. Null for every other press. */
export type HeldKey = "Enter" | " " | null;

/**
 * Tells of a button's click whether a key held down made it (`HeldKey`), for a button that asks once more before it does what
 * cannot be taken back: the repeat of a key is nobody's answer. Regression (a game's lead, 2026-12-24): Enter held on Regular
 * over a saved run asked, and half a second later its own repeat gave the run up.
 */
export function useHeldKey(): (click: Pick<MouseEvent, "detail">) => HeldKey {
  const held = useRef<HeldKey>(null);
  useEffect(() => {
    const down = (e: KeyboardEvent): void => void (held.current = e.repeat && (e.key === "Enter" || e.key === " ") ? e.key : null);
    addEventListener("keydown", down, true);
    return () => removeEventListener("keydown", down, true);
  }, []);
  // A key's click has no count of presses.
  return (click) => (click.detail > 0 ? null : held.current);
}

/** For what a press opens over the page: the second of two quick presses, made where the one that opened it was, presses nothing on it. */
export function useOpenedByPress(): void {
  useEffect(() => {
    const opened = openedBy(lastPress(), performance.now());
    if (opened !== null) swallowAgain(opened);
  }, []);
}

/**
 * A press that takes a step takes one: where nothing of the step plays that the player did not start, what comes stands there
 * at once, and the second of two quick presses goes to none of it. While the foes' turn plays, `Presses` (app/App.tsx) tells
 * them apart, and while a page turns, ui/kept-press.ts. `taken`: the last step a press took; `plays`: whether the page takes
 * a press for a wish to hurry now.
 *
 * Regression (a game's lead, 2026-12-24, on a machine that fidgets): at the pace Instant a double click on END TURN ended two
 * turns, and one on a stop of the map took up a card of the fight it led to.
 */
export function useStepsOnce(taken: object | null, plays: () => boolean): void {
  const known = useRef(taken);
  useEffect(() => {
    if (known.current === taken) return;
    known.current = taken;
    const by = taken === null || plays() ? null : openedBy(lastPress(), performance.now());
    if (by !== null) swallowAgain(by, window, nextFrames, true);
  }, [taken]);
}
