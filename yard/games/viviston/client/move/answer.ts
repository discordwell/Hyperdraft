// Everything that can be pressed answers in one way, wherever it is: a touch so soft under the pointer that one would only
// miss it, a press that gives, and what cannot be had says what is missing (`refuse.ts`).

import type { Answers } from "./refuse.ts";
import { refuse } from "./refuse.ts";

/** The pointer has to lie on a thing for so long before it is felt, and two things are never felt nearer than that: a quick sweep over many of them is silent. ms */
const RESTS = 50, APART = 90;
type Says = { readonly feels: () => void; readonly lay: (how: { readonly gain: number }) => void } & Answers;
let sound: Says;

const button = (e: Event): HTMLElement | null => (e.target instanceof Element ? e.target.closest<HTMLElement>("button:not(:disabled)") : null);

let on: unknown = null;
/** Where the mouse was last. An event that says a thing is newly under it does not say whether the mouse moved or the page. */
let was = { x: -1, y: -1 };
let felt = 0;
let resting: ReturnType<typeof setTimeout> | undefined;
/** The mouse lies on this now, a button or a thing of the fight's (`fight/mount.ts`), or on nothing: null. `moved`: it was the mouse that came to it. */
export function touches(it: unknown, moved: boolean, feel: () => void): void {
  if (it === on) return;
  on = it;
  clearTimeout(resting);
  if (it === null || !moved) return;
  resting = setTimeout(() => {
    felt = performance.now();
    feel();
  }, Math.max(RESTS, felt + APART - performance.now()));
}
function over(e: PointerEvent): void {
  const el = button(e), moved = e.clientX !== was.x || e.clientY !== was.y;
  was = { x: e.clientX, y: e.clientY };
  // A finger feels nothing before it presses, and a page that comes under a mouse that lies still has not been pointed at.
  touches(el, moved && e.pointerType === "mouse", () => { if (el?.isConnected === true) sound.feels(); });
}

function refused(e: PointerEvent): void {
  const no = e.button === 0 && e.target instanceof Element ? e.target.closest<HTMLElement>('.hf-choice[data-can="false"], .hf-undo:disabled') : null;
  if (no !== null) refuse(no, sound);
}

/** An act of the run and a step back say their own (`sound/mouth.ts`): every other button is heard as softly as it matters. */
function press(e: MouseEvent): void {
  const el = button(e);
  if (el !== null && !el.matches('[data-action-key], [data-control="undo"]')) sound.lay({ gain: -5 });
}

export function answers(says: Says): void {
  sound = says;
  addEventListener("pointerover", over, true);
  addEventListener("pointermove", (e) => { was = { x: e.clientX, y: e.clientY }; }, { capture: true, passive: true });
  addEventListener("pointerdown", refused, true);
  addEventListener("click", press, true);
}
