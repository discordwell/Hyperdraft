// What the hand holds now, told all the time to whoever draws the table: the card read, picked up or dragged, the place
// under the pointer or the keyboard, and the action letting it go there would send. A game draws a card's outcome from it
// (the health a foe would be left with, the car a card would be laid on), and draws nothing again while it stays the same.
// Here too is the one place the page's keys reach the hand on the page (app/keys.ts).

import { useSyncExternalStore } from "react";
import type { ActionKey } from "../../game.ts";

export type HandNow = {
  readonly uid: number;
  /** Read: pointed at or focused in its row. Up: picked up by a press. Drag: it goes with the pointer. */
  readonly by: "read" | "up" | "drag";
  /** It goes with the mouse and no button holds it (drag.ts `carry`): a click took it up, and the next one lets it go. */
  readonly carried?: true;
  /** The place it would go to now, by the game's name, or null over none. */
  readonly over: string | null;
  /** The action it would send there, or null where it would send none. */
  readonly key: ActionKey | null;
  /** The things it has marked, for a card that takes any number. */
  readonly marked: readonly string[];
  /** It was up and was put back by a key: it is read only for the focus it kept, so that the keys go on from it, and nobody has gone to it since. */
  readonly back?: true;
};

const same = (a: HandNow | null, b: HandNow | null): boolean =>
  a === b || (a !== null && b !== null && a.uid === b.uid && a.by === b.by && a.over === b.over && a.key === b.key && a.back === b.back && a.carried === b.carried && a.marked.length === b.marked.length && a.marked.every((m, i) => m === b.marked[i]));

class NowStore {
  private now: HandNow | null = null;
  private readonly listeners = new Set<() => void>();
  subscribe = (fn: () => void): (() => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };
  get = (): HandNow | null => this.now;
  set(next: HandNow | null): void {
    if (same(this.now, next)) return;
    this.now = next;
    for (const fn of [...this.listeners]) fn();
  }
}

/** The page's one hand. */
export const handNow = new NowStore();

/** A part of what the hand holds now, drawn again when that part changes: `pick` gives a value `Object.is` can compare. */
export function useHandNow<T extends string | number | boolean | null | undefined | HandNow>(pick: (now: HandNow | null) => T): T {
  const read = () => pick(handNow.get());
  return useSyncExternalStore(handNow.subscribe, read, read);
}

/** A key as the hand reads it. */
export type HandKey = Pick<KeyboardEvent, "key" | "target"> & Partial<Pick<KeyboardEvent, "shiftKey">>;

let taker: ((e: HandKey) => boolean) | null = null;

/** The hand on the page takes the page's keys while it is drawn; returns how it lets go of them. */
export function takeHandKeys(take: (e: HandKey) => boolean): () => void {
  taker = take;
  return () => {
    if (taker === take) taker = null;
  };
}

let laysBack: (() => void) | null = null;

/** The hand on the page lays the card that is up down again when it is asked to, while it is drawn; returns how it lets go of that. */
export function takeLayBack(lay: () => void): () => void {
  laysBack = lay;
  return () => {
    if (laysBack === lay) laysBack = null;
  };
}

/** Lays the card that is up in the hand on the page back into its place, as a second press on it does. */
export const layBack = (): void => laysBack?.();

/** Gives a key to the hand on the page. True when it took it. */
export const handKey = (e: HandKey): boolean => taker?.(e) ?? false;

/** The number keys, in the order of the cards they pick: 1 to 9, then 0 for the tenth. */
export const HAND_KEYS = "1234567890";
