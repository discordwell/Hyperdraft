// A moment the page has to spare, for work that nobody waits for: what is drawn or reckoned beforehand, piece by piece.

/** The latest a page that is never idle gets to such work, in ms. */
const SOON = 300;

/** Of a window what is asked here; Safari's has no `requestIdleCallback`. */
export type Spared = Pick<Window, "addEventListener" | "requestAnimationFrame"> & { requestIdleCallback?(fn: () => void, o: { readonly timeout: number }): number };

/**
 * A way to wait for such a moment: the page is idle, or was not for `SOON` ms, and no finger and no button is down, since
 * a card that is dragged would stand still for as long as the work takes.
 */
export function sparing(w: Spared): () => Promise<void> {
  const down = new Set<number>();
  const up: (() => void)[] = [];
  const first = { capture: true, passive: true };
  // The first button alone: where the second opens a menu, its going up is never told.
  w.addEventListener("pointerdown", (e) => void (e.button === 0 && down.add(e.pointerId)), first);
  const lifts = (e: PointerEvent) => {
    down.delete(e.pointerId);
    if (down.size === 0) for (const go of up.splice(0)) go();
  };
  w.addEventListener("pointerup", lifts, first);
  w.addEventListener("pointercancel", lifts, first);
  const idle = () => new Promise<void>((go) => {
    if (w.requestIdleCallback !== undefined) return void w.requestIdleCallback(go, { timeout: SOON });
    // Right behind a frame, when the next one is furthest off; a page that is hidden draws none.
    setTimeout(go, SOON);
    w.requestAnimationFrame(() => setTimeout(go, 0));
  });
  return async () => {
    do {
      if (down.size > 0) await new Promise<void>((go) => up.push(go));
      await idle();
    } while (down.size > 0);
  };
}
