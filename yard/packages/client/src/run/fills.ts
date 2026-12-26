// The choice he pressed on the title fills from left to right as what it leads to comes, as on every title of ours (the
// shell's press-fill.ts): the game's scripts, then the first beat of the run's opening (shared/app/first-beat.ts).

import { fillPress, wayByScript } from "../../../shell/src/ui/press-fill.ts";

/** What one thing of the opening weighs, KB, and how long so many take on a poor line, 130 KB a second, until this one has shown its pace. */
const THING_KB = 100, takes = (kb: number): number => kb / 0.13;

/** A button that fills. `lacks`: the scripts are here, and so many things are still to come; `ends`: nothing is waited for. */
export type Fills = { readonly lacks: (things: number) => void; readonly ends: () => void };

/** Fills the choice just pressed. `scripts`: how much of the game's scripts is here, 0 to 1. */
export function fills(scripts: () => number): Fills {
  const way = wayByScript(() => performance.now(), takes);
  way.files(scripts);
  const filling = fillPress(() => document.querySelector<HTMLElement>("[data-control][data-coming]"), way.done);
  return { lacks: (things) => way.lacks(new Map(Array.from({ length: things }, (_, i) => [String(i), THING_KB])), 0), ends: filling.ends };
}
