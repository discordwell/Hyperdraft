// A hand's row as it stands under a pointer: for the shared hand (Hand.tsx) and for any hand a game draws itself. Asked
// for so by the owner, 2026-12-23, of every game: while cards are drawn and played, the card under the pointer stays under
// the pointer. While the pointer reads a card its row is kept (row.ts `stays`), and for half a second after it has left;
// then it is laid anew. A new turn, with none of its cards in it, is laid anew at once.
//
// What the pointer reads changes when the pointer moves or when the card it reads leaves, never because the row moved under
// a pointer at rest: say only a real move of it (`moved`).
//
// A hand that stands in more than one line is kept in the line the pointer is in. The cards of one line need not stand at
// one height: they may lie on a swell.

import { useEffect, useReducer, useRef } from "react";
import type { Keeps, Row, Strip } from "./row.ts";
import { answers, placeAt, stays } from "./row.ts";

/** How long after the pointer has left the row it is laid anew, in ms. */
export const LEFT_MS = 500;
/** How much of the way between a card and the pointer that reads it is made up for each px the pointer goes on: less than 1, so it never comes back to a card it has passed. */
const EASES = 0.4;

type MouseAt = { readonly x: number; readonly y: number };
/** Where the mouse is, as its last event on the page told it, and where it was before that one. */
const mouse: { at: MouseAt | null; was: MouseAt | null } = { at: null, was: null };
if (typeof window !== "undefined") {
  const heard = (e: PointerEvent): void => {
    if (e.pointerType === "mouse") [mouse.was, mouse.at] = [mouse.at, { x: e.clientX, y: e.clientY }];
  };
  for (const event of ["pointermove", "pointerdown"] as const) window.addEventListener?.(event, heard, { capture: true, passive: true });
}

/** An event of the mouse, as `moved` reads it. `relatedTarget`: where one that leaves goes to. */
export type MouseMove = { readonly type: string; readonly clientX: number; readonly clientY: number; readonly movementX: number; readonly movementY: number; readonly relatedTarget?: unknown };
const isAt = (at: MouseAt, e: MouseMove): boolean => at.x === e.clientX && at.y === e.clientY;
/**
 * Whether an event of the mouse is a move of its own: a browser also sends one where the page has moved under a mouse at
 * rest, a move of it or a leave. Where it tells no way (Chrome: of a page's first move, and of no leave) the place it came
 * to says it, or that it went out of the window.
 * Regression (2026-12-23): as a card was drawn, the places of a hand were on their way for a moment, the browser said that the
 * mouse at rest had left them, and the card it read went down.
 */
export const moved = (e: MouseMove): boolean => {
  if (e.movementX !== 0 || e.movementY !== 0) return true;
  // The page hears a move before anybody in it does, and a leave before the move it belongs to.
  if (e.type === "pointermove") return mouse.was === null || !isAt(mouse.was, e);
  const out = (e.type === "pointerout" || e.type === "pointerleave") && (e.relatedTarget === null || (typeof window !== "undefined" && e.relatedTarget === window));
  return out || (mouse.at !== null && !isAt(mouse.at, e));
};

/** A card's place in a hand of one line or more. */
export type Placed = Strip & { readonly y: number; readonly h: number };
/** How high a place stands and how high it is. */
export type Level = { readonly y: number; readonly h: number };
/**
 * The places that stand in one line with this one, by their numbers in the hand: their tops and their feet no more than half
 * the lower one's height from its own. So what stands beside the hand and is far lower than a card (a game's jars) is in no
 * line of the cards: the first jar slid into the place of a hand that was put away (a film, 2026-12-23).
 */
export const lineOf = (spots: readonly Placed[], of: Level): readonly number[] => spots.flatMap((s, i) => (Math.max(Math.abs(s.y - of.y), Math.abs(s.y + s.h - of.y - of.h)) < Math.min(s.h, of.h) / 2 ? [i] : []));

