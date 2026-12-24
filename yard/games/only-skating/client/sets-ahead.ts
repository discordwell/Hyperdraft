// The places the map offers a road to, fetched while she looks at it: each open stop's fight has its spot's set here by
// the time she stands in it (skin/site.tsx `fetchSets`). A stop whose fight is dealt as she enters it fetches what it
// may deal. Behind them come the bodies their foes stand in (bodies.ts), then those of the rest of the act and of the next.

import { useEffect } from "react";
import { LAST_STOP } from "../../../packages/core/src/index.ts";
import type { MapFacts } from "../../../packages/shell/src/page.ts";
import { game } from "../content/index.ts";
import type { BodyId } from "./bodies.ts";
import { COMES_IN, bodiesIn, bodiesInAct, bodiesOf } from "./bodies.ts";
import { fetchBodies, fetchSets } from "./skin/site.tsx";
import type { SpotId } from "./spots.ts";
import { spotOfFight } from "./spots.ts";

type Stop = MapFacts["stops"][number];

const CASES = game.content.cases as Readonly<Record<string, { readonly act: number; readonly tier: string; readonly name: string }>>;

/** The fights a stop may hold: the one it is named by, or where the map does not say yet, each its kind may deal in this act. */
function fightsAt(stop: Stop, act: number): readonly string[] {
  if (stop.case !== undefined) return [stop.case];
  const named = Object.keys(CASES).filter((c) => CASES[c]!.act === act && CASES[c]!.name === stop.name);
  if (named.length > 0) return named;
  if (stop.kind === LAST_STOP) return Object.keys(CASES).filter((c) => CASES[c]!.act === act && CASES[c]!.tier === "boss");
  const does = game.content.map?.kinds[stop.kind]?.does;
  return does?.does === "fight" ? (does.cases ?? []).filter((c) => CASES[c]?.act === act) : [];
}

type Open = Readonly<Record<string, unknown>>;
/** The fights of the stops she may go to now, nearest first as the map holds them. */
const fightsAhead = (stops: readonly Stop[], open: Open, act: number): readonly string[] => stops.filter((s) => s.id in open).flatMap((s) => fightsAt(s, act));

/** Their spots, each once. */
export function spotsAhead(stops: readonly Stop[], open: Open, act: number): readonly SpotId[] {
  const ids = fightsAhead(stops, open, act).map((c) => spotOfFight(c.replace(/_/g, "-")));
  return [...new Set(ids.filter((id) => id !== null))];
}

/** Her body and those their foes stand in, and then those of whoever comes after, each once. */
export const bodiesAhead = (stops: readonly Stop[], open: Open, act: number): readonly BodyId[] => [...new Set([...bodiesOf(["player"]), ...fightsAhead(stops, open, act).flatMap(bodiesIn), ...COMES_IN, ...bodiesInAct(act), ...bodiesInAct(act + 1)])];

/** Fetches them, behind whatever the page still waits for. */
export function useSetsAhead(stops: readonly Stop[], open: Open, act: number): void {
  const ids = spotsAhead(stops, open, act).join(","), bodies = bodiesAhead(stops, open, act).join(",");
  useEffect(() => fetchSets(ids === "" ? [] : (ids.split(",") as SpotId[])), [ids]);
  useEffect(() => fetchBodies(bodies === "" ? [] : (bodies.split(",") as BodyId[])), [bodies]);
}
