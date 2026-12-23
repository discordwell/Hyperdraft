// Everything that can be pressed answers in one way, wherever it is: a touch so soft under the pointer that one would only
// miss it, a press that gives, and what cannot be had says so by a shake of the head and shows what is short.

import type { No } from "../../rules/observe.ts";
import { pace } from "./pace.ts";

/** The pointer has to lie on a thing for so long before it is felt, and two things are never felt nearer than that: a quick sweep over many of them is silent. ms */
const RESTS = 50, APART = 90;
/** What a thing is short of, and where in the bar that stands. */
const SHORT: Readonly<Partial<Record<No, "racks" | "blood">>> = { racks: "racks", containers: "racks", whole: "blood", blood: "blood" };

type Says = { readonly feels: () => void; readonly lay: (how: { readonly gain: number }) => void; readonly no: () => void };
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

const SHAKE = [0, -10, 8, -4, 0].map((x) => ({ translate: `${x}px 0` }));
const SWELL = [{ scale: 1 }, { scale: 1.16, offset: 0.35 }, { scale: 1 }];
function refused(e: PointerEvent): void {
  const no = e.button === 0 && e.target instanceof Element ? e.target.closest<HTMLElement>('.hf-choice[data-can="false"], .hf-undo:disabled') : null;
  if (no === null) return;
  sound.no();
  const duration = 300 * pace();
  if (duration === 0) return;
  no.animate(SHAKE, { duration, easing: "ease-in-out" });
  const why = no.querySelector<HTMLElement>("[data-why], .hf-why");
  why?.animate(SWELL, { duration: duration * 1.4 });
  const short = SHORT[(no.dataset["why"] ?? "done") as No];
  if (short !== undefined) document.querySelector(`.hf-bar [data-value-of="${short}"] > .hf-turns`)?.animate([{ scale: 1 }, { scale: 1.25, color: "#ff9384", offset: 0.35 }, { scale: 1 }], { duration: duration * 1.8 });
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
