// What a player reads off a map before a step is taken: which stops a road can still reach, and how many of each kind
// the roads from a stop to the boss hold, at the least and at the most.

import type { MapView } from "../../../../packages/core/src/index.ts";
import { LAST_STOP } from "../../../../packages/core/src/index.ts";

export type Span = { readonly least: number; readonly most: number };
export type Ways = {
  readonly on: ReadonlyMap<string, readonly string[]>;
  readonly back: ReadonlyMap<string, readonly string[]>;
};

export function waysOf(map: Pick<MapView, "stops" | "paths">): Ways {
  const on = new Map<string, string[]>(map.stops.map((s) => [s.id, []]));
  const back = new Map<string, string[]>(map.stops.map((s) => [s.id, []]));
  for (const [a, b] of map.paths) {
    on.get(a)?.push(b);
    back.get(b)?.push(a);
  }
  return { on, back };
}

/** Every stop reached from these along one side of the paths, these with them. */
export function reach(side: ReadonlyMap<string, readonly string[]>, from: readonly string[]): Set<string> {
  const seen = new Set<string>();
  const todo = [...from];
  for (let id = todo.pop(); id !== undefined; id = todo.pop()) {
    if (seen.has(id)) continue;
    seen.add(id);
    todo.push(...(side.get(id) ?? []));
  }
  return seen;
}

/** How many stops on from the first of these each stop is, at the least. */
export function farFrom(side: ReadonlyMap<string, readonly string[]>, from: readonly string[]): ReadonlyMap<string, number> {
  const far = new Map(from.map((id) => [id, 0]));
  for (const [id, n] of far) for (const x of side.get(id) ?? []) if (!far.has(x)) far.set(x, n + 1);
  return far;
}

/** The stops on some road that goes through all of these. */
export function through(ways: Ways, marks: readonly string[], ahead: ReadonlySet<string>): Set<string> {
  let left = new Set(ahead);
  for (const id of marks) {
    const near = new Set([...reach(ways.on, [id]), ...reach(ways.back, [id])]);
    left = new Set([...left].filter((x) => near.has(x)));
  }
  return left;
}

/** How many stops of each kind the roads from these to the boss hold, these counted, keeping to `within`. */
export function countsFrom(map: Pick<MapView, "stops">, ways: Ways, from: readonly string[], within: ReadonlySet<string>): ReadonlyMap<string, Span> {
  const kinds = [...new Set(map.stops.map((s) => s.kind))].filter((k) => k !== LAST_STOP);
  const kindOf = new Map(map.stops.map((s) => [s.id, s.kind]));
  return new Map(kinds.map((kind) => {
    const known = new Map<string, Span>();
    const of = (id: string): Span => {
      const had = known.get(id);
      if (had !== undefined) return had;
      const on = (ways.on.get(id) ?? []).filter((x) => within.has(x)).map(of);
      const own = kindOf.get(id) === kind ? 1 : 0;
      const it = { least: own + (on.length === 0 ? 0 : Math.min(...on.map((x) => x.least))), most: own + (on.length === 0 ? 0 : Math.max(...on.map((x) => x.most))) };
      known.set(id, it);
      return it;
    };
    const all = from.filter((x) => within.has(x)).map(of);
    return [kind, all.length === 0 ? { least: 0, most: 0 } : { least: Math.min(...all.map((x) => x.least)), most: Math.max(...all.map((x) => x.most)) }] as const;
  }));
}
