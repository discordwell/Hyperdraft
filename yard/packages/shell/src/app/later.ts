// A part of the game's own script the title draws without: the fight's stage, the wiki. It is fetched behind the title,
// so the title comes sooner on a slow line (the owner's brings 60 to 90 KB a second; 2026-12-22), and at once where the
// player gets to it first (`want`). What draws it says so in its place until it is here (`useLater`).
//
// A fetch that fails is tried again a few times; then the part counts as lost, and what draws it goes on without it (the
// stage's own drawing in the page) until it is asked for again.

import { useSyncExternalStore } from "react";
import { ahead } from "../art/ahead.ts";
import { askFor, quiet } from "../art/coming.ts";

/** The part once it is here (null until then), and whether the last asking gave up on it. */
export type Now<T> = { readonly it: T | null; readonly lost: boolean };

export type Later<T> = {
  readonly now: () => Now<T>;
  /** Fetches it if it is not here or on its way; whether it came. */
  readonly want: () => Promise<boolean>;
  readonly subscribe: (told: () => void) => () => void;
};

/** How long after each failed fetch the next is made. */
export const AGAIN_MS: readonly number[] = [500, 2000];

let made = 0;

export function later<T>(fetch: () => Promise<T>, again: readonly number[] = AGAIN_MS): Later<T> {
  const told = new Set<() => void>();
  // Named among what is on its way (art/coming.ts), so no picture of a page further on is fetched beside it.
  const name = `script:${++made}`;
  let now: Now<T> = { it: null, lost: false };
  let coming: Promise<boolean> | null = null;
  const get = async (): Promise<Now<T>> => {
    for (let i = 0; ; i++) {
      try {
        return { it: await fetch(), lost: false };
      } catch (error) {
        const wait = again[i];
        if (wait === undefined) {
          console.warn("A part of the game did not come", error);
          return { it: null, lost: true };
        }
        await new Promise((r) => setTimeout(r, wait));
      }
    }
  };
  return {
    now: () => now,
    want: () => {
      if (now.it !== null) return Promise.resolve(true);
      if (coming !== null) return coming;
      const over = askFor(name, false);
      coming = get().then((got) => {
        over();
        coming = null;
        now = got;
        for (const t of [...told]) t();
        return !got.lost;
      });
      return coming;
    },
    subscribe: (t) => {
      told.add(t);
      return () => told.delete(t);
    },
  };
}

/** The part as it is now, drawn again when that changes. */
export const useLater = <T>(part: Later<T>): Now<T> => useSyncExternalStore(part.subscribe, part.now, part.now);

const NONE = () => () => {};

const useSaid = (part: Later<unknown> | null, says: () => boolean): boolean => useSyncExternalStore(part?.subscribe ?? NONE, says, says);

/** Whether a part is still on its way: not here, and not given up on. Null: nothing to wait for. */
export const useComingPart = (part: Later<unknown> | null): boolean => useSaid(part, () => part !== null && part.now().it === null && !part.now().lost);

/** Whether a part was given up on. */
export const useLostPart = (part: Later<unknown> | null): boolean => useSaid(part, () => part !== null && part.now().lost);

/**
 * Fetches the parts one after another, nearest first, each once nothing the page draws is still on its way: a picture
 * of the title comes before any of them.
 */
export async function behind(parts: readonly Later<unknown>[], still: () => Promise<void> = quiet): Promise<void> {
  for (const p of parts) {
    if (p.now().it !== null) continue;
    await still();
    await p.want();
  }
}

/**
 * All that comes behind the title, once its turn has come (`clear`: the pages before it have what they are drawn with, or he
 * waits for it): the stage, and then the other parts, each once the page he is on has all of its own. Resolves when a file
 * of a later minute may be asked for. Regression (measured on the owner's line, 2026-12-24): in a game with no stage the
 * wiki did not wait for its turn, and its three files, 100 KB, came before the story's second picture.
 */
export async function behindTitle(stage: Later<unknown> | null, others: readonly Later<unknown>[], clear: Promise<void>, still: () => Promise<void> = quiet): Promise<void> {
  await clear;
  if (stage !== null) await stage.want();
  await behind(others, () => still().then(() => ahead.between()));
  await still();
}
