// Which way the player last reached the page (ui-v2 D19, section 8; the YARD kit's touch rules, DESIGN 1.3): the
// mouse, a finger (or a pen), or the keys. The page's root carries it as `data-input="mouse" | "touch" | "keys"`, for
// CSS (keycaps; the page under a finger, theme/touch.ts) and for the harness; `useInputKind` gives it to words that name
// the gesture ("Tap" / "Click"). Before any input it is the device's: a coarse pointer is a finger. "Key hints show as
// keycaps only while the keyboard was the last input" (KEYCAP_CSS).
//
// The shell's app/input.ts is this fork's old input.ts grown by the touch rules, and holds only React, so it is
// imported whole: the attribute, the keycap rule and the tracking are one for both clients. Before it, this file marked
// a pointer press "pointer"; only "keys" was ever read.

export type { InputKind } from "../../../../shell/src/app/input.ts";
export { INPUT_ATTR, KEYCAP_CSS, inputKind, kindOfPointer, setInputKind, trackInput, useInputKind } from "../../../../shell/src/app/input.ts";

import type { InputKind } from "../../../../shell/src/app/input.ts";

/** The gesture a sentence names, by the input in use (touch rule 6): "Tap" for a finger, "Click" otherwise. */
export function pressWord(kind: InputKind, capital = true): string {
  const w = kind === "touch" ? "tap" : "click";
  return capital ? w[0]!.toUpperCase() + w.slice(1) : w;
}
