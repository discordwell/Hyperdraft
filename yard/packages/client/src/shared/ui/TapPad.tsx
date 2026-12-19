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
