// Where each card of the hand stands. While the pointer is over the hand the cards keep their places after a play, so
// the next card never slides under it; whoever draws from a card (the aim line, a card springing back, the tutorial's
// arrow) asks here, so a line never starts at the card beside it.

import type { CardUid } from "@yard/core";
import type { Store } from "../shared/app/store.ts";
import type { Rect } from "../shared/layout/screens.ts";
import type { EncounterModel } from "./model.ts";

export class HandPlaces {
  private over = false;
  private held: ReadonlyMap<CardUid, Rect> = new Map();
  private readonly listeners = new Set<() => void>();

  subscribe = (fn: () => void): (() => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };
  isOver = (): boolean => this.over;

  /** The pointer came over the hand, or left it. */
  setOver(over: boolean): void {
    if (over === this.over) return;
    this.over = over;
    for (const fn of this.listeners) fn();
  }

  /** Each card's place. Held only while cards leave: a card arriving lets go, so nothing overlaps. */
  of(m: EncounterModel): ReadonlyMap<CardUid, Rect> {
    const hold = this.over && m.layout.phone !== true && m.hand.every((h) => this.held.has(h.uid));
    if (hold) return this.held;
    const laid = new Map<CardUid, Rect>();
    m.hand.forEach((h, i) => {
      const r = m.layout.handCards[i];
      if (r !== undefined) laid.set(h.uid, r);
    });
    this.held = laid;
    return laid;
  }
}

const places = new WeakMap<Store, HandPlaces>();

export function handPlaces(store: Store): HandPlaces {
  let p = places.get(store);
  if (p === undefined) places.set(store, (p = new HandPlaces()));
  return p;
}
