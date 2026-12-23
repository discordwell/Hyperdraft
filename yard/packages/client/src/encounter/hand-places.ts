// Where each card of the hand stands, and which one the pointer is on. While the pointer is over the hand the cards keep
// their places after a play, so the next card never slides under it; whoever draws from a card (the aim line, a card
// springing back, the tutorial's arrow) asks here, so a line never starts at the card beside it.
//
// The place takes the pointer, not the card: the card under it grows and rises and the ones beside it move aside, while
// the places stay where they are, so nothing flickers at an edge.

import type { CardUid } from "@yard/core";
import type { Store } from "../shared/app/store.ts";
import type { Point, Rect } from "../shared/layout/screens.ts";
import type { EncounterModel } from "./model.ts";

/** The card under the pointer: how much larger, and how far up (its layout may say how high it stands at most, `raisedTop`: a card that stood up already grows down from there); and how far the ones beside it move, at most where they overlap. */
export const RAISED = { k: 1.18, rise: 8, aside: 14, most: 40 } as const;

/** The clear strip under the row that still belongs to the card over it. */
const UNDER = 16;

/** A raised card as it is drawn, from the place it stands in. */
export function raisedRect(r: Rect, top = r.y - (RAISED.k - 1) * r.h - RAISED.rise): Rect {
  return { x: r.x - ((RAISED.k - 1) * r.w) / 2, y: top, w: RAISED.k * r.w, h: RAISED.k * r.h };
}

/**
 * The place the pointer is in: a place takes half the gap on either side, one that the next card overlaps ends where that
 * one begins. The card that is up keeps the pointer as high as it stands.
 */
export function placeAt(row: readonly (readonly [CardUid, Rect])[], p: Point, up: CardUid | null, raisedTop?: number): CardUid | null {
  // What is clear under a card that stands up is still its own.
  const foot = Math.max(...row.map(([, r]) => r.y + r.h)) + UNDER;
  for (let i = 0; i < row.length; i++) {
    const [uid, r] = row[i]!;
    const before = row[i - 1]?.[1];
    const after = row[i + 1]?.[1];
    const from = before === undefined ? r.x : before.x + before.w < r.x ? (before.x + before.w + r.x) / 2 : r.x;
    const to = after === undefined ? r.x + r.w : Math.min(after.x, (r.x + r.w + after.x) / 2);
    const top = uid === up ? raisedRect(r, raisedTop).y : r.y;
    if (p.x >= from && p.x < to && p.y >= top && p.y <= foot) return uid;
  }
  return null;
}

/** How far each card stands aside for the one that is up: its neighbours a little, further where they overlap, and the next ones half as far. */
export function asideOf(row: readonly (readonly [CardUid, Rect])[], up: CardUid | null): ReadonlyMap<CardUid, number> {
  const out = new Map<CardUid, number>();
  const i = row.findIndex(([uid]) => uid === up);
  if (i < 0) return out;
  for (const side of [-1, 1] as const) {
    const next = row[i + side];
    if (next === undefined) continue;
    const overlap = Math.max(0, row[i]![1].w - Math.abs(next[1].x - row[i]![1].x));
    const by = Math.min(RAISED.most, RAISED.aside + overlap);
    out.set(next[0], side * by);
    const further = row[i + 2 * side];
    if (further !== undefined) out.set(further[0], (side * by) / 2);
  }
  return out;
}

export class HandPlaces {
  private over = false;
  private held: ReadonlyMap<CardUid, Rect> = new Map();
  private pointer: Point | null = null;
  private up: CardUid | null = null;
  private top: number | undefined;
  private readonly listeners = new Set<() => void>();

  subscribe = (fn: () => void): (() => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };
  isOver = (): boolean => this.over;
  /** The card the pointer is on, or null. */
  pointed = (): CardUid | null => this.up;

  /** The pointer moved: over the hand or not, and where on it, null for a finger and where something else lies on the hand. */
  move(over: boolean, at: Point | null): void {
    const was = [this.over, this.up];
    this.over = over;
    this.pointer = at;
    this.look();
    if (was[0] !== this.over || was[1] !== this.up) for (const fn of this.listeners) fn();
  }

  private look(): void {
    this.up = this.pointer === null ? null : placeAt([...this.held], this.pointer, this.up, this.top);
  }

  /** Each card's place. Held along the row only while cards leave: a card arriving lets go, so nothing overlaps; how high it stands is always the layout's. */
  of(m: EncounterModel): ReadonlyMap<CardUid, Rect> {
    const hold = this.over && m.layout.phone !== true && m.hand.every((h) => this.held.has(h.uid));
    this.top = m.layout.phone === true ? undefined : m.layout.raisedTop;
    const laid = new Map<CardUid, Rect>(hold ? this.held : []);
    m.hand.forEach((h, i) => {
      const r = m.layout.handCards[i];
      if (r !== undefined) laid.set(h.uid, hold ? { ...this.held.get(h.uid)!, y: r.y } : r);
    });
    this.held = laid;
    this.look();
    return laid;
  }
}

const places = new WeakMap<Store, HandPlaces>();

export function handPlaces(store: Store): HandPlaces {
  let p = places.get(store);
  if (p === undefined) places.set(store, (p = new HandPlaces()));
  return p;
}
