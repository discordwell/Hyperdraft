// What a page that comes is made of, made and held before the page turns to it, so that the turn waits for nothing and none
// of its parts comes a moment after the others: the story's next picture (scenes.tsx), the places she can go to from where
// she stands (place.tsx), the slope she goes back to from one (slope.tsx), and the hunt (below).

import { useEffect, useState } from "react";
import { useLater } from "../../../packages/shell/src/app/later.ts";
import { DEEP } from "./later.tsx";
import type { CardFaceView, PgObs } from "./shape.tsx";

/** Every picture a living drawing (skin/alive.ts) is made of, by its address. */
export const picturesIn = (html: string): readonly string[] => [...html.matchAll(/<img [^>]*?src="([^"]+)"/g)].map((m) => m[1]!);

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

/** How much of pictures is read between two frames, by how long their addresses are: about as much as takes a slow machine half a frame. */
const FEW = 24_000;
/** Has the browser read these pictures a few at a time, and gives them all to `keep` with the last of them. */
export function fewByFew(pictures: readonly string[], keep: (all: readonly HTMLImageElement[]) => void): readonly Thing[] {
  const few: string[][] = [], all: HTMLImageElement[] = [];
  let size = Infinity;
  for (const src of new Set(pictures)) {
    if (size + src.length > FEW) (few.push([]), (size = 0));
    few.at(-1)!.push(src);
    size += src.length;
  }
  return [...few.map((some) => () => void all.push(...read(some))), () => keep(all)];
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
/** One thing to make, and what it gives is made right after it, each as a thing of its own. False: what it waits for is not there yet, and it is asked again a little later. */
export type Thing = () => void | boolean | readonly Thing[];
const AGAIN = 60;
/** Makes these while the page is at rest, each between two frames, so that no frame has two to make; and then the `rest`, while she keeps still. Ends with what it gives. */
export function inTurn(things: readonly Thing[], rest: readonly Thing[] = []): () => void {
  const left = [...things, ...rest];
  let behind = rest.length;
  let moved = Number.NEGATIVE_INFINITY;
  const moves = (): void => void (moved = performance.now());
  let end = (): void => {};
  const soon = (ms: number): void => {
    const due = setTimeout(() => (end = idle(next)), ms);
    end = () => clearTimeout(due);
  };
  const next = (): void => {
    const still = performance.now() - moved;
    if (left.length <= behind && still < STILL) return soon(STILL - still);
    const late = left.length <= behind, more = left[0]?.();
    if (more === false) return soon(AGAIN);
    left.shift();
    if (Array.isArray(more)) left.unshift(...(more as readonly Thing[]));
    if (late) behind = left.length;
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

/**
 * Holds the hunt ready that she can go into from the slope: what its 3D is drawn on and with, its water, and the pictures of
 * her cards; and then those of every other card, for wherever one is offered. `toFoot`: the way to the act's boss is open.
 * Gives the cards that are to be laid out unseen by now (rehearsed.tsx).
 */
export function useHuntReady(o: PgObs | null, toFoot: boolean): readonly CardFaceView[] {
  const { it } = useLater(DEEP);
  const [laid, lay] = useState<readonly CardFaceView[]>([]);
  const water = it === null || o === null ? null : it.nextWater(o, toFoot);
  const cards = [...new Set(o?.run.deck.map((c) => c.card as string))].join(" ");
  useEffect(() => {
    if (it === null || o === null || water === null) return;
    const { each, away } = it.laysOut(o.run.deck, lay);
    // The cards first, for each takes a moment and the 3D's things take many: whoever goes on soon has them at least.
    const end = inTurn([...it.cardWindowsLeft(cards.split(" ")), ...each, ...it.huntReady(water), away], it.cardWindowsLeft());
    return () => (end(), lay([]));
  }, [it, water, cards]);
  return laid;
}
