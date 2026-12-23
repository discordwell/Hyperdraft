// A mouse's press on a control is that control's, whatever is drawn anew under it before the button comes up. A browser
// makes no click at all once the element the mouse went down on has left the page, even where the control round it still
// stands under the pointer. Regression (played by a machine at 1024 by 768, 2026-12-23): a hand's narrow card is drawn
// whole once the pointer is on it, so a press that came with the pointer went down on the narrow face and up on the whole
// one, and the card was not picked up; the same press again picked it up.
//
// So the page makes that click itself: a true one, which every guard on a press's click meets as it would the browser's
// (click.ts, App.tsx). A finger's tap needs none of it: its click goes to what stands there as it lifts.

import { lastPress } from "./click.ts";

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

/** Gives a press its click where the browser made none. Returns the uninstall. */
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
      on.dispatchEvent(new MouseEvent("click", { bubbles: true, cancelable: true, view: window, detail: 1, clientX: e.clientX, clientY: e.clientY }));
    });
  };
  win.addEventListener("pointerdown", down, { capture: true, passive: true });
  win.addEventListener("pointerup", up, { capture: true, passive: true });
  return () => {
    win.removeEventListener("pointerdown", down, { capture: true });
    win.removeEventListener("pointerup", up, { capture: true });
  };
}
