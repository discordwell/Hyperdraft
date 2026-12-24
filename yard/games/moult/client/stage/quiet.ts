// The mouse lies where the player pressed last, on the map or on a card, when a hand is dealt under it. Nothing answers it
// there until it has been moved after the deal is done (the lead, 2026-12-23): no card stands up large over two others,
// and no tip opens over a foe that has not been seen yet. A press is a press all the while.
//
// But a mouse that was brought to a beast or a sign while a turn still played, and rests on it as the page settles, has
// pointed: it is answered then, without another move. Over the hand it is not, for the reason above. (A player,
// 2026-12-23: "The big tip on the beast stays away if the pointer is already resting there.")

/** So far it has to go before it is moved, px: a hand resting on the mouse is not one that points. */
const MOVES = 3;
const POINTS = ["pointerover", "pointerout", "pointerenter", "pointerleave", "pointermove", "mouseover", "mouseout", "mouseenter", "mouseleave", "mousemove"] as const;

const HAND = "[data-hand]";
/** From a play's end till the shell answers a mouse again (ui/Tip.tsx `quiet`), ms. */
const SETTLES_MS = 120;

let on = false, dealing = false, playing = false;
let at = { x: 0, y: 0 }, lay = { x: 0, y: 0 }, mouse = false;
/** Where it was as the play began. */
let from = at;
/** The page is up and its play has not begun: a mouse that moves by then has moved in it. */
let before = false;
/** What it was on when it fell quiet. */
let was: Element | null = null;

/** The leaf still turns (packages/shell/src/app/turn.ts): what the mouse does then is done on the page that goes. */
const turning = (): boolean => document.documentElement.dataset["turnTo"] !== undefined;
const under = (): Element | null => document.elementFromPoint(at.x, at.y);
const far = (a: typeof at, b: typeof at): boolean => Math.hypot(a.x - b.x, a.y - b.y) > MOVES;
const told = (x: number) => ({ bubbles: true, cancelable: true, composed: true, pointerType: "mouse", pointerId: 1, isPrimary: true, clientX: at.x + x, clientY: at.y });

function answers(): void {
  on = false;
  const now = under();
  if (now === null || now === was) return;
  const init = told(0);
  // What it left meanwhile is told so, and what it is on now that it is there.
  const left = was !== null && was.isConnected ? was : null;
  if (left !== null) left.dispatchEvent(new PointerEvent("pointerout", { ...init, relatedTarget: now }));
  else now.dispatchEvent(new PointerEvent("pointerover", init));
}

/** The play is over and the mouse rests where it was brought meanwhile: what it is on hears a move of it, which its tip waits for. */
function pointed(): void {
  const now = under();
  if (playing || now === null || now.closest(HAND) !== null) return;
  if (on) answers();
  // The first is an enter to what never heard one, the second its move.
  for (const x of [1, 0]) now.dispatchEvent(new PointerEvent("pointermove", told(x)));
}

function hears(e: MouseEvent): void {
  const kind = (e as PointerEvent).pointerType;
  if (!e.isTrusted || (kind !== undefined && kind !== "mouse")) return;
  if (e.type === "pointermove") {
    mouse = true;
    at = { x: e.clientX, y: e.clientY };
    if (turning()) from = lay = at;
  }
  if (!on) return;
  if (e.type === "pointermove" && !dealing && far(at, lay)) return answers();
  e.stopImmediatePropagation();
}

export const quiet = {
  /** A hand is being dealt; `fresh`: on a page that has only just come up, which knows nothing of the mouse yet. */
  falls(fresh: boolean): void {
    if (!playing) [from, before] = [at, true];
    if (on || !mouse) return;
    on = true;
    dealing = true;
    lay = at;
    was = fresh ? null : under();
  },
  /** Whether the step still plays: once a frame. Where the mouse lies as it ends is where it has to be moved from. */
  plays(now: boolean): void {
    if (now && !playing && !before) from = at;
    if (playing && !now && mouse && far(at, from)) setTimeout(pointed, SETTLES_MS);
    playing = now;
    before = false;
    if (dealing && !now) lay = at;
    dealing = now;
  },
  is: (): boolean => on,
  /** Where the mouse is, or null while there has been none. */
  at: (): { readonly x: number; readonly y: number } | null => (mouse ? at : null),
};

if (typeof window !== "undefined") for (const p of POINTS) window.addEventListener(p, hears as EventListener, { capture: true });
