// Who sleeps in which house.

import type { RunState } from "../../../packages/core/src/index.ts";
import { LAST_STOP, aheadOf, shuffled } from "../../../packages/core/src/index.ts";
import { DEVELOPERS, type Developer } from "./developers.ts";
import { nightOf } from "./night.ts";

/** The kinds of stop somebody sleeps behind: a fight, a hard one, the act's last. */
const HOUSE: ReadonlySet<string> = new Set(["fight", "hard", LAST_STOP]);

/** The houses of this act, by stop, each with the developer who fell asleep there: from the act's first step on, and the same to its end. */
export function livesHere(run: RunState): ReadonlyMap<string, Developer> {
  const map = run.map, home = new Map<string, Developer>();
  // In the last house nobody is asleep who could be given one: what stands there is Krampus.
  if (map === undefined || !map.stops.some((s) => s.kind === "fight")) return home;
  const before = nightOf(run)?.before ?? [];
  const people = shuffled(run.seed, `santa/houses/${run.act}` as never, DEVELOPERS.filter((d) => !before.includes(d.id)));
  const all = map.stops.filter((s) => HOUSE.has(s.kind)), used = new Set<string>();
  for (const stop of all) {
    // More houses than people: the same one may live in two that no road joins, so nobody is ever met twice.
    const joined = all.filter((s) => home.has(s.id) && aheadOf(map, s.id).has(stop.id)).map((s) => home.get(s.id)!.id);
    const who = people.find((d) => !used.has(d.id)) ?? people.find((d) => !joined.includes(d.id));
    if (who === undefined) continue;
    home.set(stop.id, who);
    used.add(who.id);
  }
  return home;
}

/** Who sleeps in the house at this stop, by its id; null where there is no fight. Nobody lives in two houses of one road, or is met again in a later act. */
export const livesAt = (run: RunState, stop: string): Developer | null => livesHere(run).get(stop) ?? null;
