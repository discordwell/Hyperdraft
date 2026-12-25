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
import type { EncounterLayout } from "../shared/layout/encounter.ts";
import { RAISED_K } from "../shared/layout/encounter.ts";
import type { Point, Rect } from "../shared/layout/screens.ts";
import type { EncounterModel } from "./model.ts";

/** The clear strip over and under the row that still belongs to it. */
const STRIP = 16;
/** How far inside a raised card the pointer that raised it stays. */
const WITHIN = 8;
/** What stands between two cards where a row has less room than its cards were laid for. */
const APART = 4;
/** What stands between the case file and a row that needs all the room there is. */
const BRIM = 6;
/** The narrowest a card is drawn beside the one the pointer rests on. */
const LEAST = 12;
/** How long a row under a thumb keeps the place of a card that has left it, in ms: the thumb is back for the next one before the eye has seen the others move. */
export const KEEPS_MS = 1200;

const clamp = (v: number, least: number, most: number): number => Math.max(least, Math.min(most, v));

/** Where what a chosen card can do stands, and on which side of the card. */
export type Controls = Rect & { readonly by: "left" | "right" };
/** The room of the widest of it, why it cannot be played and SPEND, on one line; how low a line may be and how high; and how far from the raised card, whose frame is drawn round it. */
const CONTROLS = { w: 300, least: 28, most: 38, from: 9 } as const;

/**
 * Where PLAY, SPEND and why it cannot be played stand for the chosen card, which is up at `box`: beside it, in the strip
 * over the others that it rises through, so on nothing of any card and on nobody's plate; towards the slots, and on its
 * other side where the row ends. Regression (measured, 2026-12-24): they lay on the words of the card one had just chosen,
 * and before that on its neighbours' pictures.
 */
export function controlsBeside(l: Pick<EncounterLayout, "hand" | "handCards">, box: Rect): Controls {
  const y = l.hand.y;
  const h = clamp(Math.min(...l.handCards.map((r) => r.y)) - APART - y, CONTROLS.least, CONTROLS.most);
  const [left, right] = [box.x - CONTROLS.from - l.hand.x, l.hand.x + l.hand.w - box.x - box.w - CONTROLS.from];
  const by = right >= CONTROLS.w || right >= left ? "right" : "left";
  const w = Math.min(CONTROLS.w, by === "right" ? right : left);
  return { x: by === "right" ? box.x + box.w + CONTROLS.from : box.x - CONTROLS.from - w, y, w, h, by };
}

/** How far past the controls' edge the way to them still leads. */
const SLACK = 8;

/** Whether a pointer that left the raised card at `from` and is at `p` is on its way to `to`: gone on as it goes, it comes there. */
export function onItsWay(from: Point, p: Point, to: Rect): boolean {
  let [least, most] = [0, Number.POSITIVE_INFINITY];
  for (const [at, by, a, b] of [
    [from.x, p.x - from.x, to.x - SLACK, to.x + to.w + SLACK],
    [from.y, p.y - from.y, to.y - SLACK, to.y + to.h + SLACK],
  ] as const) {
    if (Math.abs(by) < 1e-6) {
      if (at < a || at > b) return false;
      continue;
    }
    const [s, t] = [(a - at) / by, (b - at) / by];
    least = Math.max(least, Math.min(s, t));
    most = Math.min(most, Math.max(s, t));
  }
  return least <= most && most >= 1;
}
const inBox = (r: Rect, p: Point): boolean => p.x >= r.x && p.x <= r.x + r.w && p.y >= r.y && p.y <= r.y + r.h;

/**
 * The places of a hand that grew, whose cards are all narrower for it (`spots`, as its layout has them): the card at `i`
 * is under the pointer, which rests at `x`, and once it stands up, `wide`, every other one lies open beside it. It goes
 * from where the layout has it only as far as that asks. The row keeps its two ends: on the side with less room all are
 * narrower alike, on the other they have what is left over, so the pointer finds a card wherever it goes from there. Those
 * after it that have no whole place go on past the row's end up to `brim`.
 */
