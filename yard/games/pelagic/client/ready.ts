// What a page that comes is made of, made and held before the page turns to it, so that the turn waits for nothing and none
// of its parts comes a moment after the others: the story's next picture (scenes.tsx), the places she can go to from where
// she stands (place.tsx), and the hunt (below).

import { useEffect } from "react";
import { useLater } from "../../../packages/shell/src/app/later.ts";
import { DEEP } from "./later.tsx";

/** Has the browser read each of these pictures, by its address, and keeps it for as long as what this gives is kept. */
export function read(pictures: readonly string[]): readonly HTMLImageElement[] {
  if (typeof Image === "undefined") return [];
  return pictures.map((src) => {
    const i = new Image();
    i.src = src;
    void i.decode?.().catch(() => {});
    return i;
  });
}

/** When the first thing is made: the page she is on has come by then. */
const READY_AFTER = 900;
const idle = (then: () => void): (() => void) => {
  if (typeof requestIdleCallback === "undefined") {
    const due = setTimeout(then, 60);
    return () => clearTimeout(due);
  }
  const due = requestIdleCallback(then);
  return () => cancelIdleCallback(due);
};
/** Makes these while the page is at rest, each between two frames, so that no frame has two to make. Ends with what it gives. */
export function inTurn(things: readonly (() => void)[]): () => void {
  const left = [...things];
  let end = (): void => {};
  const next = (): void => {
    left.shift()?.();
    if (left.length > 0) end = idle(next);
  };
  const due = setTimeout(() => (end = idle(next)), READY_AFTER);
  return () => {
    clearTimeout(due);
    end();
  };
}

/** Holds the hunt ready that she can go into from the slope: what its 3D is drawn on and with, the water at `backdrop`, and the pictures of her cards. */
export function useHuntReady(backdrop: string | null, cards: readonly string[]): void {
  const { it } = useLater(DEEP);
  const all = [...new Set(cards)].join(" ");
  useEffect(() => (it === null || backdrop === null ? undefined : inTurn([...it.huntReady(backdrop), ...all.split(" ").map((card) => () => void it.cardWindow(card))])), [it, backdrop, all]);
}
