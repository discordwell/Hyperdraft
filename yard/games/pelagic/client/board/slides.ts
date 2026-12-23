// The sea and the sand as she swims on (onward.ts). Each is one picture, as wide as the water: as it goes out at the left
// the same one comes in behind it the other way round, so that the two meet without a seam. It is then the picture, and the
// next way on turns it back. Only moved: a copy of it is made as she sets out, and neither is drawn again on the way.

import type { Onward } from "./onward.ts";

export type Slide = { /** `by`: how far it has gone, 0 to 1. */ to(way: Onward | null, by: number): void; end(): void };

/** `pick`: the element that holds the picture now; `copy`: a still one that looks the same. */
export function slide(pick: () => HTMLElement | null, copy: (el: HTMLElement) => HTMLElement): Slide {
  let el: HTMLElement | null = null;
  let still: HTMLElement | null = null;
  let on: Onward | null = null;
  let turned = false;
  const look = (away: number, round: boolean): string => `${away === 0 ? "" : `translateX(${away.toFixed(3)}%)`}${round ? " scaleX(-1)" : ""}`;
  const rest = (): void => {
    still?.remove();
    still = on = null;
    if (el !== null) el.style.transform = look(0, turned);
  };
  return {
    to(way, by) {
      const now = pick();
      if (now !== el) {
        // Another page's: it stands as it was made.
        still?.remove();
        still = on = null;
        turned = false;
        el = now;
        if (el !== null) el.style.transform = "";
      }
      if (el === null) return;
      if (way === null) {
        if (on !== null) rest();
        return;
      }
      if (way !== on) {
        if (on !== null) rest();
        on = way;
        still = copy(el);
        el.after(still);
        turned = !turned;
      }
      // They overlap by a hair, or the ground behind them is seen between.
      el.style.transform = look(100 * (1 - by) - 0.06, turned);
      still!.style.transform = look(-100 * by, !turned);
    },
    end: rest,
  };
}
