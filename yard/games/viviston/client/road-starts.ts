// Every fight before the last stop of an act, opened directly, for whoever changes or paints one: `?trial&start=road-<group>` stands one press before it,
// as every boss does (boss-starts.ts), and `?trial&start=road-<signal>` before that signal, all others having been met. The made-up run of its act is that of client/boss-runs.json.

import { book } from "../content/game.ts";
import { GROUPS } from "../content/groups.ts";
import { SIGNALS } from "../content/signals.ts";
import { broughtUp } from "../rules/older.ts";
import type { RunState, Stop } from "../rules/types.ts";
import runs from "./boss-runs.json" with { type: "json" };

const BEFORE = runs as unknown as Readonly<Record<string, RunState>>;
const at = (act: number, as: (stop: Stop) => Stop): RunState => {
  const s = broughtUp(book, structuredClone(BEFORE[String(act)]) as RunState);
  return { ...s, blood: s.bloodMax, chart: { ...s.chart, stops: s.chart.stops.map((x) => (x.kind === "boss" ? as(x) : x)) } };
};
export const ROAD_STARTS: Readonly<Record<string, () => RunState>> = {
  ...Object.fromEntries(Object.entries(GROUPS).filter(([, g]) => g.rank !== "boss" && g.act > 0).map(([id, g]) => [`road-${id}`, () => at(g.act, (x) => ({ ...x, kind: g.rank, group: id }))])),
  ...Object.fromEntries(Object.entries(SIGNALS).filter(([, s]) => s.inside === undefined).map(([id, s]) => [`road-${id}`, (): RunState => { const run = at(s.acts?.[0] ?? 2, (x) => ({ ...x, kind: "signal", group: null })); return { ...run, shown: { ...run.shown, signals: Object.keys(SIGNALS).filter((x) => x !== id) } }; }])),
};
