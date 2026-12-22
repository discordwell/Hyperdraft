/**
 * Swallows the click the press under way makes as it ends, wherever that click lands, and only that one. A press's
 * click comes before any new press, so a new press ends the guard; so does a second without one (a touch drag makes no
 * click), the press's pointer taken by the browser (`pointercancel`: no click follows), and a key pressed (a key's
 * click is the keyboard's, and any click of the press came before it). Regression (scry look, defect 1, 2026-12-06): a
 * flag set on a drag's release and cleared only by the next card tap outlived a drag whose click landed on the panel,
 * not a card, and ate the next tap, into the next scry too.
 * Used by the tap that closes a finger's pinned popout (Tip.tsx `tapWhilePinned`), by a tap that skips a replay the
 * player did not start (App.tsx), and by a press that lifted a card (ui/drag.ts), none of which may press what lies
 * under it. `on` is the window (a test's stand-in); `pass`, where given, says what becomes of the click: true lets it go
 * on, false swallows it, and a function is run in its place once it is swallowed.
 *
 * Regression (shell-touch verify, 2026-12-19): the guard also ended on a clock (1000 ms), so a page that stalled over a
 * second between the closing tap's press and its click let the click through to what lay under it (END TURN). It ends
 * on events alone now.
 */
export function swallowReleaseClick(on: EventTarget = window, pass?: (e: Event) => boolean | (() => void)): void {
  const click = (e: Event) => {
    // The click the press makes, let go on where `pass` says it may land (App.tsx: a press on a control during a replay
    // the player did not start, once the replay is at its end).
    const goes = pass?.(e) ?? false;
    if (goes === true) return done();
    e.preventDefault();
    e.stopImmediatePropagation();
    done();
    if (goes !== false) goes();
  };
  const done = () => {
    on.removeEventListener("click", click, { capture: true });
    on.removeEventListener("pointerdown", done, { capture: true });
    on.removeEventListener("pointercancel", done, { capture: true });
    on.removeEventListener("keydown", done, { capture: true });
  };
  on.addEventListener("click", click, { capture: true });
  // Added during a press's own dispatch, these hear only the events after it.
  on.addEventListener("pointerdown", done, { capture: true });
  on.addEventListener("pointercancel", done, { capture: true });
  on.addEventListener("keydown", done, { capture: true });
}
