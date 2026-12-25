/// <reference lib="dom" />
// The largest words a part of a page holds. TEXT in Settings makes all of a page's words larger (theme/text.ts), and a part
// whose room is fixed, a phone's above all, may not hold them so: then its own are as large as go in whole, and what it is
// laid out by stays the player's. One of the games had it first (2026-12-24).

import type { RefObject } from "react";
import { useLayoutEffect } from "react";
import { useForm } from "../app/box.ts";
import { METRICS } from "../theme/css.ts";
import { asText } from "../theme/text.ts";
import { useFontsIn } from "./fonts.ts";
import { useTextFactor } from "./text-px.ts";

/** How much larger than at the normal size words are tried at, the most first: from the player's own (theme/text.ts `textFactor`) down to that. */
export const growths = (text: number): readonly number[] => (text <= 1 ? [1] : [text, 1 + (text - 1) / 2, 1]);

/** The shell's sizes that grow with TEXT (`--fs-*`). The root works them out, so a part with words of its own size says them again. */
const NAMED = Object.keys(METRICS.fontSize).filter((k) => k !== "title") as readonly Exclude<keyof typeof METRICS.fontSize, "title">[];

/** What of a box this reads and writes. */
type Box = Pick<HTMLElement, "scrollWidth" | "scrollHeight" | "clientWidth" | "clientHeight"> & { readonly style: Pick<CSSStyleDeclaration, "setProperty" | "removeProperty"> };

/**
 * Draws the words of a box as large as TEXT asks (`text`), or as much smaller as they need to be to go in whole, never under
 * the normal size. What sticks out of it at that size too is not its words' doing. `scrolls`: it can be scrolled, so words
 * that go in at no size keep the player's.
 */
export function drawLargest(el: Box, text: number, desk: boolean, scrolls = false): void {
  const own: Readonly<Record<string, number>> = { ...METRICS.fontSize, ...(desk ? METRICS.deskSize : {}) };
  const draw = (k: number): void => {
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
}

/** The same for a part of a page, each time it is drawn. */
export function useLargest(box: RefObject<HTMLElement | null>, scrolls = false): void {
  const text = useTextFactor(), desk = useForm() === "desk";
  useFontsIn();
  useLayoutEffect(() => {
    if (box.current !== null) drawLargest(box.current, text, desk, scrolls);
  });
}
