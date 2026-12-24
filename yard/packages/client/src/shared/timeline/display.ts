// What the screen shows from the presented View, and the same facts read from
// an Observation. After a replay the two must agree: the numbers the timeline
// animated end where observe() says the new state is (SPEC §3.2 rule 4, §16
// "The drawing ends where the state is").

import type { Observation, Statuses, View } from "@yard/core";

/** Every fact the encounter and run screens take from the presented View. */
export type Shown = {
  readonly hp: number;
  readonly gold: number;
  readonly deck: readonly number[];
  readonly encounter: {
    readonly turn: number;
    readonly energy: number;
    readonly block: number;
    readonly drunk: number;
    readonly statuses: Statuses;
    readonly hand: readonly { readonly uid: number; readonly paired: boolean }[];
    readonly window: readonly number[];
    /** The draw pile shows its size only (SPEC §4.2 `unseen`). */
    readonly unseenCount: number;
    readonly discard: readonly number[];
    readonly exhausted: readonly number[];
    readonly habits: readonly number[];
    readonly enemies: readonly { readonly uid: number; readonly hp: number; readonly block: number; readonly statuses: Statuses }[];
    readonly steps: readonly { readonly key: string; readonly placed: number; readonly size: number | null; readonly filled: boolean }[];
    readonly meter: number | null;
  } | null;
};

const ascending = <T extends number>(xs: readonly T[]): T[] => [...xs].sort((a, b) => a - b);

export function shownOfView(v: View): Shown {
  const e = v.encounter;
  return {
    hp: v.hp,
    gold: v.gold,
    deck: ascending(v.deck),
    encounter:
      e === null
        ? null
        : {
            turn: e.turn,
            energy: e.energy,
            block: e.block,
            drunk: e.drunk,
            statuses: { ...e.statuses },
            hand: e.hand.map((h) => ({ uid: h.uid, paired: h.paired })),
            window: [...e.window],
            unseenCount: e.unseen.length,
            discard: [...e.discard],
            exhausted: [...e.exhausted],
            habits: [...e.habits],
            enemies: e.enemies.map((x) => ({ uid: x.uid, hp: x.hp, block: x.block, statuses: { ...x.statuses } })),
            steps: e.beats.flatMap((b) => b.steps).map((s) => ({ key: s.key, placed: s.placed, size: s.size, filled: s.filled })),
            meter: e.meter,
          },
  };
}

export function shownOfObservation(o: Observation): Shown {
  const s = o.screen;
  return {
    hp: o.run.hp,
    gold: o.run.gold,
    deck: ascending(o.run.deck.map((c) => c.uid)),
    encounter:
      s.view !== "encounter"
        ? null
        : {
            turn: s.turn,
            energy: s.energy,
            block: s.block,
            drunk: s.drunk,
            statuses: { ...s.statuses },
            hand: s.hand.map((h) => ({ uid: h.uid, paired: h.paired })),
            window: s.window.map((c) => c.uid),
            unseenCount: s.unseenCount,
            discard: s.discard.map((c) => c.uid),
            exhausted: s.exhausted.map((c) => c.uid),
            habits: s.habits.map((c) => c.uid),
            enemies: s.enemies.map((x) => ({ uid: x.uid, hp: x.hp, block: x.block, statuses: { ...x.statuses } })),
            // What a man's own step asks is his health, counted off what is shown of him (core view.ts `trackBeats`).
            steps: s.beats.flatMap((b) => b.steps).map((st) => ({ key: st.key, placed: st.placed, size: s.enemies.some((x) => x.lays?.step === st.key) ? null : st.size, filled: st.filled })),
            meter: s.meter === null ? null : s.meter.filled,
          },
  };
}

/** The first difference between two values as a path, or null when they are equal. */
export function firstDifference(a: unknown, b: unknown, path = "$"): string | null {
  if (Object.is(a, b)) return null;
  if (typeof a !== "object" || typeof b !== "object" || a === null || b === null) return `${path}: ${JSON.stringify(a)} != ${JSON.stringify(b)}`;
  if (Array.isArray(a) !== Array.isArray(b)) return `${path}: array and object`;
  const keys = new Set([...Object.keys(a), ...Object.keys(b)]);
  for (const k of keys) {
    const d = firstDifference((a as Record<string, unknown>)[k], (b as Record<string, unknown>)[k], `${path}.${k}`);
    if (d !== null) return d;
  }
  return null;
}

/** The presented View against the expected one, with the unseen pile compared as a set (its order is hidden). */
export function sameView(presented: View, expected: View): string | null {
  const norm = (v: View): View => ({ ...v, deck: ascending(v.deck), encounter: v.encounter === null ? null : { ...v.encounter, unseen: ascending(v.encounter.unseen) } });
  return firstDifference(norm(presented), norm(expected));
}

/** The displayed facts against observe() of the same moment. */
export function sameShown(view: View, obs: Observation): string | null {
  return firstDifference(shownOfView(view), shownOfObservation(obs));
}
