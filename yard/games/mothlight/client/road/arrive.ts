// The last page as it comes: over the fight's own water, its words first, then the way walked again from the first stop
// to where it ended, and the deck laid out under it. It was there between one frame and the next (filmed 2026-12-23).
// Nothing waits for it: every button works from the first frame, and a press anywhere has all of it stand at once.

import type { RefObject } from "react";
import { useLayoutEffect, useRef } from "react";
import { useStore } from "../../../../packages/shell/src/app/context.tsx";
import { paceOf } from "../pace.ts";

/** In ms at the plain speed: when the words, the way and the deck begin, a stop of the way, the most the way takes, and one card after another. */
const WORDS = 420, WAY = 900, STOP = 75, WALKED = 1700, DECK = 1150, CARD = 45;

const each = (root: ParentNode, what: string): HTMLElement[] => [...root.querySelectorAll<HTMLElement>(what)].filter((x) => typeof x.animate === "function");

/** Has the page under `root` come in, and gives what of it is still to come. `mark` is what stands for a stop of the way, `card` for a card of the deck. */
export function arrive(root: HTMLElement, pace: number, mark: string, card: string): readonly Animation[] {
  const all: Animation[] = [];
  const comes = (x: HTMLElement, at: number, from: Keyframe, ms: number, easing = "cubic-bezier(0.2, 0.8, 0.3, 1)"): void => {
    all.push(x.animate([{ opacity: 0, ...from }, {}], { delay: at * pace, duration: ms * pace, easing, fill: "backwards" }));
  };
  each(root, "h1, h1 ~ *").forEach((x, i) => comes(x, WORDS + 170 * i, { translate: "0 14px" }, 460));
  const stops = each(root, mark), walked = Math.min(WALKED, STOP * stops.length), line = root.querySelector('[data-region="way"] > svg'), end = stops.at(-1);
  // The line comes as far as the stop that comes with it: it is drawn on a ground as wide as the page.
  const beyond = line === null || end === undefined ? 0 : Math.max(0, 100 * (1 - (end.offsetLeft + end.offsetWidth / 2) / Math.max(1, line.clientWidth)));
  if (line !== null && typeof line.animate === "function") all.push(line.animate([{ clipPath: "inset(-20% 100% -20% 0)" }, { clipPath: `inset(-20% ${beyond}% -20% 0)` }], { delay: WAY * pace, duration: walked * pace, easing: "linear", fill: "backwards" }));
  stops.forEach((x, i) => {
    const last = i === stops.length - 1, at = WAY + (walked * i) / Math.max(1, stops.length - 1);
    comes(x, last ? at + 140 : at, { scale: last ? 2.6 : 0.2 }, last ? 340 : 300, last ? "cubic-bezier(0.5, 0, 0.9, 0.5)" : "cubic-bezier(0.3, 1.7, 0.5, 1)");
  });
  each(root, card).forEach((x, i) => comes(x, DECK + CARD * i, { translate: "0 26px" }, 380));
  return all;
}

/** The last page's own part of the page, which comes in as it is first drawn. */
export function useArrival(mark: string, card: string): RefObject<HTMLDivElement | null> {
  const ref = useRef<HTMLDivElement>(null), pace = paceOf(useStore().getSnapshot());
  useLayoutEffect(() => {
    const root = ref.current;
    if (root === null || pace === 0) return;
    const all = arrive(root, pace, mark, card), stand = (): void => { for (const a of all) a.finish(); };
    window.addEventListener("pointerdown", stand, { once: true, capture: true });
    return () => window.removeEventListener("pointerdown", stand, { capture: true });
  }, []);
  return ref;
}
