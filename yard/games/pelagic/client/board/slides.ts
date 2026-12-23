// The sea and the sand as she swims on (onward.ts). Each is one picture, as wide as the water: as it goes out at the left
// the same one comes in behind it the other way round, so that the two meet without a seam. It is then the picture, and the
// next way on turns it back. Only moved: a copy of it is made as she sets out, and neither is drawn again on the way.

import type { Onward } from "./onward.ts";

export type Slide = { /** `by`: how far it has gone, 0 to 1. */ to(way: Onward | null, by: number): void; end(): void };

/** Where the two meet each loses so many px of its edge: a line drawn round the picture would stand in the middle of the water. */
const EDGE = 5;

/** `pick`: the element that holds the picture now; `copy`: a still one that looks the same. */
export function slide(pick: () => HTMLElement | null, copy: (el: HTMLElement) => HTMLElement): Slide {
  let el: HTMLElement | null = null;
  let still: HTMLElement | null = null;
  let on: Onward | null = null;
  let turned = false;
  let wide = 0;
  const round = (is: boolean): string => (is ? " scaleX(-1)" : "");
  /** `meets`: on which side of it, as it is seen, the other one is. */
  const goes = (of: HTMLElement, x: number, is: boolean, meets: "left" | "right"): void => {
    const right = (meets === "right") !== is;
    Object.assign(of.style, { transform: `translateX(${x.toFixed(2)}px)${round(is)}`, clipPath: `inset(-200px ${right ? EDGE : 0}px 0 ${right ? 0 : EDGE}px)` });
  };
  const rest = (): void => {
    still?.remove();
    still = on = null;
    if (el !== null) Object.assign(el.style, { transform: round(turned).trim(), clipPath: "" });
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
        wide = el.clientWidth;
        still = copy(el);
        el.after(still);
        turned = !turned;
      }
      const left = (1 - by) * wide;
      goes(still!, left - wide, !turned, "right");
      goes(el, left - Math.min(left, 2 * EDGE), turned, "left");
    },
    end: rest,
  };
}
