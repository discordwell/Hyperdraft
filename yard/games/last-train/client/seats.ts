// The fight's hand in its row (fight.tsx): every card keeps its place, and with it its number key, until END TURN. A card
// that leaves the hand leaves its place empty, one that comes back has its own again, and one drawn takes the first empty
// place; where none is, room is made for it, and nobody goes from under the hand that reaches for them (the shell's
// ui/hand/places.ts). Regression (a stranger's run, 2026-12-24): the hand had closed up after a card was played, and Buckshot
// was taken for the Mail Car that had stood there.

import { useRef } from "react";
import type { HandProps } from "../../../packages/shell/src/ui/hand/Hand.tsx";
import type { HandSpot } from "../../../packages/shell/src/ui/hand/lay.ts";
import { SIGHT } from "../../../packages/shell/src/ui/hand/lay.ts";
import type { Seat, Seated, Spacing } from "../../../packages/shell/src/ui/hand/places.ts";
import { joinRow, makeRoom, placesOf, putBeside, seated } from "../../../packages/shell/src/ui/hand/places.ts";
import type { Strip } from "../../../packages/shell/src/ui/hand/row.ts";
import type { Rect } from "../../../packages/shell/src/game.ts";
import { HAND_LAY, handSpots } from "./layout.tsx";
import { tabSpots } from "./phone/band.tsx";
import type { TabHolds, TabWriting } from "./phone/fight.tsx";
import { TAB_GAP, TAB_MOST, phoneHandTabs, tabNeed, tabWays } from "./phone/fight.tsx";

export type Seats<C> = {
  /** The cards from left to right, and what the shell's hand is told of their places. */
  readonly cards: readonly C[];
  readonly keeps: NonNullable<HandProps["keeps"]>;
  readonly spots: readonly HandSpot[];
  /** On a phone, how the tabs are written; null at a desk. */
  readonly tabs: TabWriting | null;
};

/**
 * The places from left to right: the number of each, whose it is, and where and how wide it is seen. `way`: how a phone's
 * tabs are written. `ticket`: a place as the desk laid it, for how large its ticket is and whether it shows its words.
 */
type Placed = { readonly order: readonly number[]; readonly whose: readonly number[]; readonly strips: readonly Strip[]; readonly way: TabWriting | null; readonly ticket: HandSpot | null };

/** A row the places stand in, a desk's or a phone's. */
type Rack = {
  readonly lay: (order: readonly number[]) => Pick<Placed, "strips" | "way" | "ticket">;
  /** How it can be written from this way on, the names smaller each time; and how wide a place has to be seen then. */
  readonly ways: (from: TabWriting | null) => readonly (TabWriting | null)[];
  readonly need: (place: number, way: TabWriting | null) => number;
  readonly spacing: Spacing;
};

const desk = (w: number): Rack => ({
  lay: (order) => {
    const spots = handSpots(order.length, w);
    return { strips: spots.map((s) => ({ x: s.x, w: s.inSight })), way: null, ticket: spots[0] ?? null };
  },
  ways: () => [null],
  need: () => SIGHT,
  spacing: { room: w, gap: 0, apart: HAND_LAY.gap! },
});

const phone = (row: Pick<Rect, "w" | "h">, holds: readonly TabHolds[]): Rack => ({
  lay: (order) => {
    const { slots, px, lines, over } = phoneHandTabs(row, order.map((p) => holds[p]!.name), order.map((p) => holds[p]!.sign));
    return { strips: slots.map(({ x, w }) => ({ x, w })), way: { px, lines, over }, ticket: null };
  },
  ways: (from) => tabWays(row).slice(Math.max(0, tabWays(row).findIndex((way) => way.px === from?.px && way.over === from.over))),
  need: (place, way) => tabNeed(holds[place]!, way!),
  spacing: { room: row.w, gap: TAB_GAP, apart: TAB_GAP },
});

const endOf = (strips: readonly Strip[]): number => Math.max(0, ...strips.map((s) => s.x + s.w));
const wideIn = ({ ticket }: Placed): number => ticket?.w ?? TAB_MOST;

/** Where the hand goes for a card: the place as it stood before the play whose cards are coming; null for one nobody reaches for yet. */
type Reached = (place: number) => Strip | null;

/** The places as seats of a row written so. */
const seatsOf = (placed: Placed, rack: Rack, way: TabWriting | null, reached: Reached): readonly Seat[] =>
  placed.order.map((p, i) => {
    const now = placed.strips[i]!, was = reached(p);
    return { need: rack.need(p, way), wide: Math.max(wideIn(placed), (was ?? now).w), x: (was ?? now).x, seen: was?.w ?? null };
  });

