// On a slow line the people come before the pictures over them: while the stage's code is on its way, a card's picture
// and a face in its disc wait for it, their places kept. The first scene then stands seconds sooner, and the pictures
// come while it is being set up. Nothing waits where the stage is here already, or longer than the patience.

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

/** Whether a picture over the scene still waits. */
export const usePicturesWait = (): boolean =>
  useSyncExternalStore((fn) => (ears.add(fn), () => void ears.delete(fn)), () => waits, () => false);
