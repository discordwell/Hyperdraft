// The scripted frames (../facts.tsx `script`) for a page test, made once in a run of the tests (packages/tmp/src/once.ts):
// they are a run played through three acts, half a minute and more on a busy machine. The page is handed them too, so
// `frames.place` makes none of its own. facts.test.tsx makes its own: it holds the script itself, and that each save read
// back from JSON shows the same page.

import { once } from "../../../../packages/tmp/src/once.ts";
import { endingLost, endingWon, handFrames, script as make } from "../facts.tsx";

export function script(variant: string | null = null): ReturnType<typeof make> {
  const s = once(`beast-frames-${variant ?? "default"}`, () => make(variant));
  handFrames(variant, s);
  return s;
}

/** A finished run as the frames end one, lost or won: played once in a run of the tests, each call's a copy of its own (2026-12-23). */
export const finished = (how: "lost" | "won"): ReturnType<typeof endingLost> => once(`beast-finished-${how}`, () => (how === "lost" ? endingLost : endingWon)(null));
