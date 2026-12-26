// The houses he marks on the map, and the way that leads through them. (the owner, 2026-12-25: "marking a house clicks it") So a press on a house marks
// it, also on one he could go to now, and only the second press on a marked one that is next goes in; a right click, or the button in its explanation
// while that is held, plants and pulls the flag there too, and never goes in. The flags are a way he can drive: a new one takes those that no way joins with it.

import type { MapFacts } from "../../../packages/shell/src/page.ts";
import type { MarkSays } from "../../../packages/shell/src/ui/RunMap.tsx";
import { useCourse } from "../../../packages/shell/src/ui/RunMap.tsx";

export type Way = readonly [from: string, to: string];

/** The stops one can still come to from `from` along `ways`, those of `from` among them. */
export function reach(from: readonly string[], ways: readonly Way[]): ReadonlySet<string> {
  const seen = new Set(from), todo = [...from];
  for (let id = todo.pop(); id !== undefined; id = todo.pop()) for (const [a, b] of ways) if (a === id && !seen.has(b)) { seen.add(b); todo.push(b); }
  return seen;
}
const back = (ways: readonly Way[]): readonly Way[] => ways.map(([a, b]) => [b, a] as const);
/** All that lies on some way through `id`, before it and past it. */
const joined = (id: string, ways: readonly Way[]): ReadonlySet<string> => new Set([...reach([id], ways), ...reach([id], back(ways))]);

/** Which are marked, of those he can still come to along `ways`, and what plants a flag before a house or pulls it out again. */
export function useMarks(map: MapFacts, ways: readonly Way[], can: ReadonlySet<string>): readonly [marked: readonly string[], mark: (id: string) => void] {
  const [course, toggle] = useCourse(map), marked = course.filter((id) => can.has(id));
  const mark = (id: string): void => {
    if (!course.includes(id)) { const with_ = joined(id, ways); for (const other of course) if (!with_.has(other)) toggle(other); }
    toggle(id);
  };
  return [marked, mark];
}

/** The ways a drive past every flag can take, by `from>to`, from the houses that are `next` on, and into those by `>to`: `sure` where there is no other, `may` where he still has the choice. */
export function through(marks: readonly string[], next: readonly string[], ways: readonly Way[]): ReadonlyMap<string, "sure" | "may"> {
  const out = new Map<string, "sure" | "may">();
  if (marks.length === 0) return out;
  const ahead = reach(next, ways), open = ways.filter(([a]) => ahead.has(a));
  // On the way are those that every flag is joined with, and none past the last flag.
  const before = new Set(marks.flatMap((m) => [...reach([m], back(open))])), kept = new Set([...ahead].filter((id) => before.has(id) && marks.every((m) => joined(m, open).has(id))));
  const doors = next.filter((id) => kept.has(id)), between = open.filter(([a, b]) => kept.has(a) && kept.has(b)), last = marks.filter((m) => kept.has(m) && !between.some(([a]) => a === m));
  // A way is sure when without it the last flag is not reached.
  for (const w of between) out.set(w.join(">"), last.some((m) => !reach(doors, between.filter((x) => x !== w)).has(m)) ? "sure" : "may");
  for (const d of doors) out.set(`>${d}`, doors.length === 1 ? "sure" : "may");
  return out;
}

/** What a press does next, for the words of a house. */
export const PRESS = { mark: "Press to mark it.", markNext: "Press to mark it, and once more to go in.", goes: "Marked. Press again to go in.", takes: "Marked. Press again to take the flag off." } as const;
/** The same for a right click on a house that is next, and for the button in its held explanation. */
export const FLAG: MarkSays["right"] = { mark: "Right-click to mark it.", off: "Right-click to take the flag off.", marks: "Mark it", takes: "Take the flag off" };
