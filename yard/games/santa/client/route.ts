// The way he plans: the houses he marked on the map, and the streets that lead through all of them. Pure, over the shell's map facts.

export type Way = readonly [from: string, to: string];

/** The stops one can still come to from `from` along `ways`, those of `from` among them. */
export function reach(from: readonly string[], ways: readonly Way[]): ReadonlySet<string> {
  const seen = new Set(from), todo = [...from];
  for (let id = todo.pop(); id !== undefined; id = todo.pop()) for (const [a, b] of ways) if (a === id && !seen.has(b)) { seen.add(b); todo.push(b); }
  return seen;
}
const back = (ways: readonly Way[]): readonly Way[] => ways.map(([a, b]) => [b, a] as const);
/** All that lies on some way through `id`, before it and past it. */
const with_ = (id: string, ways: readonly Way[]): ReadonlySet<string> => new Set([...reach([id], ways), ...reach([id], back(ways))]);

/**
 * What a press on `id` makes of the marks: it is marked, or no longer. As marks are a way one can drive, those that no way joins with a new
 * one go: the other house of the same column, or one that `id` does not lead to.
 */
export function marked(marks: readonly string[], id: string, ways: readonly Way[]): readonly string[] {
  if (marks.includes(id)) return marks.filter((m) => m !== id);
  const goes = with_(id, ways);
  return [...marks.filter((m) => goes.has(m)), id];
}

/** The ways that a drive through all `marks` can take, by `from>to`: `sure` where there is no other, `may` where one still chooses. */
export function through(marks: readonly string[], next: readonly string[], ways: readonly Way[]): { readonly sure: ReadonlySet<string>; readonly may: ReadonlySet<string> } {
  const sure = new Set<string>(), may = new Set<string>();
  if (marks.length === 0) return { sure, may };
  const ahead = reach(next, ways), open = ways.filter(([a]) => ahead.has(a)), on = [...ahead].filter((id) => marks.every((m) => m === id || with_(m, open).has(id)));
  // No further than the last house he marked.
  const before = new Set(marks.flatMap((m) => [...reach([m], back(open))])), kept = new Set(on.filter((id) => before.has(id)));
  const doors = next.filter((id) => kept.has(id)), between = open.filter(([a, b]) => kept.has(a) && kept.has(b));
  // A way is sure where nothing goes beside it: without it the last marked house is not reached.
  const last = marks.filter((m) => kept.has(m) && !between.some(([a]) => a === m));
  for (const w of between) (last.some((m) => !reach(doors, between.filter((x) => x !== w)).has(m)) ? sure : may).add(w.join(">"));
  for (const d of doors) (doors.length === 1 ? sure : may).add(`>${d}`);
  return { sure, may };
}
