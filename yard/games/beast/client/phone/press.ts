// A finger's hold on a phone's own control (the YARD kit, beast stage 2, mender round 1, 2026-12-19): what a press held
// still opens, read from the whole page's pointer events, not the control's own. A press that starts a drag hands the
// pointer to the drag, so the control hears no move or lift after it; the page's window hears every one.
// Regression (the beast-phone verifier, r1): in Chromium a hand card dragged off the bottom of the screen and let go
// opened its sheet 450 ms after the press, as the tab never heard the finger move or lift.

/** The parts of a pointer event the hold reads. */
type PointerAt = { readonly pointerId: number; readonly clientX: number; readonly clientY: number };

/**
 * Starts a hold for the press `at`: `hold` runs once the press has stood `ms` within `slop` px of where it began, unless
 * that pointer moves past the slop, lifts or is cancelled first, as `on` (the window) hears it. Returns the cancel.
 */
export function holdPress(on: EventTarget, at: PointerAt, slop: number, ms: number, hold: () => void): () => void {
  let timer: ReturnType<typeof setTimeout> | null = null;
  const move = (e: Event): void => {
    const p = e as unknown as PointerAt;
    if (p.pointerId === at.pointerId && Math.hypot(p.clientX - at.clientX, p.clientY - at.clientY) > slop) cancel();
  };
  const end = (e: Event): void => {
    if ((e as unknown as PointerAt).pointerId === at.pointerId) cancel();
  };
  const off = (): void => {
    on.removeEventListener("pointermove", move, true);
    on.removeEventListener("pointerup", end, true);
    on.removeEventListener("pointercancel", end, true);
  };
  const cancel = (): void => {
    if (timer !== null) clearTimeout(timer);
    timer = null;
    off();
  };
  on.addEventListener("pointermove", move, true);
  on.addEventListener("pointerup", end, true);
  on.addEventListener("pointercancel", end, true);
  timer = setTimeout(() => {
    timer = null;
    off();
    hold();
  }, ms);
  return cancel;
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