/** A row kept under the pointer that reads it. `anew` is called when the row has changed by itself: the pointer has been gone for a while. */
export class KeptRow<S extends Placed> {
  private row: Row<S> = { uids: [], spots: [] };
  /** The hand as it was last handed in, and what tells one from another. */
  private laid: Row<S> = this.row;
  private is = "";
  private room = "";
  /** Where the pointer was last read, across the row, and its place's level; null once the row is laid without it. */
  private at: (Level & { readonly x: number }) | null = null;
  private uid: number | null = null;
  /** Where the pointer was last seen across the row. */
  private seen: number | null = null;
  private leaving: ReturnType<typeof setTimeout> | null = null;
  private readonly anew: () => void;
  constructor(anew: () => void) {
    this.anew = anew;
  }

  /** The card the pointer reads, or null. */
  get on(): number | null {
    return this.uid;
  }
  /** The row as it stands. */
  get now(): Row<S> {
    return this.row;
  }
  /** The row as it will stand once the pointer has left it: the same one where nothing is kept for it. */
  get next(): Row<S> {
    return this.laid;
  }
  /** The place whose line the pointer keeps, or null. */
  get line(): Level | null {
    return this.at;
  }
  /** Where across the row the pointer is while it reads a card, or null. */
  get x(): number | null {
    return this.uid === null ? null : (this.at?.x ?? null);
  }

  /**
   * The row for these cards where the game lays them now. The same hand twice is the same row, and in another room the hand
   * is laid anew; how wide a card is raised, and what is left between two that go aside, may change with every card that
   * comes or goes. `stands`: the game keeps their places itself (places.ts), so they are where it says whatever the pointer
   * rests on, and it reads whoever stands there.
   */
  lay(uids: readonly number[], spots: readonly S[], keeps: Keeps, stands = false): Row<S> {
    const [is, room] = [JSON.stringify([uids, spots]), JSON.stringify([keeps.room.left, keeps.room.right])];
    if (is === this.is && room === this.room) return this.row;
    const [were, anew] = [this.row.uids, room !== this.room];
    [this.is, this.room, this.laid] = [is, room, { uids, spots }];
    this.row = this.at === null || anew || stands ? this.laid : this.kept(this.row, this.laid, this.at, keeps);
    // Of a hand all new it reads nothing until it moves, and nothing is kept for it.
    if (this.at !== null && !uids.some((uid) => were.includes(uid))) [this.uid, this.at] = [null, null];
    // What it read is there still, or its place is another's now.
    else if (this.at !== null && this.uid !== null && (stands || !uids.includes(this.uid))) this.uid = this.under(this.at.x);
    return this.row;
  }
  /** `now` with the line the pointer is in as `stays` has it. */
  private kept(was: Row<S>, now: Row<S>, at: Level & { readonly x: number }, keeps: Keeps): Row<S> {
    const of = (row: Row<S>): { readonly line: readonly number[]; readonly row: Row<S> } => {
      const line = lineOf(row.spots, at);
      return { line, row: { uids: line.flatMap((i) => (i < row.uids.length ? [row.uids[i]!] : [])), spots: line.map((i) => row.spots[i]!), ...(row.off === undefined ? {} : { off: row.off }) } };
    };
    const [before, after] = [of(was), of(now)];
    const stands = stays(before.row, after.row, at.x, keeps);
    const spots = [...now.spots];
    after.line.forEach((i, n) => (spots[i] = stands.spots[n]!));
    return { uids: now.uids, spots, ...(stands.off === undefined ? {} : { off: stands.off }) };
  }

  /** The card whose place the pointer is on at `x`, across its line; null where that is none's. */
  under(x: number): number | null {
    return this.at === null ? null : this.in(this.at, x);
  }
  /** The card whose place it is at `x` in the line of this level; null where that is none's. */
  private in(of: Level, x: number): number | null {
    const line = lineOf(this.row.spots, of);
    const n = placeAt(line.map((i) => this.row.spots[i]!), x + (this.row.off ?? 0));
    return n === null ? null : (this.row.uids[line[n]!] ?? null);
  }
  /**
   * Whose place it is at `x` in the line this card stands in, or this card past the line's ends: what a move of the pointer
   * reads that came to this card's face. A face on its way to its place, or back to it, lies over another one's meanwhile.
   * Regression (2026-12-23): of three quick moves along a hand of ten the last landed on the face of the card
   * read before, gliding home, and that card stayed up over a pointer at rest on its neighbour's place.
   */
  whose(uid: number, x: number): number {
    const own = this.row.spots[this.row.uids.indexOf(uid)];
    return own === undefined ? uid : (this.in(own, x) ?? uid);
  }

