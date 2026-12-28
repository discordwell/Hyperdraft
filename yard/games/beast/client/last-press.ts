// END TURN comes up where the story's CONTINUE stood, and a player who taps through the story taps it once more. Such a press ends
// no turn while his whole hand lies there unplayed: it says so, and the next one ends it (cage.tsx `EndsAsSaid`).
//
// Regression (2026-12-27): one tap too many on the opening story ended the first turn with five cards unplayed. The half second
// a control waits as it comes up (index.tsx `settleMs`) is shorter than anybody takes from page to page.

/** A press: where in the window, and whether it was on the page of a fight. */
type Press = { readonly x: number; readonly y: number; readonly fight: boolean };

/** How far from the one before it a press may lie that is made without looking. */
const NEAR = 24;

/** The last two presses of a finger or a mouse, for whether the last is the one before it made once more. */
export class LastPresses {
  private before: Press | null = null;
  private last: Press | null = null;

  pressed(p: Press): void {
    this.before = this.last;
    this.last = p;
  }

  /** Whether the last press came down where the one before it did, and that one was not yet on the page of a fight. */
  goesOnBlind(): boolean {
    const { before, last } = this;
    return before !== null && last !== null && !before.fight && Math.hypot(last.x - before.x, last.y - before.y) <= NEAR;
  }
}

export const lastPresses = new LastPresses();

if (typeof window !== "undefined" && typeof window.addEventListener === "function")
  window.addEventListener("pointerdown", (e) => lastPresses.pressed({ x: e.clientX, y: e.clientY, fight: e.target instanceof Element && e.target.closest('[data-region="fight"]') !== null }), { capture: true, passive: true });
