// What a page that comes is made of, made and held before the page turns to it, so that the turn waits for nothing and none
// of its parts comes a moment after the others: the story's next picture (scenes.tsx), the places she can go to from where
// she stands (place.tsx), and the hunt (below).

import { useEffect } from "react";
import { useLater } from "../../../packages/shell/src/app/later.ts";
import { DEEP } from "./later.tsx";
import type { PgObs } from "./shape.tsx";
import { DEPTH_OF_ACT } from "./shape.tsx";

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
/** The rest is made while nobody has moved the pointer for so long, in ms: a drawing may take some frames' time, and she would see what she points at come late. */
const STILL = 400;
/** Makes these while the page is at rest, each between two frames, so that no frame has two to make; and then the `rest`, while she keeps still. Ends with what it gives. */
export function inTurn(things: readonly (() => void)[], rest: readonly (() => void)[] = []): () => void {
  const left = [...things, ...rest];
  let moved = Number.NEGATIVE_INFINITY;
  const moves = (): void => void (moved = performance.now());
  let end = (): void => {};
  const soon = (ms: number): void => {
    const due = setTimeout(() => (end = idle(next)), ms);
    end = () => clearTimeout(due);
  };
  const next = (): void => {
    const still = performance.now() - moved;
    if (left.length <= rest.length && still < STILL) return soon(STILL - still);
    left.shift()?.();
    if (left.length > 0) end = idle(next);
    else window.removeEventListener("pointermove", moves);
  };
  window.addEventListener("pointermove", moves, { passive: true });
  soon(READY_AFTER);
  return () => {
    window.removeEventListener("pointermove", moves);
    end();
  };
}

/** Holds the hunt ready that she can go into from the slope: what its 3D is drawn on and with, its water, and the pictures of her cards; and then those of every other card, for wherever one is offered. `toFoot`: the way to the act's boss is open. */
export function useHuntReady(o: PgObs | null, toFoot: boolean): void {
  const { it } = useLater(DEEP);
  const water = it === null || o === null ? null : it.nextWater(o, toFoot);
  const cards = [...new Set(o?.run.deck.map((c) => c.card as string))].join(" ");
  useEffect(() => (it === null || water === null ? undefined : inTurn([...it.huntReady(water), ...it.cardWindowsLeft(cards.split(" ")), ...it.huntLearned], it.cardWindowsLeft())), [it, water, cards]);
}

/** Has Maren drawn as she will hang on the slope once she goes on from a stop, with this much of her arms `lost`: a drawing of her takes some frames' time, and the page turns in one. */
export function useHerReady(act: number | undefined, lost: readonly number[]): void {
  const { it } = useLater(DEEP);
  const all = lost.join(" ");
  useEffect(() => (it === null || act === undefined ? undefined : inTurn([], all.split(" ").map((x) => () => void it.herAlive(DEPTH_OF_ACT[act]!, Number(x))))), [it, act, all]);
}