export function laidAround(spots: readonly Rect[], i: number, x: number, wide: number, brim: number): readonly Rect[] {
  const own = spots[i]!;
  const half = (wide - own.w) / 2;
  const big = clamp(own.x - half, x + WITHIN - wide, x - WITHIN);
  const place = clamp(big + half, x + WITHIN - own.w, x - WITHIN);
  /** Cards between the raised one and the row's end, from where the layout has them beside it to `from` and `to`; and back again as they lie while none is up. */
  const beside = (cards: readonly Rect[], by: number, from: number, to: number, back: number): readonly Rect[] => {
    if (cards.length === 0) return [];
    const at = cards[0]!.x + by;
    const k = (to - from) / (cards.at(-1)!.x + cards.at(-1)!.w + by - at);
    return cards.map((c) => ({ ...c, x: from + (c.x + by - at) * k + back, w: Math.min(c.w * k, Math.max(c.w, wide / RAISED_K)) }));
  };
  const [before, after] = [spots.slice(0, i), spots.slice(i + 1)];
  const moved = big + half - own.x;
  const end = (after.at(-1)?.x ?? 0) + (after.at(-1)?.w ?? 0) + half;
  return [
    ...beside(before, -half, (before[0]?.x ?? 0) - half, (before.at(-1)?.x ?? 0) + (before.at(-1)?.w ?? 0) - half + moved, place - big),
    { ...own, x: place },
    ...beside(after, half, (after[0]?.x ?? 0) + half + moved, Math.max(end, Math.min(brim, end + moved)), place + own.w - big - wide),
  ];
}

export class HandPlaces {
  private over = false;
  private row: Row<Rect> = { uids: [], spots: [] };
  /** The row as the hand's layout has it. */
  private laid: Row<Rect> = this.row;
  private pointer: Point | null = null;
  /** The card whose own controls the pointer is on: they lie past its place. */
  private on: CardUid | null = null;
  private up: CardUid | null = null;
  private keyed = false;
  /** The chosen card while it stands up, where it and its controls stand, and where the pointer was last on it. */
  private chosen: { readonly uid: CardUid; readonly box: Rect; readonly controls: Rect } | null = null;
  private left: Point | null = null;
  private wide = 0;
  private top = 0;
  private room: Room = { left: 0, right: 0 };
  /** How far the cards after the one the pointer rests on may go where they came in beside it: up to the case file. */
  private brim = 0;
  /** In a hand that grew under the pointer, the card its places were laid around; null where they were not. */
  private around: number | null = null;
  private slid = 0;
  /** The turn the row was last asked for in, and whether the pointer has rested since before it: it then holds no card. */
  private turn: number | null = null;
  private rests = false;
  /** A phone's hand: its row and whether the place of a card that left it still stands open there. */
  private area: Rect | null = null;
  private open = false;
  private readonly listeners = new Set<() => void>();

  subscribe = (fn: () => void): (() => void) => {
    this.listeners.add(fn);
    return () => this.listeners.delete(fn);
  };
  isOver = (): boolean => this.over;
  /** The card the pointer is on, or null; none while a card chosen by a key goes before it (`yields`). */
  pointed = (): CardUid | null => (this.keyed ? null : this.up);

  /** Counts how often the row went on towards its layout under a moving pointer. */
  slides = (): number => this.slid;

  /** The pointer moved: over the hand or not, and where on it, null for a finger and where something else lies on the hand; `on`, the card whose controls it is on. */
  move(over: boolean, at: Point | null, on: CardUid | null = null): void {
    const was = [this.over, this.pointed()];
    this.over = over;
    if (at?.x !== this.pointer?.x || at?.y !== this.pointer?.y) this.rests = false;
    this.pointer = at;
    this.on = on;
    this.keyed = false;
    this.look();
    const slid = this.goesHome();
    if (slid) this.slid++;
    if (slid || was[0] !== this.over || was[1] !== this.pointed()) for (const fn of this.listeners) fn();
  }

