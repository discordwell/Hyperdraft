// A mouse's press on a control is that control's, whatever is drawn anew under it before the button comes up. A browser
// makes no click at all once the element the mouse went down on has left the page, even where the control round it still
// stands under the pointer. Regression (played by a machine at 1024 by 768, 2026-12-23): a hand's narrow card is drawn
// whole once the pointer is on it, so a press that came with the pointer went down on the narrow face and up on the whole
// one, and the card was not picked up; the same press again picked it up.
//
// So the page makes that click itself: a true one, which every guard on a press's click meets as it would the browser's
// (click.ts, App.tsx).
//
// A finger's tap has its click from the browser, on what stands there as it lifts. In a hand that may be another card: the
// row makes room for one that comes back, or closes over one that has gone. The tap is the card's it came down on.
// Regression (the Beast by finger, 2026-12-24): a card pressed just after an UNDO slid on before the finger lifted 75 ms
// later, and its neighbour was picked up in its place, and then played.
//
// A mouse's press on a card is the card's too where that card's own large picture has come up under it since. The browser
// gives that click to what holds them both, which is no control. Regression (Mothlight at 1024 by 768, 2026-12-24): a press
// that came with the pointer on a card of a full hand did nothing.

import { clickFor, lastPress } from "./click.ts";
import { TIP_SLOP, isTap } from "./hold.ts";

/** What a press is on, and stays on: a control, or a card's place in the hand, whose control may be another by then. */
const PRESSED = 'button:not(:disabled), a[href], [role=button]:not([aria-disabled=true]), [data-zone="hand"] > *';

/** The page's part of it: what was clicked last, whatever became of that click, and `next`, once the release has done all it does. */
export type ClickWorld = { readonly last: () => unknown; readonly next: (then: () => void) => void };
const BROWSER: ClickWorld = { last: lastPress, next: (then) => void setTimeout(then, 0) };

/** Where the click belongs that a browser would have made: the nearest of what the press went down in that is still there and holds what it came up on, where that is a control or in one. Pure. */
export function clickedOn<E extends { readonly isConnected: boolean; contains(other: E): boolean; closest(sel: string): unknown }>(down: readonly E[], up: E): E | null {
  const on = down.find((el) => el.isConnected && el.contains(up)) ?? null;
  return on === null || on.closest(PRESSED) === null ? null : on;
}

/** A card of the hand, and which it is. */
const CARD = '[data-hand-card], [data-card-uid][data-card-zone="hand"]';
const cardOf = (el: EventTarget | null): Element | null => (el instanceof Element ? el.closest(CARD) : null);
/** The card whose large picture this is in. */
const raisedOf = (el: EventTarget | null): string | null => (el instanceof Element ? (el.closest("[data-raised]")?.getAttribute("data-raised") ?? null) : null);
const uidOf = (card: Element): string | null => card.getAttribute("data-hand-card") ?? card.getAttribute("data-card-uid");

/** Whether a mouse's button came up where it went down, on the large picture of the card it went down on. */
const onItsPicture = (down: PointerEvent, card: Element, up: PointerEvent): boolean => raisedOf(up.target) === uidOf(card) && Math.hypot(up.clientX - down.clientX, up.clientY - down.clientY) <= TIP_SLOP;

/** Gives a finger's tap on a card of the hand to that card, wherever it stands as the finger lifts, and a mouse's whose large picture it lifts on. Returns the uninstall. */
function keepTaps(win: Window): () => void {
  let tap: { readonly down: PointerEvent; readonly card: Element; up: boolean } | null = null;
  const down = (e: PointerEvent): void => {
    const card = e.pointerType === "mouse" && e.button !== 0 ? null : cardOf(e.target);
    tap = card === null ? null : { down: e, card, up: false };
  };
  const up = (e: PointerEvent): void => {
    if (tap === null || tap.down.pointerId !== e.pointerId) return;
    // A drag, a hold, or a press the page has kept from the card is no tap.
    if (tap.down.defaultPrevented || !(e.pointerType === "mouse" ? onItsPicture(tap.down, tap.card, e) : isTap(tap.down, e))) tap = null;
    else tap.up = true;
  };
  const click = (e: MouseEvent): void => {
    const t = tap;
    if (t === null || !t.up) return;
    tap = null;
    const there = cardOf(e.target);
    if (there !== null ? uidOf(there) === uidOf(t.card) : !t.card.isConnected) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    if (t.card.isConnected) clickFor(t.card, e);
  };
  const lost = (): void => void (tap = null);
  const hears = [["pointerdown", down], ["pointerup", up], ["pointercancel", lost], ["click", click]] as const;
  for (const [kind, on] of hears) win.addEventListener(kind, on as EventListener, { capture: true });
  return () => {
    for (const [kind, on] of hears) win.removeEventListener(kind, on as EventListener, { capture: true });
  };
}

/** Gives a mouse's press its click where the browser made none, and a finger's tap on a card of the hand to that card. Returns the uninstall. */
export function keepClicks(win: Window = window, world: ClickWorld = BROWSER): () => void {
  let press: { readonly id: number; readonly path: readonly Element[]; readonly last: unknown } | null = null;
  const down = (e: PointerEvent): void => void (press = e.pointerType !== "mouse" || e.button !== 0 ? null : { id: e.pointerId, path: e.composedPath().filter((x): x is Element => x instanceof Element), last: world.last() });
  const up = (e: PointerEvent): void => {
    const p = press;
    press = null;
    if (p === null || p.id !== e.pointerId || !(e.target instanceof Element)) return;
    const on = clickedOn(p.path, e.target);
    if (on === null) return;
    world.next(() => {
      if (world.last() !== p.last || !on.isConnected) return;
      clickFor(on, e);
    });
  };
  win.addEventListener("pointerdown", down, { capture: true, passive: true });
  win.addEventListener("pointerup", up, { capture: true, passive: true });
  const taps = keepTaps(win);
  return () => {
    taps();
    win.removeEventListener("pointerdown", down, { capture: true });
    win.removeEventListener("pointerup", up, { capture: true });
  };
}
