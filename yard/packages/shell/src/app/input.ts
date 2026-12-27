// Which way the player last reached the page (ui-v2 D19, section 8; the YARD kit's touch rules, DESIGN 1.3): the
// mouse, a finger (or a pen, which has no hover either), or the keys. The page's root carries it as `data-input`, for
// CSS (keycaps, the page under a finger, theme/touch.ts) and for the harness; `useInputKind` gives it to words that name
// the gesture ("Tap" / "Click"). Before any input it is the device's: a coarse pointer is a finger.
//
// "Key hints show as keycaps only while the keyboard was the last input." A keycap (`.keycap`) is drawn only while the
// keyboard was the last input, so a mouse or touch player never sees one (screen look 1: the slot numbers showed with
// no key ever pressed). A letter's keycap (`.keycap .letter`: D, X, S, Z, E) shows only on the control that has the
// keyboard's focus, and in its tooltip: five letters at rest on every screen were five words (screen look 2, defect 8).
// A number's keycap (a card's, a slot's) shows whenever the keyboard was the last input.

import { useSyncExternalStore } from "react";

/** The input last used. */
export type InputKind = "mouse" | "touch" | "keys";

/** The attribute on the page's root that says the last input. */
export const INPUT_ATTR = "data-input";

/** The rule that hides every keycap until a key is used. Installed with the encounter's styles and the run screens'. */
export const KEYCAP_CSS = `:root:not([${INPUT_ATTR}="keys"]) .keycap { display: none !important; }
.keycap.letter { display: none !important; }
:root[${INPUT_ATTR}="keys"] :focus-visible .keycap.letter { display: inline-flex !important; }`;

/** The device's own pointer, before any input: a coarse one (a finger) is touch. */
function deviceKind(): InputKind {
  return typeof matchMedia === "function" && matchMedia("(pointer: coarse)").matches ? "touch" : "mouse";
}

let kind: InputKind | null = null;
const listeners = new Set<() => void>();

/** The input last used (the device's own pointer before any). */
export function inputKind(): InputKind {
  kind ??= deviceKind();
  return kind;
}

/**
 * The kind a pointer's press is: a mouse's, or a finger's (a pen's too: it has no hover a player can rest on); null for
 * a pointer that names no kind (a script's event).
 */
export function kindOfPointer(pointerType: string): InputKind | null {
  return pointerType === "mouse" ? "mouse" : pointerType === "touch" || pointerType === "pen" ? "touch" : null;
}

function subscribe(fn: () => void): () => void {
  listeners.add(fn);
  return () => listeners.delete(fn);
}

/** The input last used, for words that name the device's gesture ("Tap", not "Click"); drawn again when it changes. */
export function useInputKind(): InputKind {
  return useSyncExternalStore(subscribe, inputKind, inputKind);
}

/** Sets the input last used (a test's, or the page's own listeners'). */
export function setInputKind(next: InputKind, doc: Document | undefined = globalThis.document): void {
  if (doc !== undefined && doc.documentElement.getAttribute(INPUT_ATTR) !== next) doc.documentElement.setAttribute(INPUT_ATTR, next);
  if (kind === next) return;
  kind = next;
  for (const l of [...listeners]) l();
}

/** The control a pointer pressed last, until the keys go on from it. */
let pressed: Element | null = null;

/**
 * Whether the keys stand on this control only because a pointer pressed it: a browser leaves the focus there, and no key
 * has gone to it. Enter would press it a second time (app/keys.ts `pressesAgain`).
 */
export const leftByPointer = (el: Element): boolean => el === pressed;

/** Marks the page with the last input from now on, starting from the device's; returns the uninstall. A no-op without a document (Node). */
export function trackInput(doc: Document | undefined = globalThis.document): () => void {
  if (doc === undefined) return () => {};
  setInputKind(inputKind(), doc);
  // Modifier keys alone (a screenshot shortcut, Shift held over a click) are not the keyboard being used, nor is Escape:
  // it shuts what lies over the page and goes to nothing. Regression (a player by hand, 2026-12-27): the list of her
  // cards was opened by mouse and shut by Escape, and a ring stayed round the sign that had opened it.
  const onKey = (e: KeyboardEvent) => {
    if (e.key === "Tab") pressed = null;
    if (!["Shift", "Control", "Alt", "Meta", "Escape"].includes(e.key)) setInputKind("keys", doc);
  };
  const onPointer = (e: PointerEvent) => {
    pressed = typeof Element !== "undefined" && e.target instanceof Element ? e.target.closest("button") : null;
    const k = kindOfPointer(e.pointerType);
    if (k !== null) setInputKind(k, doc);
  };
  doc.addEventListener("keydown", onKey, { capture: true });
  doc.addEventListener("pointerdown", onPointer, { capture: true });
  return () => {
    doc.removeEventListener("keydown", onKey, { capture: true });
    doc.removeEventListener("pointerdown", onPointer, { capture: true });
  };
}