/** The places with their cards' names whole, where a card has come to one too narrow for its own. A row that goes on past its end grows by as much there. */
function named(placed: Placed, rack: Rack, reached: Reached): Placed {
  const lacks = placed.order.reduce((sum, p, i) => sum + Math.max(0, rack.need(p, placed.way) - placed.strips[i]!.w), 0), end = endOf(placed.strips);
  if (lacks === 0) return placed;
  const past = end > rack.spacing.room, spacing = past ? { ...rack.spacing, room: end + lacks } : rack.spacing;
  for (const way of past ? [placed.way] : rack.ways(placed.way)) {
    const strips = makeRoom(seatsOf(placed, rack, way, reached), spacing);
    if (strips !== null) return { ...placed, strips, way };
  }
  return { ...placed, ...rack.lay(placed.order) };
}

/**
 * The places with one more, `own`, that came beside `next`. A phone's row that has no room for one more has it past its end,
 * where it scrolls to it and nobody moves; a desk's is laid anew.
 */
function joined(placed: Placed, own: number, next: number | null, rack: Rack, reached: Reached): Placed {
  const beside = putBeside(placed.order, next, own);
  if (endOf(placed.strips) <= rack.spacing.room)
    for (const way of rack.ways(placed.way)) {
      const row = joinRow(seatsOf(placed, rack, way, reached), { need: rack.need(own, way), wide: wideIn(placed), x: null, seen: null }, beside.indexOf(own), rack.spacing);
      if (row !== null) return { ...placed, order: placed.order.toSpliced(row.at, 0, own), strips: row.strips, way };
    }
  if (placed.way === null) return { ...placed, order: beside, ...rack.lay(beside) };
  return { ...placed, order: [...placed.order, own], strips: [...placed.strips, { x: endOf(placed.strips) + rack.spacing.apart, w: rack.need(own, placed.way) }] };
}

/** The hand's places in a fight, step by step: for a component to keep one of (`useSeats`). */
export class HandSeats<C extends { readonly uid: number }> {
  private now: Seated | null = null;
  /** The cards that had a place in this laying of the hand, and how the places stood each time, by whose they were. */
  private laid = "";
  private readonly had = new Map<number, C>();
  private readonly stood = new Map<string, Placed>();
  private last: Placed | null = null;
  /** The cards last in the hand, and how the places stood as a card last left it. */
  private hand: readonly number[] = [];
  private before: Placed | null = null;

  /**
   * The cards of the hand by their places in a row, for as long as `turn` names the same turn of the same fight. `holds`: what
   * a phone's tab for a card has to hold; null at a desk.
   */
  at(turn: string, hand: readonly C[], row: Pick<Rect, "w" | "h">, holds: ((card: C) => TabHolds) | null): Seats<C> {
    const now = (this.now = seated(this.now, turn, hand.map((c) => c.uid))), { whose, beside } = now;
    const first = whose.length - beside.length, laid = [now.nth, first, row.w, row.h, holds === null].join();
    if (laid !== this.laid) {
      this.had.clear();
      this.stood.clear();
      [this.laid, this.last, this.before] = [laid, null, null];
    }
    for (const c of hand) this.had.set(c.uid, c);
    const rack = holds === null ? desk(row.w) : phone(row, whose.map((uid) => { const c = this.had.get(uid); return c === undefined ? { name: "", sign: 0 } : holds(c); }));
    const key = whose.join(), was = this.stood.get(key) ?? this.last;
    if (this.hand.some((uid) => !now.hand.includes(uid))) this.before = this.last;
    this.hand = now.hand;
    let placed: Placed;
    if (was !== null && was.order.length <= whose.length) placed = { ...was, whose };
    else {
      const order = Array.from({ length: first }, (_, i) => i);
      placed = { order, whose, ...rack.lay(order) };
    }
    // With no card come since, the signs of one may have grown.
    const stood = (this.last?.whose.join() === key ? null : this.before) ?? placed;
    const reached: Reached = (p) => (whose[p] === stood.whose[p] && now.hand.includes(whose[p]!) ? (stood.strips[stood.order.indexOf(p)] ?? null) : null);
    placed = named(placed, rack, reached);
    for (let own = placed.order.length; own < whose.length; own++) placed = joined(placed, own, beside[own - first]!, rack, reached);
    this.last = placed;
    this.stood.set(key, placed);
    const at = placesOf(now, placed.order);
    return { cards: at.map(({ uid }) => hand.find((c) => c.uid === uid)!), keeps: { nth: now.nth, order: placed.order, at: at.map((p) => p.at) }, spots: spotsOf(placed, row.h), tabs: placed.way };
  }
}

/** The places as the shell's hand takes them: a phone's tabs side by side; a desk's tickets as large as they were laid, one over the other where they have to be, the last no wider than the row. */
function spotsOf({ strips, ticket }: Placed, h: number): readonly HandSpot[] {
  if (ticket === null) return tabSpots(strips.map((s) => ({ ...s, y: 0, h })));
  return strips.map(({ x, w }, i) => ({ ...ticket, x, w: i === strips.length - 1 ? w : ticket.w, inSight: w, narrow: ticket.narrow || w < ticket.w }));
}

export function useSeats<C extends { readonly uid: number }>(): HandSeats<C> {
  const ref = useRef<HandSeats<C> | null>(null);
  return (ref.current ??= new HandSeats<C>());
}
