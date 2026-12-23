// A control pressed stays down until what it began is seen: the page it leads to, or the run. It came back up at once and
// stood there for as long as the next page took to come, so a slow one looked like a press that was lost (a player's films
// of ten games, 2026-12-23). How it sinks is the sheet's (theme/css.ts, by `:active` and by this mark alike), and a game's
// own rule stands over that.

export const DOWN = "data-down";

/** The least it is seen down for a press that no button held down: a finger's tap, or a key's. */
export const SEEN_MS = 90;

/** The page's part of it: `next` once the press has done what it does, `frame` with each picture drawn, `now` on the page's own clock. */
export type PressWorld = { readonly next: (then: () => void) => void; readonly frame: (then: () => void) => void; readonly now: () => number };
const BROWSER: PressWorld = { next: (then) => void setTimeout(then, 0), frame: (then) => void requestAnimationFrame(then), now: () => performance.now() };

const CONTROL = "button:not(:disabled), [role=button]:not([aria-disabled=true])";

/** Holds a control down from its click for as long as `atWork` says that what a press began is not there yet. Returns the uninstall. */
export function watchPressed(atWork: () => boolean, doc: Document = document, world: PressWorld = BROWSER): () => void {
  let on = true;
  // Said by the press and not by its click: one browser's click names no pointer. A key's click counts none (`detail`).
  let by = "";
  const down = (e: PointerEvent): void => void (by = e.pointerType);
  const click = (e: MouseEvent): void => {
    const control = (e.target as Element | null)?.closest?.(CONTROL) ?? null;
    if (control === null) return;
    const [since, least] = [world.now(), by === "mouse" && e.detail > 0 ? 0 : SEEN_MS];
    // At once: the picture of the page that goes is taken with the control as it was pressed.
    control.setAttribute(DOWN, "");
    const look = (): void => {
      if (on && (atWork() || world.now() - since < least)) world.frame(look);
      else control.removeAttribute(DOWN);
    };
    world.next(look);
  };
  doc.addEventListener("pointerdown", down, { capture: true, passive: true });
  doc.addEventListener("click", click, { capture: true });
  return () => {
    on = false;
    doc.removeEventListener("pointerdown", down, { capture: true });
    doc.removeEventListener("click", click, { capture: true });
  };
}
