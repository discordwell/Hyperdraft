// On a slow line the people come before the large pictures over them: while the stage's code is on its way, a card's whole
// picture and a face cut from a whole painting wait for it, and the first scene stands seconds sooner. Small copies wait for
// nothing and stand there meanwhile: all of a hand's are 40 KB, and its cards lay there with holes in them for three seconds.
// Nothing waits where the stage is here already, or longer than the patience.

import { useSyncExternalStore } from "react";
import { STAGE } from "./parts.ts";

/** Longest a picture waits (ms). */
const PATIENCE_MS = 12_000;

let waits = false;
const ears = new Set<() => void>();
const set = (v: boolean): void => {
  waits = v;
  for (const fn of [...ears]) fn();
};

/** Asks for the stage's code, and holds the pictures until it has come. */
export function peopleFirst(): Promise<void> {
  if (STAGE.got() !== null) return Promise.resolve();
  set(true);
  const code = STAGE.load().then(() => {}, () => {});
  return Promise.race([code, new Promise<void>((r) => setTimeout(r, PATIENCE_MS))]).then(() => set(false));
}

/** Whether a large picture over the scene still waits. */
export const usePicturesWait = (): boolean =>
  useSyncExternalStore((fn) => (ears.add(fn), () => void ears.delete(fn)), () => waits, () => false);
