// Where the keys go on from between fights. A press that changes the page takes the control it was made on away with it,
// and the browser then leaves the keys nowhere, so the next Tab began again at the bar. Here they go on from what stands
// in that control's place now (a card bought is SOLD there, a deck shut leaves REMOVE A CARD), else from the first thing
// the page has to press. Regression (the look at the stops, 2026-12-23): after Enter on REMOVE A CARD, on a card for sale
// and on LEAVE the page had lost them.

import type { RefObject } from "react";
import { useEffect, useRef } from "react";
import { inputKind } from "../../../packages/shell/src/app/input.ts";
import { AGAIN_MS } from "../../../packages/shell/src/ui/again.ts";
import { focusQuietly } from "../../../packages/shell/src/ui/Tip.tsx";

/** The name of a place on a page, on whatever stands in it: a thing for sale and its SOLD, a control and what it is once it opens nothing. */
export const KEYS_AT = "data-keys-at";
/** What the keys come to on a page they have no place on. */
const FIRST = "[data-ware]:not(:disabled), button[data-action-key]:not(:disabled)";

/** Whether a press of Enter or Space, `ms` after the keys came to a control by themselves, was meant for what stood there before: the second of a quick pair, or the first still held down. */
export const meantBefore = (e: Pick<KeyboardEvent, "key" | "repeat">, ms: number): boolean => (e.key === "Enter" || e.key === " ") && (e.repeat || ms < AGAIN_MS);

let came: { readonly el: Element; readonly at: number } | null = null;
if (typeof window !== "undefined" && typeof window.addEventListener === "function")
  window.addEventListener(
    "keydown",
    (e) => {
      if (came === null || document.activeElement !== came.el || !meantBefore(e, e.timeStamp - came.at)) return;
      e.preventDefault();
      e.stopImmediatePropagation();
    },
    true,
  );

/** The keys go to `el`, which a press already under way does not press. */
export function keysTo(el: HTMLElement | null | undefined): void {
  if (el == null) return;
  focusQuietly(el, { preventScroll: true });
  came = { el, at: performance.now() };
}

/** Whether the keys stand on nothing that can be pressed, while it is the keys that are used. */
export function keysLost(): boolean {
  if (inputKind() !== "keys") return false;
  const at = document.activeElement;
  return at === null || at === document.body || !at.isConnected || at.closest("[inert]") !== null;
}

const stands = (el: Element): el is HTMLElement => el instanceof HTMLElement && el.closest("[inert]") === null && el.checkVisibility?.({ visibilityProperty: true }) !== false;

/** On a page between fights: the keys are never left nowhere while there is something on it to press. */
export function useKeysGoOn(page: RefObject<HTMLElement | null>): void {
  const last = useRef<string | null>(null);
  useEffect(() => {
    const root = page.current;
    const on = (e: FocusEvent): void => void (last.current = (e.target as Element).closest(`[${KEYS_AT}]`)?.getAttribute(KEYS_AT) ?? last.current);
    root?.addEventListener("focusin", on);
    return () => root?.removeEventListener("focusin", on);
  }, []);
  useEffect(() => {
    const root = page.current;
    if (root === null || !keysLost()) return;
    const there = [...root.querySelectorAll(`[${KEYS_AT}]`)].find((el) => el.getAttribute(KEYS_AT) === last.current);
    keysTo([...(there === undefined ? [] : [there]), ...root.querySelectorAll(FIRST)].find(stands));
  });
}
