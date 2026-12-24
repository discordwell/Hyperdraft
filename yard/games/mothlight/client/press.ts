// Every control of the game gives under the hand: it goes down as the mouse's button or the finger does, with a sound,
// and comes up as that is let go. Let go beside it, or once the page has begun to scroll under the finger, it has come up
// already and nothing happens. What takes no press stays where it is and says why (ui/refused.ts).
//
// The way down and up is added to what the control's own rules do with it, so a board that leans or a lamp that swells
// under the pointer keeps that; what it is made of is its own sheet's. The sound is played here and not by the shell's
// touches (audio/index.ts), which know a finger's press only once it is over.

import { DOWN } from "../../../packages/shell/src/ui/pressed.ts";
import { play } from "./audio/hand.ts";
import { watchPointing } from "./pointing.ts";
import { AIM_CSS } from "./skin/aim.ts";
import { ANSWERS, PRESS_CSS } from "./skin/press.ts";
import { grows } from "./skin/grows.ts";

const SHUT = ":disabled, [aria-disabled=true], [data-why-not], [inert] *";

const DOWN_MS = 45, UP_MS = 200;
/** How far a finger may stray and still press, in the window's px. */
const STRAY = 12;
/** A thing about as large as this has the sound as it was drawn; a wide board's is lower, a small lamp's higher. */
const MIDDLING = 118;

type Look = { readonly transform: string; readonly filter: string };
const REST: Look = { transform: "none", filter: "none" }, OVER: Look = { transform: "translateY(-1.5px) scale(1.01)", filter: "brightness(1.08)" };

type Held = { readonly el: HTMLElement; readonly box: DOMRect; readonly x: number; readonly y: number; readonly mouse: boolean; heard: boolean; down: Animation | null };
const holding = (el: HTMLElement, at: { readonly x: number; readonly y: number }, mouse: boolean): Held => ({ el, box: el.getBoundingClientRect(), x: at.x, y: at.y, mouse, heard: false, down: null });

/** The control a press at `el` goes to, or null where none there takes one. */
export function givesAt(el: Element | null): HTMLElement | null {
  const it = el?.closest<HTMLElement>("button, [role=button]") ?? null;
  return it === null || !it.matches(ANSWERS) || it.closest(SHUT) !== null ? null : it;
}

const holdsCard = (el: Element): boolean => el.querySelector("[data-card]") !== null;

/** How it stands when it is down: a wide board loses no more of its width than a small one. */
const sunk = ({ el, box }: Held): Look =>
  holdsCard(el) ? { transform: "translateY(4px) scale(0.97)", filter: "brightness(0.86)" } : { transform: `translateY(5px) scale(${Math.max(0.93, 1 - 9 / Math.max(box.width, 1)).toFixed(3)})`, filter: "brightness(0.74)" };

/** Whether a finger that goes down here may be about to scroll. */
function scrolls(from: Element): boolean {
  for (let el: Element | null = from; el !== null; el = el.parentElement) {
    const { overflowX, overflowY } = getComputedStyle(el);
    if ((/auto|scroll/.test(overflowY) && el.scrollHeight > el.clientHeight) || (/auto|scroll/.test(overflowX) && el.scrollWidth > el.clientWidth)) return true;
  }
  return false;
}

function sink(held: Held): void {
  if (held.down === null && typeof held.el.animate === "function") held.down = held.el.animate([REST, sunk(held)], { duration: DOWN_MS, easing: "ease-out", fill: "forwards", composite: "add" });
}

function rise(held: Held): void {
  if (held.down === null) return;
  held.down.cancel();
  held.down = null;
  if (held.el.isConnected) held.el.animate([{ ...sunk(held), easing: "cubic-bezier(0.2, 0.7, 0.4, 1)" }, { ...OVER, offset: 0.55, easing: "ease-in-out" }, REST], { duration: UP_MS, composite: "add" });
}

function hear(held: Held): void {
  if (held.heard) return;
  held.heard = true;
  const { width, height } = held.box, size = Math.sqrt(width * height);
  play(holdsCard(held.el) ? "press.card" : "press.down", size === 0 ? {} : { rate: Math.min(1.3, Math.max(0.76, (MIDDLING / size) ** 0.4)) });
}

/** Has every control of the page give. Returns what stops it. */
export function watchPress(doc: Document): () => void {
  let held: Held | null = null;
  const within = (e: PointerEvent, { box, x, y, mouse }: Held): boolean =>
    mouse ? e.clientX >= box.left && e.clientX <= box.right && e.clientY >= box.top && e.clientY <= box.bottom : Math.hypot(e.clientX - x, e.clientY - y) <= STRAY;
  const drop = (): void => {
    if (held !== null) rise(held);
    held = null;
  };
  const down = (e: PointerEvent): void => {
    drop();
    const el = e.button === 0 && e.isPrimary ? givesAt(e.target as Element) : null;
    if (el === null) return;
    held = holding(el, { x: e.clientX, y: e.clientY }, e.pointerType === "mouse");
    if (held.mouse || !scrolls(el)) hear(held);
    sink(held);
  };
  const move = (e: PointerEvent): void => {
    if (held === null) return;
    if (within(e, held)) sink(held);
    else rise(held);
  };
  // One that makes no click comes up at once: a mouse's follows in the same breath, a finger's a moment later.
  const up = (): void => {
    const one = held;
    setTimeout(() => { if (held === one) drop(); }, one?.mouse === false ? 80 : 0);
  };
  // One that does stays down until what it began is seen (ui/pressed.ts).
  const click = (e: MouseEvent): void => {
    const el = givesAt(e.target as Element);
    if (el === null) return;
    const one = held?.el === el ? held : holding(el, { x: 0, y: 0 }, false);
    held = null;
    hear(one);
    sink(one);
    const look = (): void => {
      if (el.isConnected && el.hasAttribute(DOWN)) requestAnimationFrame(look);
      else rise(one);
    };
    setTimeout(look, 0);
  };
  const on = { capture: true, passive: true } as const;
  doc.addEventListener("pointerdown", down, on);
  doc.addEventListener("pointermove", move, on);
  doc.addEventListener("pointerup", up, on);
  doc.addEventListener("pointercancel", drop, on);
  doc.addEventListener("click", click, on);
  return () => {
    doc.removeEventListener("pointerdown", down, on);
    doc.removeEventListener("pointermove", move, on);
    doc.removeEventListener("pointerup", up, on);
    doc.removeEventListener("pointercancel", drop, on);
    doc.removeEventListener("click", click, on);
  };
}

/** The hand on the page, once for it; nothing in Node, where tests render to markup. */
export function installPress(doc: Document | undefined = globalThis.document): void {
  if (doc === undefined) return;
  const el = doc.createElement("style");
  el.id = "mothlight-press";
  el.textContent = grows(PRESS_CSS + AIM_CSS);
  doc.head.appendChild(el);
  watchPress(doc);
  watchPointing(doc);
}
