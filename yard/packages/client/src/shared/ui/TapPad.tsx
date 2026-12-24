// A part tapped for its words but drawn smaller than a tap (a chip, a fact, a count) is pressed, on a phone, as a tap's
// size (DESIGN 1.1 "Sizes"): an invisible pad inside it reaches out to PHONE.tap on each side it falls short, centred on
// it, so the part stands where it stood and draws as it drew. On desk there is no pad. Its part must be positioned:
// spread `tapPad.style` (position: relative on a phone) on it. A container that draws its parts smaller by a transform
// (a row of intent chips fitted to its slot, the case band fitted to the screen) says so with `tapScale(k)`, and the
// pads inside it reach out by a tap over k, so the finger still meets a tap's size on the glass.

import type { CSSProperties, ReactNode } from "react";
import { PHONE, useForm } from "../layout/phone.ts";

/** Each side of the pad: no nearer than the part's own edge, and half a tap (on the glass) from its middle. */
const EDGE = `min(0px, calc(50% - ${PHONE.tap / 2}px / var(--tap-k, 1)))`;
const PAD: CSSProperties = { position: "absolute", top: EDGE, bottom: EDGE, left: EDGE, right: EDGE };
const POSITIONED: CSSProperties = { position: "relative" };
const NONE: CSSProperties = {};

type Box = { readonly left: number; readonly top: number; readonly right: number; readonly bottom: number };

/** Which of these a point is on, or nearest to; between two it is on, or as near, the one whose middle is nearer. */
export function nearestOf(boxes: readonly Box[], x: number, y: number): number {
  const off = (b: Box): number => Math.hypot(Math.max(b.left - x, 0, x - b.right), Math.max(b.top - y, 0, y - b.bottom));
  const mid = (b: Box): number => Math.hypot((b.left + b.right) / 2 - x, (b.top + b.bottom) / 2 - y);
  return boxes.reduce((best, b, i) => (off(b) - off(boxes[best]!) || mid(b) - mid(boxes[best]!)) < 0 ? i : best, 0);
}

/**
 * The pad a finger at (x, y) means, where it landed on `on`: parts that stand closer than a tap have pads that lie over one
 * another, and the uppermost took every press between them. Null where it means the one it landed on, or landed on no pad.
 * Only among those `alike` says do the same on a press. Regression (a reader of every sign, 2026-12-24): on a lead's card
 * Captain Toomey's favor, held, gave the words of the card thrown out beside it.
 */
export function padMeant(on: Element | null, x: number, y: number, alike: (a: Element, b: Element) => boolean): Element | null {
  // A test's own page has no such thing to ask.
  if (on?.hasAttribute?.("data-tap-pad") !== true) return null;
  const pads = [on, ...document.elementsFromPoint(x, y).filter((p) => p !== on && p.hasAttribute("data-tap-pad") && alike(on, p))];
  const meant = pads[nearestOf(pads.map((p) => p.parentElement!.getBoundingClientRect()), x, y)]!;
  return meant === on ? null : meant;
}

/** The style a container adds when it draws its parts at `k` of their size by a transform; nothing at full size. */
export function tapScale(k: number): CSSProperties {
  return k < 1 ? ({ "--tap-k": k } as CSSProperties) : NONE;
}

/**
 * The pad for a part that is a tip's anchor (`anchor`), on a phone: `style` for the part and `node`, its last child.
 * Off a phone, or for a part that is no anchor, nothing.
 */
export function useTapPad(anchor: boolean): { readonly style: CSSProperties; readonly node: ReactNode } {
  const on = useForm() === "phone" && anchor;
  return on ? { style: POSITIONED, node: <span data-tap-pad="" aria-hidden="true" style={PAD} /> } : { style: NONE, node: null };
}
