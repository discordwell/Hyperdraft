// A foe's own place on the course that goes one block nearer Wren each turn, and from block 1 back to the last: the
// Stair Watch's lamplight and the block a Crawler hangs over (2026-12-22). No two foes of a kind share a block: the one
// that would come to another's takes the next one toward her.

import type { FoeCtx } from "./foe.ts";

/** A foe of the kind in the line's order; `stays` where it makes no move this turn, so it keeps its block. */
type Place = { readonly uid: number; readonly at: number; readonly stays: boolean };

const places = (x: FoeCtx): readonly Place[] =>
  x.es.enc.enemies.flatMap((e) => {
    const me = x.c.foes?.[e.uid];
    return me?.ask === x.me.ask && me.at !== undefined ? [{ uid: e.uid as number, at: me.at, stays: e.justIn || e.intent === null || e.intent.hesitate }] : [];
  });

const nearer = (at: number, len: number): number => (at <= 0 ? len - 1 : at - 1);

/** The first block from `at` toward Wren, and round from the first to the last, where none of `taken` is. */
function clear(taken: readonly Place[], at: number, len: number): number {
  let block = at;
  for (let i = 0; i < len && taken.some((p) => p.at === block); i++) block = nearer(block, len);
  return block;
}

/** Where a foe goes as its turn is done: past those before it in the line, which have gone already, and those that stay. */
function goes(all: readonly Place[], uid: number, len: number): number {
  const i = all.findIndex((p) => p.uid === uid);
  return clear(all.filter((p, k) => k < i || (k > i && p.stays)), nearer(all[i]!.at, len), len);
}

/** Where it will be once the foes have acted, every one of its kind before it gone first. */
function next(x: FoeCtx): number {
  let all = places(x);
  for (const p of all) if (!p.stays) all = all.map((m) => (m.uid === p.uid ? { ...m, at: goes(all, p.uid, x.c.len) } : m));
  return all.find((p) => p.uid === x.foe)!.at;
}

/** It takes its place: `at`, or the last block of a shorter course, or the next one toward her that is free of its kind. */
export function take(x: FoeCtx, at: number): void {
  const others = places(x).filter((p) => p.uid !== x.foe);
  x.me.at = clear(others, Math.min(at, x.c.len - 1), x.c.len);
  x.me.next = nearer(x.me.at, x.c.len);
}

/** Wren's turn starts: it is on the course as that now is, and the page is told where it goes. */
export function ready(x: FoeCtx): void {
  if (x.me.at! >= x.c.len) take(x, x.c.len - 1);
  x.me.next = next(x);
}

/** Its move is made: it goes on to the next block. */
export function go(x: FoeCtx): number {
  x.me.at = goes(places(x), x.foe, x.c.len);
  return x.me.at;
}

/** Whether a card or a thing on blocks `from` to `to` is on its block; one beside the course (-1) or in the hand (-2) is on none. */
export const under = (x: FoeCtx, from: number, to: number): boolean => from >= 0 && x.me.at! >= from && x.me.at! <= to;
