// What the chart says of a stop, and at its head.

import { KINDS } from "../content/foes.ts";
import { fullHull } from "../fight/types.ts";
import type { SeenStop } from "../rules/observe.ts";
import { BERTH, BERTH_LINE, STOPS } from "./words.ts";

/** What a stop is called. */
const atBerth = (kind: SeenStop["kind"], act: number): boolean => kind === "boss" && act === 3;
export const stopName = (kind: SeenStop["kind"], act: number): string => (atBerth(kind, act) ? BERTH : STOPS[kind].name);
/** What one gets or risks there. */
export const stopLine = (kind: SeenStop["kind"], act: number): string => (atBerth(kind, act) ? BERTH_LINE : STOPS[kind].line);

/** Who stands there, each kind once and how many of it. */
export function whoOf(foes: SeenStop["foes"]): readonly { readonly id: string; readonly n: number }[] {
  const all = new Map<string, number>();
  for (const f of foes) all.set(f.id, (all.get(f.id) ?? 0) + 1);
  return [...all].map(([id, n]) => ({ id, n }));
}

/** The hull a kind of ship has before anybody has touched it, where every hull is multiplied by `share`. */
export const hullOf = (id: string, share: number): number => fullHull(KINDS[id] ?? { hull: 0 }, share);