  /**
   * The pointer has moved, and reads this card at `x`. `off`: how far from there its place is at rest, where the cards stand
   * aside for one that something else has raised (a key), and it was the card as it is seen that the pointer came to. As the
   * pointer goes on along the hand that way is made up, so that soon each card is read at its place again.
   */
  reads(uid: number, x: number, off = this.eased(x)): void {
    const i = this.row.uids.indexOf(uid);
    if (i < 0) return;
    this.stay();
    const { y, h } = this.row.spots[i]!, line = lineOf(this.row.spots, { y, h });
    const { from, to } = answers(line.map((k) => this.row.spots[k]!), line.indexOf(i));
    this.seen = x;
    // A raised card is larger than its place: wherever on it the pointer is, it is its place that is kept.
    this.at = { x: Math.max(from, Math.min(to - 1, x + off)) - off, y, h };
    this.uid = uid;
    if (off !== (this.row.off ?? 0)) this.row = { ...this.row, off };
  }
  /** What is left of the row's `off` once the pointer has come to `x`. */
  private eased(x: number): number {
    const off = this.row.off ?? 0;
    return off === 0 || this.seen === null ? off : Math.sign(off) * Math.max(0, Math.abs(off) - EASES * Math.abs(x - this.seen));
  }

  /** The pointer has left the row; `now`: with a card of it, or for good, so nothing is kept for it. Said again as it goes on elsewhere, it is as at first. */
  left(now = false): void {
    const off = this.row.off ?? 0;
    this.uid = null;
    if (off !== 0) this.row = { ...this.row, off: 0 };
    if (this.at === null) return;
    this.at = { ...this.at, x: this.at.x + off };
    if (now) {
      this.stay();
      return this.rest();
    }
    this.leaving ??= setTimeout(() => {
      this.leaving = null;
      const was = this.row;
      this.rest();
      if (was !== this.row) this.anew();
    }, LEFT_MS);
  }

  /** Lays the row anew. */
  private rest(): void {
    this.at = null;
    this.row = this.laid;
  }
  private stay(): void {
    if (this.leaving !== null) clearTimeout(this.leaving);
    this.leaving = null;
  }
  stop(): void {
    this.stay();
  }
}

/** The row of a hand that is drawn by React, and what its pointer says to it: `reads` as it moves over a card (`whose` place that is), `left` as it goes. */
export type ReadRow<S extends Placed> = {
  readonly row: Row<S>;
  /** Where its cards go once the pointer has left it (`KeptRow.next`). */
  readonly next: Row<S>;
  /** The card the pointer reads, or null; where it is across the row while it reads one; and the place whose line it keeps. */
  readonly on: number | null;
  readonly x: number | null;
  readonly line: Level | null;
  readonly under: (x: number) => number | null;
  readonly whose: (uid: number, x: number) => number;
  readonly reads: (uid: number, x: number, off?: number) => void;
  readonly left: (now?: boolean) => void;
};

/** `KeptRow` for a component: it is drawn again whenever the row or what the pointer reads has changed. */
export function useRow<S extends Placed>(uids: readonly number[], spots: readonly S[], keeps: Keeps, stands = false): ReadRow<S> {
  const [, draw] = useReducer((n: number) => n + 1, 0);
  const ref = useRef<KeptRow<S> | null>(null);
  const kept = (ref.current ??= new KeptRow<S>(draw));
  useEffect(() => () => kept.stop(), [kept]);
  const row = kept.lay(uids, spots, keeps, stands);
  /** Does it, and draws anew where it changed something. */
  const then = (what: () => void): void => {
    const [on, now] = [kept.on, kept.now];
    what();
    if (on !== kept.on || now !== kept.now) draw();
  };
  return { row, next: kept.next, on: kept.on, x: kept.x, line: kept.line, under: (x) => kept.under(x), whose: (uid, x) => kept.whose(uid, x), reads: (uid, x, off) => then(() => kept.reads(uid, x, off)), left: (now) => then(() => kept.left(now)) };
}
