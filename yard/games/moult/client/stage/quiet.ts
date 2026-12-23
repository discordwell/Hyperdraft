// The mouse lies where the player pressed last, on the map or on a card, when a hand is dealt under it. Nothing answers it
// there until it has been moved after the deal is done (the lead, 2026-12-23): no card stands up large over two others,
// and no tip opens over a foe that has not been seen yet. A press is a press all the while.

/** So far it has to go before it is moved, px: a hand resting on the mouse is not one that points. */
const MOVES = 3;
const POINTS = ["pointerover", "pointerout", "pointerenter", "pointerleave", "pointermove", "mouseover", "mouseout", "mouseenter", "mouseleave", "mousemove"] as const;

let on = false, dealing = false;
let at = { x: 0, y: 0 }, lay = { x: 0, y: 0 }, mouse = false;
/** What it was on when it fell quiet. */
let was: Element | null = null;

const under = (): Element | null => document.elementFromPoint(at.x, at.y);

function answers(): void {
  on = false;
  const now = under();
  if (now === null || now === was) return;
  const init = { bubbles: true, cancelable: true, composed: true, pointerType: "mouse", pointerId: 1, isPrimary: true, clientX: at.x, clientY: at.y };
  // What it left meanwhile is told so, and what it is on now that it is there.
  const left = was !== null && was.isConnected ? was : null;
  if (left !== null) left.dispatchEvent(new PointerEvent("pointerout", { ...init, relatedTarget: now }));
  else now.dispatchEvent(new PointerEvent("pointerover", init));
}

function hears(e: MouseEvent): void {
  const kind = (e as PointerEvent).pointerType;
  if (!e.isTrusted || (kind !== undefined && kind !== "mouse")) return;
  if (e.type === "pointermove") {
    mouse = true;
    at = { x: e.clientX, y: e.clientY };
  }
  if (!on) return;
  if (e.type === "pointermove" && !dealing && Math.hypot(at.x - lay.x, at.y - lay.y) > MOVES) return answers();
  e.stopImmediatePropagation();
}

export const quiet = {
  /** A hand is being dealt; `fresh`: on a page that has only just come up, which knows nothing of the mouse yet. */
  falls(fresh: boolean): void {
    if (on || !mouse) return;
    on = true;
    dealing = true;
    lay = at;
    was = fresh ? null : under();
  },
  /** Whether the step still plays: once a frame. Where the mouse lies as it ends is where it has to be moved from. */
  plays(now: boolean): void {
    if (dealing && !now) lay = at;
    dealing = now;
  },
  is: (): boolean => on,
};

if (typeof window !== "undefined") for (const p of POINTS) window.addEventListener(p, hears as EventListener, { capture: true });
