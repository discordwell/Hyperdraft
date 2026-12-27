// Every boss, opened directly: `?trial&start=<its id>` (asked for so, 2026-12-23). One of three made-up runs, one for each act
// (`node players/gates.ts` writes them), stands one press before the last stop of its act, and this ship lies there.

import { book, run } from "../content/game.ts";
import { GROUPS } from "../content/groups.ts";
import { broughtUp } from "../rules/older.ts";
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
  return broughtUp(book, { ...s, cost: s.cost ?? COST, chart: { ...s.chart, stops: s.chart.stops.map((x) => (x.kind === "boss" ? { ...x, group } : x)) } });
};
/** The battle over the city itself, with so many lights lit, or black: `?start=lit25`, `?start=black10-appeal` (asked for so, 2026-12-26). */
const battle = (group: string, lights: number) => (): RunState => {
  const press = (s: RunState, key: string): RunState => { const r = run.step(s, key); if (!r.ok) throw new Error(r.why); return r.state; }, s = before(group)(), stop = s.chart.stops.find((x) => x.kind === "boss")!.id;
  return press({ ...press(s, `go:${stop}`), lights }, "on");
};
/* the last two are one turn before the end: every light lit, or every one black */
const LIGHTS = { lit25: 25, /* the city strikes as one ship more is caught */ lit29: 29, lit8: 8, black10: -10, lit39: 39, black39: -39 } as const, LAST = bosses.filter((id) => GROUPS[id]?.act === book.numbers.acts);
export const BOSS_STARTS: Readonly<Record<string, () => RunState>> = {
  ...Object.fromEntries([...bosses.map((id) => [id, id] as const), ...Object.entries(KNOWN)].map(([name, id]) => [name, before(id)])),
  ...Object.fromEntries(Object.entries(LIGHTS).flatMap(([name, n]) => [[name, battle(KNOWN["absolute"] as string, n)] as const, ...LAST.map((id) => [`${name}-${id}`, battle(id, n)] as const)])),
};
