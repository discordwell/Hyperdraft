// What a press still down may not do: select the page's words, bring the browser's menu under a finger, throw the page as
// something that scrolls, or hold on to a card when the page it lay on has gone. Only a field one writes in is the
// browser's own. Regression (a player, 2026-12-23): a card dragged as the fight ended left half of the page after it in the
// browser's blue.

import { ATTR } from "../../../packages/shell/src/page.ts";
import { swallowReleaseClick } from "../../../packages/shell/src/ui/click.ts";
import { cancelDrags, drags } from "../../../packages/shell/src/ui/drag.ts";

const FIELD = ':is(input, textarea, [contenteditable="true"])';

export const HELD_CSS = `
:root { -webkit-user-select: none; user-select: none; -webkit-touch-callout: none; }
${FIELD} { -webkit-user-select: text; user-select: text; -webkit-touch-callout: default; }
`;

const written = (e: Event): boolean => e.target instanceof Element && e.target.closest(FIELD) !== null;

/** Whether something under the finger scrolls. */
function scrolls(e: Event): boolean {
  for (let el = e.target instanceof Element ? e.target : null; el !== null; el = el.parentElement) {
    const c = getComputedStyle(el);
    if ((/auto|scroll/.test(c.overflowY) && el.scrollHeight > el.clientHeight) || (/auto|scroll/.test(c.overflowX) && el.scrollWidth > el.clientWidth)) return true;
  }
  return false;
}

/** How far a finger goes, px, and still taps. */
const TAP = 8;

/**
 * A finger's flick over a page with nothing to scroll is a throw to Chromium all the same, and it makes no click of the tap
 * after it: the first press on the page that comes was lost. Such a finger's moves are the page's alone. They are heard on
 * what it touched too, which hears them to the end when the page it lay on has gone and the document does not.
 */
function installFlicks(doc: Document): void {
  let from: { readonly x: number; readonly y: number } | null = null, on: EventTarget | null = null;
  const keep = (e: Event): void => {
    const t = (e as TouchEvent).touches[0];
    if (from !== null && t !== undefined && e.cancelable && Math.hypot(t.clientX - from.x, t.clientY - from.y) > TAP) e.preventDefault();
  };
  const hears = { passive: false };
  doc.addEventListener("touchmove", keep, hears);
  doc.addEventListener("touchstart", (e) => {
    const t = e.touches[0];
    on?.removeEventListener("touchmove", keep);
    on = e.target;
    on?.addEventListener("touchmove", keep, hears);
    from = t === undefined || e.touches.length > 1 || written(e) || scrolls(e) ? null : { x: t.clientX, y: t.clientY };
  }, { passive: true });
}

export function installHeld(doc: Document | undefined = globalThis.document): void {
  // The build runs this page without a browser to find the pictures it writes in small (test/early.test.ts).
  if (doc === undefined || typeof MutationObserver === "undefined") return;
  installFlicks(doc);
  // A finger held brings the shell's words; a mouse's other button keeps the browser's menu where the shell has none.
  doc.addEventListener("contextmenu", (e) => {
    if (((e as Partial<PointerEvent>).pointerType === "touch" || doc.documentElement.dataset["input"] === "touch") && !written(e)) e.preventDefault();
  });
  new MutationObserver(() => {
    // The release still to come presses nothing on the page that came.
    if (drags.get() !== null) swallowReleaseClick();
    cancelDrags();
  }).observe(doc.body, { attributes: true, attributeFilter: [ATTR.pageKind, ATTR.pageOver] });
}
