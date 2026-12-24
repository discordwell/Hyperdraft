// A finger's hold on a phone's own control (the YARD kit, beast stage 2, mender round 1, 2026-12-19): what a press held
// still opens, read from the whole page's pointer events, not the control's own. A press that starts a drag hands the
// pointer to the drag, so the control hears no move or lift after it; the page's window hears every one.
// Regression (the beast-phone verifier, r1): in Chromium a hand card dragged off the bottom of the screen and let go
// opened its sheet 450 ms after the press, as the tab never heard the finger move or lift.

import { TIP_PRESS_MS, TIP_SLOP, tips } from "../../../../packages/shell/src/ui/Tip.tsx";
import { cancelDrags, drags } from "../../../../packages/shell/src/ui/drag.ts";
import { whenHeld } from "../../../../packages/shell/src/ui/hold.ts";

/** The parts of a pointer event the hold reads. */
type PointerAt = { readonly pointerId: number; readonly clientX: number; readonly clientY: number; readonly timeStamp: number };

/**
 * Starts a hold for the press `at`: `hold` runs once the press has stood `ms` within `slop` px of where it began, unless
 * that pointer moves past the slop, lifts or is cancelled first, as `on` (the window) hears it. Returns the cancel.
 */
export function holdPress(on: EventTarget, at: PointerAt, slop: number, ms: number, hold: () => void): () => void {
  let unheld = (): void => {};
  const move = (e: Event): void => {
    const p = e as unknown as PointerAt;
    if (p.pointerId === at.pointerId && Math.hypot(p.clientX - at.clientX, p.clientY - at.clientY) > slop) cancel();
  };
  const end = (e: Event): void => {
    const p = e as unknown as PointerAt;
    if (p.pointerId !== at.pointerId) return;
    cancel();
    // A finger that stood the time out behind a busy page has held: its own stamps say so, though no timer ran.
    if (e.type === "pointerup" && p.timeStamp - at.timeStamp >= ms) hold();
  };
  const off = (): void => {
    on.removeEventListener("pointermove", move, { capture: true });
    on.removeEventListener("pointerup", end, { capture: true });
    on.removeEventListener("pointercancel", end, { capture: true });
  };
  const cancel = (): void => {
    unheld();
    off();
  };
  on.addEventListener("pointermove", move, { capture: true });
  on.addEventListener("pointerup", end, { capture: true });
  on.addEventListener("pointercancel", end, { capture: true });
  unheld = whenHeld(at.timeStamp, ms, () => {
    off();
    hold();
  });
  return cancel;
}

/**
 * What a finger that reads a card does: `show` once it has stood, `done` as it lifts, slides off the card or is taken
 * away; `stood` false where it had gone on before its time and a busy page heard it late, so it was a tap or a drag.
 */
export type HeldRead = { readonly show: () => void; readonly done: (stood: boolean) => void };

/**
 * What a hold on the card that stands picked does: `open` its page, which stays as the finger lifts; `shut` it again where
 * a busy page heard a tap or a drag late. Regression (played by finger, 2026-12-23): a tap that puts the card back opened
 * its page over the fight.
 */
export const opensPage = (open: () => void, shut: () => void): HeldRead => ({ show: open, done: (stood) => void (stood || shut()) });

/**
 * A finger's hold that reads while it is down (as asked, 2026-12-23): `show` once the press has stood `ms` within `slop`
 * px, `done` once that finger lifts, leaves the card (`over`) or is taken away. A tap heard late behind a busy page stays
 * a tap: there is no finger left to read for. Returns the cancel, which ends a read under way.
 * Regression (2026-12-23): a finger that strayed 7 px as it stood had lifted the card, and the sheet opened over the drag:
 * slid away, the card was played unseen behind the sheet. A finger that stands reads, and its drag is over.
 * Regression (2026-12-23, a fight played by finger): on a page busy for half a second a quick drag's first move was heard
 * after the hold's timer, and the card was read and put back. The finger's own stamps say it moved in time: its drag,
 * which waits for its first move, goes on. So the hold is heard before the drag: call this first.
 */
export function holdReads(on: EventTarget, at: PointerAt, slop: number, ms: number, over: (x: number, y: number) => boolean, read: HeldRead): () => void {
  let lifted = false;
  let reading = false;
  const off = (): void => {
    on.removeEventListener("pointermove", move, { capture: true });
    on.removeEventListener("pointerup", end, { capture: true });
    on.removeEventListener("pointercancel", end, { capture: true });
  };
  const stop = (stood = true): void => {
    off();
    if (!reading) return;
    reading = false;
    read.done(stood);
  };
  const inTime = (p: PointerAt): boolean => p.timeStamp - at.timeStamp < ms;
  const move = (e: Event): void => {
    const p = e as unknown as PointerAt;
    if (!reading || p.pointerId !== at.pointerId) return;
    if (inTime(p)) {
      if (Math.hypot(p.clientX - at.clientX, p.clientY - at.clientY) > slop) stop(false);
      return;
    }
    cancelDrags();
    if (!over(p.clientX, p.clientY)) stop();
  };
  const end = (e: Event): void => {
    const p = e as unknown as PointerAt;
    if (p.pointerId !== at.pointerId) return;
    lifted = true;
    stop(!inTime(p));
  };
  // Heard before the hold's own, so a late lift is known as one.
  on.addEventListener("pointermove", move, { capture: true });
  on.addEventListener("pointerup", end, { capture: true });
  on.addEventListener("pointercancel", end, { capture: true });
  const unheld = holdPress(on, at, slop, ms, () => {
    if (lifted) return;
    reading = true;
    if (drags.get() !== null) cancelDrags();
    tips.clear();
    read.show();
  });
  return () => {
    unheld();
    stop();
  };
}

/** The hold of a finger on a part of a page that is not dragged: `down` its press, `stop` as the part goes. */
export type HoldOpens = { readonly down: (e: { readonly pointerType: string; readonly nativeEvent: PointerAt }) => void; readonly stop: () => void };

/** A part whose hold does `open` in place of its tooltip, which the same press may have opened. A mouse holds nothing: it has its hover. */
export function holdOpens(on: () => EventTarget, open: () => void): HoldOpens {
  let unheld = (): void => {};
  return {
    down: (e) => {
      unheld();
      if (e.pointerType === "mouse") return;
      unheld = holdPress(on(), e.nativeEvent, TIP_SLOP, TIP_PRESS_MS, () => {
        tips.clear();
        open();
      });
    },
    stop: () => unheld(),
  };
}

/**
 * A sheet's ground shuts the sheet on a tap that began on the ground: the click of a press that began elsewhere (the hold
 * on a hand tab that opened the sheet under the finger) shuts nothing. Regression (the beast-phone verifier, r1): a
 * hold on a tab opened its sheet at 450 ms, and the release's click landed on the sheet's ground and shut it.
 */
export function groundPress(): { readonly down: (onGround: boolean) => void; readonly click: (onGround: boolean) => boolean } {
  let began = false;
  return {
    down: (onGround) => void (began = onGround),
    click: (onGround) => {
      const shuts = onGround && began;
      began = false;
      return shuts;
    },
  };
}
