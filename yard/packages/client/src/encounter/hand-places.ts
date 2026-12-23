// Where each card of the hand stands, and which one the pointer is on. Whoever draws from a card (the aim line, a card
// springing back, the tutorial's arrow) asks here, so a line never starts at the card beside it.
//
// The place takes the pointer, not the card: the card under it grows and rises and the others move aside, while the
// places stay where they are, so nothing flickers at an edge. While the pointer is over the hand, cards that come and go
// leave the one under it there. How far each goes aside and what stays after a play are every hand's
// (shell/src/ui/hand/row.ts); that every card is narrower in a bigger hand is this one's (`laidAround`).
//
// Asked for by the owner of every game, 2026-12-23: "how cards display in the hand".

import type { CardUid } from "@yard/core";
import type { Room, Row } from "../../../shell/src/ui/hand/row.ts";
import { goAside, inSight, placeAt, stays } from "../../../shell/src/ui/hand/row.ts";
import type { Store } from "../shared/app/store.ts";
import { RAISED_K } from "../shared/layout/encounter.ts";
import type { Point, Rect } from "../shared/layout/screens.ts";
import type { EncounterModel } from "./model.ts";

/** The clear strip over and under the row that still belongs to it. */
const STRIP = 16;
/** How far inside a raised card the pointer that raised it stays. */
const WITHIN = 8;
/** What stands between two cards where a row has less room than its cards were laid for. */
const APART = 4;

const clamp = (v: number, least: number, most: number): number => Math.max(least, Math.min(most, v));

/**
 * The places of a hand that grew, whose cards are all narrower for it (`spots`, as its layout has them): the card at `i`
 * is under the pointer, which rests at `x`, and once it stands up, `wide`, every other one lies open beside it. It and the
 * others go from where the layout has them only as far as that asks; on the side with less room all are narrower alike.
 */
export function laidAround(spots: readonly Rect[], i: number, x: number, wide: number, room: Room): readonly Rect[] {
  const own = spots[i]!;
  const half = (wide - own.w) / 2;
  const big = clamp(own.x - half, x + WITHIN - wide, x - WITHIN);
  const place = clamp(big + half, x + WITHIN - own.w, x - WITHIN);
  const moved = big + half - own.x;
  // Each side as it lies beside the raised card: its end there holds, and the far one stays in the row.
  const beside = (cards: readonly Rect[], by: number, back: number, holds: "left" | "right"): readonly Rect[] => {
    if (cards.length === 0) return [];
    const [from, to] = [cards[0]!.x + by, cards.at(-1)!.x + cards.at(-1)!.w + by];
    const [left, right] = [Math.max(from, room.left), Math.min(to, room.right)];
    const k = (right - left) / (to - from);
    const at = holds === "right" ? right : left;
    const end = holds === "right" ? to : from;
    return cards.map((c) => ({ ...c, x: at + (c.x + by - end) * k + back, w: c.w * k }));
  };
  return [...beside(spots.slice(0, i), moved - half, place - big, "right"), { ...own, x: place }, ...beside(spots.slice(i + 1), moved + half, place + own.w - big - wide, "left")];
}

export class HandPlaces {
  private over = false;
  private row: Row<Rect> = { uids: [], spots: [] };
  private pointer: Point | null = null;
  /** The card whose own controls the pointer is on: they lie past its place. */
  private on: CardUid | null = null;
  private up: CardUid | null = null;
  private keyed = false;
  private wide = 0;
  private top = 0;
  private room: Room = { left: 0, right: 0 };
  private readonly listeners = new Set<() => void>();

  subscribe = (fn: () => void): (() => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };
  isOver = (): boolean => this.over;
  /** The card the pointer is on, or null; none while a card chosen by a key goes before it (`yields`). */
  pointed = (): CardUid | null => (this.keyed ? null : this.up);

  /** The pointer moved: over the hand or not, and where on it, null for a finger and where something else lies on the hand; `on`, the card whose controls it is on. */
  move(over: boolean, at: Point | null, on: CardUid | null = null): void {
    const was = [this.over, this.pointed()];
    this.over = over;
    this.pointer = at;
    this.on = on;
    this.keyed = false;
    this.look();
    if (was[0] !== this.over || was[1] !== this.pointed()) for (const fn of this.listeners) fn();
  }

