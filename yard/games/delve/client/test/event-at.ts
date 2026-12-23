// A run that stands at an event of a test's choosing: the scripted run's first event stop, with every other event of the
// pool met already, so the one asked for is the one drawn there. Which event a run's own seed draws at the stop changes
// with the pool.

import type { GameState } from "../../../../packages/core/src/index.ts";
import { EVENTS } from "../../content/events.ts";
import { COURSE } from "../../mechanics/types.ts";
import type { DelveObs, DelveState } from "../shape.tsx";
import { script } from "./scripted.ts";

/** `at.seed` is the seed a gamble falls by; the map stays the scripted run's. */
export function eventAt(event: string, at: { readonly act: number; readonly gold?: number; readonly hp?: number; readonly seed?: number }): DelveState {
  const f = script(null).frames.find((x) => x.id === "bench");
  if (f === undefined || f.save === null) throw new Error("the scripted run comes to no event");
  const s = f.save as DelveState;
  const run = s.inner.run;
  const met = EVENTS.filter((e) => e.id !== event).map((e, i) => ({ act: 0, stop: `none-${i}`, event: e.id, on: true }));
  const inner = {
    ...s.inner,
    run: { ...run, act: at.act, gold: at.gold ?? run.gold, hp: at.hp ?? run.hp, seed: (at.seed ?? run.seed) as typeof run.seed, mech: { ...run.mech, [COURSE]: { ...((run.mech?.[COURSE] ?? {}) as object), met } } },
  } as unknown as GameState;
  return { ...s, inner };
}

/** The key of the event's choice, counted from 0, or undefined where it cannot be taken. */
export const choiceKey = (o: DelveObs, i: number) => {
  const payload = o.event?.choices[i]?.payload;
  return o.legal.find((l) => l.action.t === "inner" && l.action.action.t === "mech" && l.action.action.payload === payload)?.key;
};
