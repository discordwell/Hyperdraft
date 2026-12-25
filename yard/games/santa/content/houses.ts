// Who sleeps in which house.

import type { MapState, RunState } from "../../../packages/core/src/index.ts";
import { LAST_STOP, shuffled } from "../../../packages/core/src/index.ts";
import { DEVELOPERS, type Developer } from "./developers.ts";
import { LAST_ACT, nightOf } from "./night.ts";

/** The kinds of stop somebody sleeps behind: a fight, a hard one, the act's last. */
const HOUSE: ReadonlySet<string> = new Set(["fight", "hard", LAST_STOP]);

type Stop = MapState["stops"][number];

/** Who sleeps in the last house of each act, chosen as the night begins: with everybody on the way, Acts 2 and 3 had met them all by then and nobody was left for it. */
const atTheEnd = (run: RunState): readonly Developer[] => shuffled(run.seed, "santa/last" as never, DEVELOPERS).slice(0, LAST_ACT - 1);

/**
 * The houses in at most `n` groups, no two of a group on one road: more houses than people, and the same one may live in all of a group and is
 * still met once. A road has eight houses at the most and a night three acts, so 24 people are enough for every house there is.
 */
function apart(map: MapState, houses: readonly Stop[], n: number): readonly (readonly Stop[])[] {
  // Which house of the longest road to it each one is: two that are the same are on no road together.
  const nth = new Map<string, number>(), groups: Stop[][] = [];
  for (const s of [...map.stops].sort((a, b) => a.row - b.row)) {
    const here = (nth.get(s.id) ?? 0) + (houses.includes(s) ? 1 : 0);
    nth.set(s.id, here);
    for (const t of s.to) nth.set(t, Math.max(nth.get(t) ?? 0, here));
  }
  for (const h of houses) (groups[nth.get(h.id)! - 1] ??= []).push(h);
  // Whoever is left over takes a house out of the largest group.
  while (groups.length < n) {
    const large = groups.reduce((a, b) => (b.length > a.length ? b : a), []);
    if (large.length < 2) break;
    groups.push([large.pop()!]);
  }
  return groups.sort((a, b) => houses.indexOf(a[0]!) - houses.indexOf(b[0]!));
}

/** The houses of this act, by stop, each with the developer who fell asleep there: from the act's first step on, and the same to its end. */
export function livesHere(run: RunState): ReadonlyMap<string, Developer> {
  const map = run.map, home = new Map<string, Developer>();
  // In the last house nobody is asleep who could be given one: what stands there is Krampus.
  if (map === undefined || !map.stops.some((s) => s.kind === "fight")) return home;
  const before = nightOf(run)?.before ?? [], held = atTheEnd(run), last = map.stops.find((s) => s.kind === LAST_STOP), waits = held[run.act - 1];
  const people = shuffled(run.seed, `santa/houses/${run.act}` as never, DEVELOPERS.filter((d) => !before.includes(d.id))).filter((d) => !held.includes(d));
  if (last !== undefined && waits !== undefined) home.set(last.id, waits);
  const groups = apart(map, map.stops.filter((s) => HOUSE.has(s.kind) && !home.has(s.id)), people.length);
  for (const [i, who] of people.entries()) for (const house of groups[i] ?? []) home.set(house.id, who);
  return home;
}

/** Who sleeps in the house at this stop, by its id; null where there is no fight. Nobody lives in two houses of one road, or is met again in a later act. */
export const livesAt = (run: RunState, stop: string): Developer | null => livesHere(run).get(stop) ?? null;
