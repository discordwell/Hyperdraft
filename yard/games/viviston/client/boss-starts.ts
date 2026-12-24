// Every boss, opened directly: `?trial&start=<its id>` (asked for so, 2026-12-23). One of three made-up runs, one for each act
// (`node players/gates.ts` writes them), stands one press before the last stop of its act, and this ship lies there.

import { GROUPS } from "../content/groups.ts";
import type { RunState } from "../rules/types.ts";
import runs from "./boss-runs.json" with { type: "json" };

const BEFORE = runs as unknown as Readonly<Record<string, RunState>>;
/** The three that were there first are asked for by the names people know. */
const KNOWN: Readonly<Record<string, string>> = { harrow: "usualChannels", winterGarden: "properDistance", absolute: "everythingInItsPlace" };
/** What the ships of those runs took, for they were written before a run remembered it. */
const COST = { picket: 12, cutter: 21, seenAndNotHeard: 34 };
const bosses = Object.entries(GROUPS).filter(([, g]) => g.rank === "boss").map(([id]) => id);

const before = (group: string) => (): RunState => {
  const s = structuredClone(BEFORE[String(GROUPS[group]?.act)]) as RunState;
  return { ...s, cost: s.cost ?? COST, chart: { ...s.chart, stops: s.chart.stops.map((x) => (x.kind === "boss" ? { ...x, group } : x)) } };
};
export const BOSS_STARTS: Readonly<Record<string, () => RunState>> = Object.fromEntries([...bosses.map((id) => [id, id] as const), ...Object.entries(KNOWN)].map(([name, id]) => [name, before(id)]));
