// A run opens with words and painted pictures over its first fight. On a slow line those have the line to themselves, and
// the fight under them (its place, its page, its people, its cards) comes while he reads: fetched beside it, the pictures
// stood blurred or half drawn for most of the opening, and before them he looked at a dark page until the fight was whole.

import { useSyncExternalStore } from "react";
import type { Errand } from "../assets/ahead.ts";
import { makeReady } from "../assets/ready.ts";

let first = false;
let told: Promise<void> = Promise.resolve();
let done: (() => void) | null = null;
let times = 0;
const ears = new Set<() => void>();
const set = (v: boolean): void => {
  if (v === first) return;
  first = v;
  for (const fn of [...ears]) fn();
};

/** The hand the words on a painted paper are written in: the paper on the second panel lay blank for half a second. */
const hand = (): Promise<unknown> => (typeof document === "undefined" || document.fonts === undefined ? Promise.resolve() : document.fonts.load('400 20px "Kalam"', "Aa0").catch(() => []));

/** A run that opens with one is asked for: whatever waits for an opening's pictures waits from here on. */
export function openingAsked(): void {
  if (done === null) told = new Promise((r) => (done = r));
}

/** What an opening that begins now is told with, nearest first, as errands. `alone`: the fight under it waits until all of them are here, and the first words and the first panel come one after the other, for he is past the words before three pictures side by side are here. */
export function openingErrands(urls: readonly string[], alone: boolean): readonly Errand[] {
  const time = ++times;
  let left = urls.length;
  if (left > 0) openingAsked();
  else openingTold();
  set(alone && left > 0);
  const came = () => { if (time === times && --left === 0) openingTold(); };
  const pictures = urls.map((url, i) => ({ name: `opening ${time} ${url}`, alone: alone && i < 2, go: () => makeReady(url).then(came) }));
  return [...pictures.slice(0, 2), { name: "the hand", go: hand }, ...pictures.slice(2)];
}

/** Its pictures are all here, or nobody looks at it any more. */
export function openingTold(): void {
  set(false);
  done?.();
  done = null;
}

/** Resolves once the opening's pictures are here, or it is over; at once where none is told. */
export const untilTold = (): Promise<void> => told;

/** Whether the opening has the line to itself now. */
export const openingFirst = (): boolean => first;
export const useOpeningFirst = (): boolean =>
  useSyncExternalStore((fn) => (ears.add(fn), () => void ears.delete(fn)), openingFirst, () => false);
