// The phone form's sizes (the YARD kit, DESIGN 1.1 "Sizes"), as the shell's theme/css.ts `PHONE` gives them (copied,
// not imported: that module brings the shell's whole stylesheet). On the phone form a design pixel is a CSS pixel
// (layout/screens.ts `FORMS.phone`), so these are the sizes a finger and an eye meet.

import { createContext, useContext } from "react";
import type { Form, Frame } from "./screens.ts";

/**
 * `tap`: the least side of anything pressed. `bar`: the run bar's height. `text`: the least text size; `rules`: a card's
 * rules text. `u`: the symbols' scale on a phone (ui-v2's floor). `gap`, `edge`: the room between parts and at the box's
 * edges.
 */
export const PHONE = {
  tap: 44,
  bar: 48,
  text: 11,
  rules: 12,
  u: 0.8,
  gap: 8,
  edge: 12,
} as const;

/**
 * A part drawn smaller than a tap (a chip, a pip, a held trophy) pressed as one: padding that makes its box `least` on
 * each side and a negative margin of the same, so it stands where it stood and draws as it drew.
 */
export function pressRoom(drawn: { readonly w: number; readonly h: number }, least: number = PHONE.tap): { readonly padding: string; readonly margin: string } {
  const x = Math.max(0, (least - drawn.w) / 2);
  const y = Math.max(0, (least - drawn.h) / 2);
  return { padding: `${y}px ${x}px`, margin: `${-y}px ${-x}px` };
}

/**
 * The frame the page is drawn in, for the parts that are not handed it as a prop (a card face, an explanation, a drawer, the
 * run bar). Outside an app (a test that renders a part alone) there is none, and the parts draw as on desk.
 */
export const FrameContext = createContext<Frame | null>(null);

/** The frame the page is drawn in, or null outside an app. */
export function useFrameNow(): Frame | null {
  return useContext(FrameContext);
}

/** The form the page is drawn in: desk unless the app's frame says phone. */
export function useForm(): Form {
  return useContext(FrameContext)?.form ?? "desk";
}