  /** While a key has another card chosen, the one under a pointer that rests gives way to it. */
  yields(keyed: boolean): void {
    if (this.keyed === keyed) return;
    this.keyed = keyed;
    for (const fn of this.listeners) fn();
  }

  private look(): void {
    const { pointer: p, row } = this;
    const i = p === null ? null : placeAt(row.spots, p.x + (row.off ?? 0));
    // One strip over the whole row and one under it, though some of its cards stand higher; and while one is up they all
    // reach as high as it does, so along its top the next one takes over.
    const top = Math.min(...row.spots.map((s) => s.y - STRIP), ...(this.up === null ? [] : [this.top]));
    const foot = Math.max(...row.spots.map((s) => s.y + s.h)) + STRIP;
    const on = p === null || i === null || p.y < top || p.y > foot ? null : (row.uids[i]! as CardUid);
    this.up = p === null ? null : (this.on ?? on);
  }

  /** Each card's place. */
  of(m: EncounterModel): ReadonlyMap<CardUid, Rect> {
    const spots = m.hand.flatMap((_, i) => m.layout.handCards[i] ?? []);
    const now: Row<Rect> = { uids: m.hand.map((h) => h.uid as number), spots };
    this.wide = m.layout.raisedW;
    this.top = m.layout.raisedTop;
    this.room = { left: m.layout.hand.x, right: m.layout.hand.x + m.layout.hand.w };
    const same = this.row.uids.length === now.uids.length && now.uids.every((uid, i) => uid === this.row.uids[i]);
    if (!this.over || m.layout.phone === true || this.pointer === null || this.up === null) this.row = now;
    else if (!same) this.row = this.changed(now, this.pointer.x);
    // How high each stands is always the layout's: one that serves the open step stands up.
    this.row = { ...this.row, spots: this.row.spots.map((s, i) => ({ ...s, y: spots[i]?.y ?? s.y })) };
    this.look();
    return new Map(this.row.uids.map((uid, i) => [uid as CardUid, this.place(i)]));
  }

  /** The row after cards came and went, the one under the pointer still under it; one that was played gives its place to the next. */
  private changed(now: Row<Rect>, x: number): Row<Rect> {
    const was = this.row.uids;
    if (now.uids.every((uid) => was.includes(uid))) return stays(this.row, now, x, { room: this.room, wide: this.wide });
    const i = was.indexOf(this.up as number);
    const kept = [...was.slice(i), ...was.slice(0, i).reverse()].find((uid) => now.uids.includes(uid));
    return kept === undefined ? now : { uids: now.uids, spots: laidAround(now.spots, now.uids.indexOf(kept), x, this.wide, this.room) };
  }

  /** A place as wide as the next one leaves of it: where they have less room its card is drawn narrower, not covered. */
  private place(i: number): Rect {
    const spot = this.row.spots[i]!;
    const seen = inSight(this.row.spots, i);
    return seen < spot.w ? { ...spot, w: Math.max(1, seen - APART) } : spot;
  }

  /** Every card's box as it is drawn while `up` stands up: that one whole over the row and larger, the others beside it. */
  drawn(up: CardUid | null): ReadonlyMap<CardUid, Rect> {
    const { row } = this;
    const at = row.uids.indexOf(up as number);
    const spots = row.uids.map((_, i) => this.place(i));
    if (at < 0) return new Map(row.uids.map((uid, i) => [uid as CardUid, spots[i]!]));
    const aside = goAside(spots, at, this.wide, this.room);
    // Where its place had to go from under the pointer, the card stays under it.
    const x = this.pointer === null || up !== this.up || this.on !== null ? aside.x : clamp(aside.x, this.pointer.x + WITHIN - aside.w, this.pointer.x - WITHIN);
    return new Map(row.uids.map((uid, i) => [uid as CardUid, i === at ? { x, y: this.top, w: aside.w, h: RAISED_K * spots[i]!.h } : { ...spots[i]!, x: spots[i]!.x + aside.by[i]! }]));
  }
}

const places = new WeakMap<Store, HandPlaces>();

export function handPlaces(store: Store): HandPlaces {
  let p = places.get(store);
  if (p === undefined) places.set(store, (p = new HandPlaces()));
  return p;
}
