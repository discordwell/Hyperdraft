/// <reference lib="dom" />
// The largest words a part of a page holds. TEXT in Settings makes all of a page's words larger (unit.ts `letters`, the
// shell's `asText`), and a part whose room is fixed, a phone's above all, may not hold them so: then its own are as large
// as go in whole (card.tsx `growths`), as a card's are. What they are laid out by stays the player's.

import type { RefObject } from "react";
import { useLayoutEffect } from "react";
import { useForm } from "../../../packages/shell/src/app/box.ts";
import { METRICS } from "../../../packages/shell/src/theme/css.ts";
import { asText } from "../../../packages/shell/src/theme/text.ts";
import { useFontsIn } from "../../../packages/shell/src/ui/fonts.ts";
import { useTextFactor } from "../../../packages/shell/src/ui/text-px.ts";
import { growths } from "./card.tsx";

/** The shell's sizes that grow with TEXT. They are worked out at the page's root, so a part with words of its own size says them again. */
const NAMED = ["2xs", "xs", "sm", "md", "lg", "xl"] as const;

/**
 * Draws the words of a box as large as TEXT asks, or as much smaller as they need to be to go in whole, never under the
 * normal size. What sticks out of it at that size too is not its words' doing. `scrolls`: it can be scrolled, so words
 * that go in at no size keep the player's.
 */
export function useLargest(box: RefObject<HTMLElement | null>, scrolls = false): void {
  const text = useTextFactor(), desk = useForm() === "desk";
  useFontsIn();
  useLayoutEffect(() => {
    const el = box.current;
    if (el === null) return;
    const draw = (k: number): void => {
      const own: Readonly<Record<string, number>> = { ...METRICS.fontSize, ...(desk ? METRICS.deskSize : {}) };
      for (const [name, value] of [["--text-more", String(k - 1)], ...NAMED.map((n) => [`--fs-${n}`, asText(own[n]!)])] as const) {
        if (k === text) el.style.removeProperty(name);
        else el.style.setProperty(name, value);
      }
    };
    if (text <= 1) return draw(text);
    draw(1);
    const least = { w: el.scrollWidth, h: el.scrollHeight };
    if (scrolls && least.h > el.clientHeight + 1) return draw(text);
    for (const k of growths(text)) {
      draw(k);
      if (el.scrollHeight <= Math.max(el.clientHeight, least.h) + 1 && el.scrollWidth <= Math.max(el.clientWidth, least.w) + 1) return;
    }
  });
}
