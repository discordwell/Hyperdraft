// Each card the mouse comes to is heard: a nail on its edge, a little higher the farther right it lies among its own, and
// dull where it can't be paid for now. The shell's touches say nothing of a card that takes no press (audio/touch.ts), nor
// of one in a list that is only read, so all of them are heard here; what the keys come to is still the shell's.
//
// Run along a hand, the cards passed on the way are softer, and none is heard within a breath of the one before: the one
// the hand stops at always is.

import { drags } from "../../../packages/shell/src/ui/drag.ts";
import { play } from "./audio/hand.ts";

const CARD = "[data-card-uid][data-card-zone]:not([data-card-zone=beside], [data-card-zone=played], [data-card-zone=burnt], [data-card-zone=habits])";
/** A card in the air is none that lies there. */
const IN_AIR = "[data-drag-ghost], [data-drag-back], [data-fx], [aria-hidden=true]";
/** The soonest one is heard after another, and how long after it is still one of a run, in ms. */
const BREATH = 60, RUN = 150;

/** How high the `i`th of `n` ticks. */
export const ticksAt = (i: number, n: number): number => (n < 2 ? 1 : 0.9 + (0.24 * i) / (n - 1));

/** Hears the mouse go from card to card. Returns what stops it. */
export function watchPointing(doc: Document, tick: (how: { readonly rate: number; readonly gain: number }) => void = (how) => play("touch.card", how)): () => void {
  let on: Element | null = null, x = Number.NaN, y = Number.NaN, last = Number.NEGATIVE_INFINITY, due: ReturnType<typeof setTimeout> | undefined;
  const say = (card: Element, run: boolean): void => {
    last = performance.now();
    const own = [...doc.querySelectorAll(`[data-card-uid][data-card-zone="${card.getAttribute("data-card-zone")}"]`)].filter((c) => c.closest(IN_AIR) === null), dear = card.closest("[data-cant]") !== null;
    tick({ rate: ticksAt(own.indexOf(card), own.length) * (dear ? 0.8 : 1), gain: (run ? -5 : 0) + (dear ? -2 : 0) });
  };
  const move = (e: PointerEvent): void => {
    // The page moved under a mouse at rest: it came to nothing.
    if (e.pointerType !== "mouse" || (e.clientX === x && e.clientY === y)) return;
    x = e.clientX;
    y = e.clientY;
    // Its larger look stands beside a narrow card, and is that card still.
    if (e.target instanceof Element && e.target.closest("[data-peek]") !== null) return;
    const at = e.target instanceof Element ? e.target.closest(CARD) : null, card = at?.closest(IN_AIR) === null ? at : null;
    if (card === on) return;
    on = card;
    clearTimeout(due);
    if (card === null || e.buttons !== 0 || drags.get() !== null) return;
    const since = performance.now() - last;
    if (since >= BREATH) say(card, since < RUN);
    else due = setTimeout(() => { if (on === card && card.isConnected) say(card, false); }, BREATH - since);
  };
  const quiet = { capture: true, passive: true } as const;
  doc.addEventListener("pointermove", move, quiet);
  return () => {
    clearTimeout(due);
    doc.removeEventListener("pointermove", move, quiet);
  };
}
