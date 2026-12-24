// What takes a thing that is carried away from the pointer that has it, one rule wherever something is carried: a card of the
// hand (ui/drag.ts), a card of a look at the draw pile (ui/Sort.tsx), and the same two of the client outside the shell. What is
// taken away goes home from where it is, and nothing is dropped. Until 2026-12-24 a card of a look stayed in the air at Escape,
// at the mouse's other button and as the window lost the focus, and was put down wherever the pointer then came up.

import { swallowReleaseClick } from "./click.ts";

/** The mouse's other button, among `buttons`. */
const RIGHT = 2;

/** What is carried now, each its own way to be taken away. */
export const underWay = new Set<() => void>();

/**
 * Takes everything carried away, as a lost pointer does: it springs back and nothing is dropped. A layer opened over the
 * page mid-drag calls it (the in-game wiki, wiki/Layer.tsx), so no drop lands on the page under it.
 */
export function cancelDrags(): void {
  for (const lost of [...underWay]) lost();
}

/** Swallows the menu the button now down asks for, on its press or on its release: nothing on the page opens by it. */
export function swallowMenu(): void {
  const menu = (e: Event) => {
    e.preventDefault();
    e.stopImmediatePropagation();
    done();
  };
  const done = () => {
    window.removeEventListener("contextmenu", menu, { capture: true });
    window.removeEventListener("pointerdown", done, { capture: true });
  };
  window.addEventListener("contextmenu", menu, { capture: true });
  window.addEventListener("pointerdown", done, { capture: true });
}

/**
 * Watches a press that may lift something, from its `pointerdown` till what this gives is called, for whatever ends it with
 * nothing dropped: Escape and the mouse's other button once it is lifted (`held`), a release the page never saw, a pointer
 * the browser took, a new press of another pointer, a turned phone, a hidden page, a window that lost the focus. Called
 * before the press's own `pointermove` is listened to, it hears each of them first.
 */
export function untilTakenAway({ pointerId, held, lost }: { readonly pointerId: number; readonly held: () => boolean; readonly lost: () => void }): () => void {
  const move = (e: PointerEvent) => {
    if (e.pointerId !== pointerId || e.pointerType !== "mouse") return;
    // Regression (a player's look, 2026-12-22): it opened the words of what lay under the card, and the release played it there.
    if (held() && (e.buttons & RIGHT) !== 0) {
      swallowMenu();
      swallowReleaseClick();
      lost();
      // The button came up outside the window, where no release reached the page: it is not held any more.
    } else if (e.buttons === 0) lost();
  };
  const taken = (e: PointerEvent) => {
    if (e.pointerId === pointerId) lost();
  };
  // A press of another pointer, while this one's release never came (a finger lifted off the glass's edge, a pointer
  // the browser lost). A second finger beside the first is none.
  const other = (e: PointerEvent) => {
    if (e.pointerId !== pointerId && e.isPrimary) lost();
  };
  // Escape lets go of what is held, and of nothing else the page would close by it.
  const escape = (e: KeyboardEvent) => {
    if (e.key !== "Escape" || !held()) return;
    e.preventDefault();
    e.stopImmediatePropagation();
    swallowReleaseClick();
    lost();
  };
  const hidden = () => {
    if (document.visibilityState === "hidden") lost();
  };
  underWay.add(lost);
  window.addEventListener("pointermove", move, { capture: true });
  window.addEventListener("pointercancel", taken, { capture: true });
  window.addEventListener("pointerdown", other, { capture: true });
  window.addEventListener("keydown", escape, { capture: true });
  window.addEventListener("blur", lost);
  window.addEventListener("orientationchange", lost);
  document.addEventListener("visibilitychange", hidden);
  return () => {
    underWay.delete(lost);
    window.removeEventListener("pointermove", move, { capture: true });
    window.removeEventListener("pointercancel", taken, { capture: true });
    window.removeEventListener("pointerdown", other, { capture: true });
    window.removeEventListener("keydown", escape, { capture: true });
    window.removeEventListener("blur", lost);
    window.removeEventListener("orientationchange", lost);
    document.removeEventListener("visibilitychange", hidden);
  };
}
