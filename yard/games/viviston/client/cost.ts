// What each fight she can go to now will about cost her. While the chart lies open a worker fights them, one at a time
// and some times each, and what came of it is kept until something in her or the lights is another. Without a worker the
// chart says nothing of it.

import { useEffect, useMemo, useSyncExternalStore } from "react";
import type { Cost } from "../fight/cost.ts";
import { DICE, FIRST, costOf } from "../fight/cost.ts";
import type { Meeting } from "../rules/fight-door.ts";
import type { SeenStop } from "../rules/observe.ts";

export type Order = { readonly key: string; readonly meeting: Meeting; readonly seed: number };
export type Fought = { readonly key: string; readonly left: number };
type Reckoned = { readonly meeting: Meeting; readonly left: readonly number[] };

let all = new Map<string, Reckoned>();
let pointed = "", open = false, busy = false;
let hand: Worker | null | undefined;
const heard = new Set<() => void>();
const hear = (f: () => void): (() => void) => { heard.add(f); return () => void heard.delete(f); };

/** The one to fight next: any that has no number yet before all others, the one that is pointed at, and those that cost most. */
function next(): Order | null {
  const [first] = [...all].filter(([, r]) => r.left.length < DICE).map(([key, r]) => ({ key, meeting: r.meeting, n: r.left.length, late: (r.left.length < FIRST ? 0 : 4) + (key === pointed ? 0 : r.meeting.rank === "fight" ? 2 : 1) }))
    .sort((a, b) => a.late - b.late || a.n - b.n);
  return first === undefined ? null : { key: first.key, meeting: first.meeting, seed: first.n + 1 };
}
function go(): void {
  const order = open && !busy ? next() : null;
  if (order === null || hand === null) return;
  try {
    hand ??= start();
    hand.postMessage(order);
    busy = true;
  } catch { gone(); }
}
function start(): Worker {
  const w = new Worker(new URL("./cost-worker.ts", import.meta.url), { type: "module" });
  w.onmessage = ({ data: { key, left } }: MessageEvent<Fought>) => {
    busy = false;
    const r = all.get(key);
    if (r !== undefined) all.set(key, { ...r, left: [...r.left, left] });
    for (const f of heard) f();
    go();
  };
  w.onerror = gone;
  return w;
}
function gone(): void {
  hand = null;
  for (const f of heard) f();
}

/** While this page lies open, these fights are reckoned. */
export function useReckoning(stops: readonly SeenStop[]): void {
  useEffect(() => {
    all = new Map(stops.flatMap(({ meets }) => { const key = JSON.stringify(meets); return meets === null ? [] : [[key, all.get(key) ?? { meeting: meets, left: [] }]]; }));
    open = true;
    go();
    return () => { open = false; };
  }, [stops]);
}
/** What this fight will about cost her: `soon` while it is being fought, before the others now; null when it cannot be known. */
export function useCost(meeting: Meeting | null): Cost | "soon" | null {
  const key = useMemo(() => JSON.stringify(meeting), [meeting]);
  useEffect(() => { pointed = key; }, [key]);
  const left = useSyncExternalStore(hear, () => (hand === null ? null : all.get(key)?.left ?? NONE));
  const cost = meeting === null || left === null || left.length < FIRST ? null : costOf(meeting.blood, left);
  // That it kills her is not said before all of them are fought, for the next one may take it back.
  return meeting === null || left === null ? null : cost === null || (cost === "dies" && left.length < DICE) ? "soon" : cost;
}
const NONE: readonly number[] = [];