  /** While a key has another card chosen, the one under a pointer that rests gives way to it. */
  yields(keyed: boolean): void {
    if (this.keyed === keyed) return;
    this.keyed = keyed;
    for (const fn of this.listeners) fn();
  }

  /**
   * The chosen card stands up at `box`, wider than its place, with its controls beside it: the pointer is on it anywhere on
   * the card and on the way from there to them, or the next card would come up under a hand that goes to press SPEND.
   * Null once it lies down.
   */
  holds(uid: CardUid | null, box: Rect | null, controls: Rect | null): void {
    if (uid === null || uid !== this.chosen?.uid) this.left = null;
    this.chosen = uid === null || box === null || controls === null ? null : { uid, box, controls };
  }

  private held(p: Point): boolean {
    const { chosen, left } = this;
    if (chosen === null || this.keyed || !this.row.uids.includes(chosen.uid)) return false;
    if (inBox(chosen.box, p)) {
      this.left = p;
      return true;
    }
    return left !== null && onItsWay(left, p, chosen.controls);
  }

  private look(): void {
    const { pointer: p, row } = this;
    const i = p === null ? null : placeAt(row.spots, p.x + (row.off ?? 0));
    // One strip over the whole row and one under it, though some of its cards stand higher; and while one is up they all
    // reach as high as it does, so along its top the next one takes over.
    const top = Math.min(...row.spots.map((s) => s.y - STRIP), ...(this.up === null ? [] : [this.top]));
    const foot = Math.max(...row.spots.map((s) => s.y + s.h)) + STRIP;
    const on = p === null || i === null || p.y < top || p.y > foot ? null : (row.uids[i]! as CardUid);
    this.up = p === null || this.rests ? null : (this.on ?? (this.held(p) ? this.chosen!.uid : on));
  }

  /**
   * Each card's place. A new turn's hand is laid as its layout has it: it is not held round a card that stayed, only
   * because the pointer was left there. Regression (played, 2026-12-24): nine new cards came in as slivers beside one that
   * was kept, with half the row empty.
   */
  of(m: EncounterModel): ReadonlyMap<CardUid, Rect> {
    if (this.turn !== null && this.turn !== m.enc.turn) {
      this.rests = true;
      this.up = null;
    }
    this.turn = m.enc.turn;
    const spots = m.hand.flatMap((_, i) => m.layout.handCards[i] ?? []);
    const now: Row<Rect> = { uids: m.hand.map((h) => h.uid as number), spots };
    if (m.layout.phone === true) return this.underThumb(m, now);
    this.wide = m.layout.raisedW;
    this.top = m.layout.raisedTop;
    this.room = { left: m.layout.hand.x, right: m.layout.hand.x + m.layout.hand.w };
    this.brim = m.layout.clip.x - BRIM;
    this.laid = now;
    const same = this.row.uids.length === now.uids.length && now.uids.every((uid, i) => uid === this.row.uids[i]);
    if (!this.over || this.pointer === null || this.up === null) this.lay(null, 0);
    else if (!same) this.changed(this.pointer.x);
    // How high each stands is always the layout's: one that serves the open step stands up.
    this.row = { ...this.row, spots: this.row.spots.map((s, i) => ({ ...s, y: spots[i]?.y ?? s.y })) };
    this.look();
    return new Map(this.row.uids.map((uid, i) => [uid as CardUid, this.place(i)]));
  }

