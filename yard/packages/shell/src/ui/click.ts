/**
 * Swallows the click the press under way makes as it ends, wherever that click lands, and only that one. A press's
 * click comes before any new press, so a new press ends the guard; so does a second without one (a touch drag makes no
 * click). Regression (scry look, defect 1, 2026-12-06): a flag set on a drag's release and cleared only by the next
 * card tap outlived a drag whose click landed on the panel, not a card, and ate the next tap, into the next scry too.
 * Used by the tap that closes a finger's pinned popout (Tip.tsx `tapWhilePinned`) and by a tap that skips a replay the
 * player did not start (App.tsx), neither of which may press what lies under it. `on` is the window (a test's stand-in).
 */
export function swallowReleaseClick(on: EventTarget = window): void {
  const click = (e: Event) => {
    e.preventDefault();
    e.stopImmediatePropagation();
    done();
  };
  const done = () => {
    on.removeEventListener("click", click, { capture: true });
    on.removeEventListener("pointerdown", done, { capture: true });
    clearTimeout(timer);
  };
  const timer = setTimeout(done, 1000);
  on.addEventListener("click", click, { capture: true });
  // Added during a press's own dispatch, this hears only the presses after it.
  on.addEventListener("pointerdown", done, { capture: true });
}
