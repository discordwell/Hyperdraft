/**
 * Swallows the click the press under way makes as it ends, wherever that click lands, and only that one. A press's
 * click comes before any new press, so a new press ends the guard; so does a second without one (a touch drag makes no
 * click). Regression (scry look, defect 1, 2026-12-06): a flag set on a drag's release and cleared only by the next
 * card tap outlived a drag whose click landed on the panel, not a card, and ate the next tap, into the next scry too.
 */
export function swallowReleaseClick(): void {
  const click = (e: globalThis.MouseEvent) => {
    e.preventDefault();
    e.stopImmediatePropagation();
    done();
  };
  const done = () => {
    window.removeEventListener("click", click, { capture: true });
    window.removeEventListener("pointerdown", done, { capture: true });
    clearTimeout(timer);
  };
  const timer = setTimeout(done, 1000);
  window.addEventListener("click", click, { capture: true });
  // Added during a press's own dispatch, this hears only the presses after it.
  window.addEventListener("pointerdown", done, { capture: true });
}
