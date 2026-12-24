// A 3D figure's small picture as a page reads it (still.ts draws them). Apart from the drawing, so a page every game has can
// show one without the 3D library in a game that draws none.

import { useSyncExternalStore } from "react";

/**
 * A figure's picture: its PNG as a URL, `waiting` until it is drawn, `none` where no 3D draws it. `face`: where across it
 * the middle of its face is, 0 to 1 from the left, for a place that shows a part of it.
 */
export type Still = { readonly url: string; readonly face?: number } | "waiting" | "none";

export type Stills = {
  /** What there is of a figure's picture now. */
  readonly of: (key: string) => Still;
  /** Asks for a figure's picture: `told` is called when `of` has it. Returns how to stop being told. */
  readonly ask: (key: string, told: () => void) => () => void;
};

/** A figure's picture on a page, drawn again when it comes; `none` for no key, or for a game with no such pictures. */
export function useStill(stills: Stills | undefined, key: string | null): Still {
  const none = stills === undefined || key === null;
  return useSyncExternalStore(
    (told) => (none ? () => {} : stills.ask(key, told)),
    () => (none ? "none" : stills.of(key)),
    () => (none ? "none" : stills.of(key)),
  );
}
