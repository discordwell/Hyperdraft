// When a press has been held: the one timer every hold is told by (the tooltips' Tip.tsx, a game's own holds).

/** Now, on the clock pointer events' `timeStamp` is on. */
export const eventNow = (): number => (typeof performance === "undefined" ? Date.now() : performance.now());

/** A finger's press held this long opens words, and is no tap (ui-v2 section 9). */
export const TIP_PRESS_MS = 400;
/** How far a finger may move, in the window's px, and still be a tap or a hold (touch rule 2: a moved press is no hold). */
export const TIP_SLOP = 10;

/** A timer that runs this late, in ms, ran behind a busy page. */
const LATE_MS = 40;
/** How long a page that was busy gets to hear what waited behind it, in ms, and how often: what waited is heard by then, and a page always busy still tells a hold. */
const HEAR_MS = 80, HEARS = 2;

/**
 * Calls `held` once a press that landed at `from` (its event's `timeStamp`) has stood `ms`, and returns how to call it
 * off: the caller does on the finger's lift, move or loss. The lift decides by its own stamp, so it must be heard first:
 * where the page was busy a lift may still wait behind it, and the timer waits `HEAR_MS` more for it.
 *
 * Regression (the kit, 2026-12-22): a tap of 60 ms on END TURN, on a page busy for 600 ms as the finger landed, now and then
 * ran the hold's timer before the browser gave the page the finger's lift. It opened the button's words and ended no
 * turn (gfx/input/stall.touch.spec.ts; nine of 129 taps of one played run on a loaded machine).
 */
export function whenHeld(from: number, ms: number, held: () => void): () => void {
  let due = 0, late = 0;
  let timer: ReturnType<typeof setTimeout>;
  const wait = (left: number): void => {
    due = eventNow() + left;
    timer = setTimeout(run, left);
  };
  function run(): void {
    if (eventNow() - due > LATE_MS && late++ < HEARS) wait(HEAR_MS);
    else held();
  }
  const since = eventNow() - from;
  wait(Math.max(since > LATE_MS ? HEAR_MS : 0, ms - since));
  return () => clearTimeout(timer);
}

/** The parts of a pointer's event a hold reads. */
export type PressPoint = { readonly pointerId: number; readonly clientX: number; readonly clientY: number; readonly timeStamp: number };

/** Whether the press that landed at `down` and lifted at `up` is a tap: short, and still. */
export const isTap = (down: PressPoint, up: PressPoint): boolean => up.timeStamp - down.timeStamp < TIP_PRESS_MS && Math.hypot(up.clientX - down.clientX, up.clientY - down.clientY) <= TIP_SLOP;

/**
 * A game's own hold: `held` runs once the press `at` has stood `ms` within `slop` px of where it began. It is read from
 * `on`, the page's window, since a press that a drag takes over tells its control nothing more. Returns how to call it off.
 */
export function holdPress(on: EventTarget, at: PressPoint, slop: number, ms: number, held: () => void): () => void {
  const own = (e: Event): PressPoint | null => ((e as unknown as PressPoint).pointerId === at.pointerId ? (e as unknown as PressPoint) : null);
  const move = (e: Event): void => {
    const p = own(e);
    if (p !== null && Math.hypot(p.clientX - at.clientX, p.clientY - at.clientY) > slop) stop();
  };
  const end = (e: Event): void => {
    const p = own(e);
    if (p === null) return;
    stop();
    // A finger that stood its time out behind a busy page has held, though no timer ran.
    if (e.type === "pointerup" && p.timeStamp - at.timeStamp >= ms) held();
  };
  const unheld = whenHeld(at.timeStamp, ms, () => {
    stop();
    held();
  });
  const stop = (): void => {
    unheld();
    on.removeEventListener("pointermove", move, { capture: true });
    for (const over of ["pointerup", "pointercancel"]) on.removeEventListener(over, end, { capture: true });
  };
  on.addEventListener("pointermove", move, { capture: true });
  for (const over of ["pointerup", "pointercancel"]) on.addEventListener(over, end, { capture: true });
  return stop;
}
