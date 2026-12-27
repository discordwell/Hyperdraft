// Under the mouse, and never where a finger was: a browser leaves `:hover` on what a finger tapped, and on whatever comes to
// lie there next. Regressions (played by finger, 2026-12-27): after a tap on a fish Whisk's second card stood up over the
// first, and one card of a shop stood higher than the others with a green frame, as if it were chosen.

import { INPUT_ATTR } from "../../../packages/shell/src/app/input.ts";

export const HOVER = `:hover:where(:root:not([${INPUT_ATTR}="touch"]) *)`;
