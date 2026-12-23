// What the chart says of a stop, and at its head.

import { KINDS } from "../content/foes.ts";
import type { SeenStop } from "../rules/observe.ts";
import { BERTH, STOPS } from "./words.ts";

/** What a stop is called. */
export const stopName = (kind: SeenStop["kind"], act: number): string => (kind === "boss" && act === 3 ? BERTH : STOPS[kind].name);

/** Who stands there, each kind once and how many of it. */
export function whoOf(foes: SeenStop["foes"]): readonly { readonly id: string; readonly n: number }[] {
  const all = new Map<string, number>();
  for (const f of foes) all.set(f.id, (all.get(f.id) ?? 0) + 1);
  return [...all].map(([id, n]) => ({ id, n }));
}

/** The hull a kind of ship has before anybody has touched it. */
export const hullOf = (id: string): number => KINDS[id]?.hull ?? 0;
