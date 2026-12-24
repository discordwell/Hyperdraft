// A press made for the page that is about to come. Once a run is lost its end is on its way, and a player who has seen
// that goes to where its first control is about to stand (`Views.ahead`): such a press is one on that control, kept until
// the page is there to take it.
//
// Regression (the Beast, filmed on a Mac, 2026-12-23): SHOOT IT AGAIN pressed as its page came, before it was drawn, was
// lost twice: on the page that went it was a press on nothing, and on the one that came the control had stood for no time.

export type Point = { readonly clientX: number; readonly clientY: number };
type Press = Point & { readonly pointerId: number };

/** What it asks of the page. */
export type AheadPage<E> = {
  /** The control by its name (`data-control`), where it stands on the page now; null with none. */
  control(name: string): E | null;
  /** Whether a press at that point lands on it. */
  over(control: E, at: Point): boolean;
};

/** How far a press moves, in the window's pixels, before it is a drag. */
const STEADY = 12;

export class PressAhead<E> {
  private kept: (Press & { readonly control: string; up: boolean }) | null = null;
  private readonly page: AheadPage<E>;

  constructor(page: AheadPage<E>) {
    this.page = page;
  }

  /**
   * A press begins; `control`: what the page about to come offers first, or null while none is on its way. It is kept for
   * that page: anywhere until that stands, and then on the control alone while it still `waits` to take one. Whether it is
   * on the control, and so nobody else's.
   */
  begins(e: Press, control: string | null, waits: (control: E) => boolean): boolean {
    this.kept = null;
    if (control === null) return false;
    const stands = this.page.control(control), on = stands !== null && this.page.over(stands, e) && waits(stands);
    if (stands === null || on) this.kept = { pointerId: e.pointerId, clientX: e.clientX, clientY: e.clientY, control, up: false };
    return on;
  }

  /** It is let go; one that moved, or that the browser took, presses nothing. */
  ends(e: Press, taken = false): void {
    const k = this.kept;
    if (k === null || k.pointerId !== e.pointerId) return;
    if (taken || Math.hypot(e.clientX - k.clientX, e.clientY - k.clientY) > STEADY) this.kept = null;
    else k.up = true;
  }

  /** The control a kept press presses now, once: null until its page stands, and where the press was beside it. */
  lands(): E | null {
    const k = this.kept;
    if (k === null || !k.up) return null;
    const stands = this.page.control(k.control);
    if (stands === null) return null;
    this.kept = null;
    return this.page.over(stands, k) ? stands : null;
  }
}

/** The page in the browser. */
export const browserAhead: AheadPage<HTMLElement> = {
  control: (name) => document.querySelector<HTMLElement>(`[data-control="${name}"]`),
  over: (control, at) => control.contains(document.elementFromPoint(at.clientX, at.clientY)),
};
