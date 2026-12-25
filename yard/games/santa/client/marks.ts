// The houses he marks on the map. (the owner, 2026-12-25: "marking a house clicks it") So a press on a house marks it, also on one he could go to
// now, and only the second press on a marked one that is next goes in. Of the houses of one step of the way one is marked: another takes its flag.

import type { MapFacts } from "../../../packages/shell/src/page.ts";
import { useCourse } from "../../../packages/shell/src/ui/RunMap.tsx";

/** Which are marked, and what a press on one that does not go in does: it plants the flag there, or pulls it out again. */
export function useMarks(map: MapFacts): readonly [marked: readonly string[], press: (id: string) => void] {
  const [course, toggle] = useCourse(map), row = (id: string): number | undefined => map.stops.find((s) => s.id === id)?.row;
  const press = (id: string): void => {
    if (!course.includes(id)) for (const other of course) if (row(other) === row(id)) toggle(other);
    toggle(id);
  };
  return [course, press];
}

/** What a press does next, for the words of a house. */
export const PRESS = { mark: "Press to mark it.", markNext: "Press to mark it, and once more to go in.", goes: "Marked. Press again to go in.", takes: "Marked. Press again to take the flag off." } as const;