  /**
   * A phone's row. A card that leaves it leaves its place open for a moment, so the next quick press finds each of the others
   * where it was seen; one that comes in and another turn lay the row anew. Regression (a first player by thumb, 2026-12-25):
   * the hand closed up after each card, and four times the next drag took the neighbour, once for 15 health.
   */
  private underThumb(m: EncounterModel, now: Row<Rect>): ReadonlyMap<CardUid, Rect> {
    const { row, area } = this;
    const { hand } = m.layout;
    const alike = area !== null && area.x === hand.x && area.w === hand.w && area.h === hand.h && !this.rests;
    const less = now.uids.length < row.uids.length;
    this.open = alike && now.uids.length > 0 && (less || (this.open && now.uids.length === row.uids.length)) && now.uids.every((uid) => row.uids.includes(uid));
    this.area = hand;
    this.rests = false;
    // How high each stands is the layout's in a row where one that serves the open step stands up.
    const flat = new Set(now.spots.map((s) => s.x)).size === now.spots.length;
    this.row = this.open ? { uids: now.uids, spots: now.uids.map((uid, i) => ({ ...row.spots[row.uids.indexOf(uid)]!, ...(flat ? { y: now.spots[i]!.y } : {}) })) } : now;
    return new Map(this.row.uids.map((uid, i) => [uid as CardUid, this.row.spots[i]!]));
  }

  /** Whether the place of a card that left a phone's hand still stands open. */
  isOpen = (): boolean => this.open;

  /** The thumb has been away for a while: the others close up. */
  closes(): void {
    if (!this.open) return;
    this.open = false;
    this.slid++;
    for (const fn of this.listeners) fn();
  }

  /** Cards came and went: the one under the pointer is still under it, and one that was played gives its place to the next. */
  private changed(x: number): void {
    const { laid } = this;
    const was = this.row.uids;
    if (laid.uids.every((uid) => was.includes(uid))) {
      this.row = stays(this.row, laid, x, { room: this.room, wide: this.wide });
      return;
    }
    const i = was.indexOf(this.up as number);
    this.lay([...was.slice(i), ...was.slice(0, i).reverse()].find((uid) => laid.uids.includes(uid)) ?? null, x);
  }

  /** Lays the row as its layout has it, or, where that takes the card `uid` from under a pointer at `x`, round that one. */
  private lay(uid: number | null, x: number): void {
    const { laid } = this;
    const i = uid === null ? -1 : laid.uids.indexOf(uid);
    const own = laid.spots[i];
    const inPlace = own === undefined || (x >= own.x + WITHIN && x <= own.x + own.w - WITHIN);
    const spots = inPlace ? laid.spots : laidAround(laid.spots, i, x, this.wide, this.brim);
    // A pointer past the end of a row that got shorter leaves the cards between no room: then the layout's own.
    const home = inPlace || spots.some((s) => s.w < LEAST);
    this.around = home ? null : uid;
    this.row = home ? laid : { uids: laid.uids, spots };
  }

  /**
   * In a hand that grew under the pointer, the card under it goes with it to its place in the layout and never away from
   * there: so those that came in narrow at the end get their room, and the pointer meets each card once on its way.
   */
  private goesHome(): boolean {
    const { up, pointer, row } = this;
    if (this.around === null || up === null || pointer === null || this.on !== null) return false;
    const far = (r: Row<Rect>): number => {
      const i = this.laid.uids.indexOf(up);
      return Math.abs((r.spots[i]?.x ?? 0) - (this.laid.spots[i]?.x ?? 0));
    };
    const was = this.around;
    this.lay(up, pointer.x);
    if (was !== up || far(this.row) < far(row)) return true;
    this.row = row;
    this.around = was;
    return false;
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
    const aside = goAside(spots, at, this.wide, this.around === null ? this.room : { ...this.room, right: Math.max(this.room.right, this.brim) });
    // Where its place had to go from under the pointer, the card stays under it.
    const x = this.pointer === null || up !== this.up || this.on !== null || (this.chosen?.uid === up && this.around === null) ? aside.x : clamp(aside.x, this.pointer.x + WITHIN - aside.w, this.pointer.x - WITHIN);
    return new Map(row.uids.map((uid, i) => [uid as CardUid, i === at ? { x, y: this.top, w: aside.w, h: RAISED_K * spots[i]!.h } : { ...spots[i]!, x: spots[i]!.x + aside.by[i]! }]));
  }
}

const places = new WeakMap<Store, HandPlaces>();

export function handPlaces(store: Store): HandPlaces {
  let p = places.get(store);
  if (p === undefined) places.set(store, (p = new HandPlaces()));
  return p;
}
