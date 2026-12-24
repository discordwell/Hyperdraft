import { expect, test } from "vitest";
import { BOSS_STARTS } from "../client/boss-starts.ts";
import { GROUPS } from "../content/groups.ts";
import { run } from "../content/index.ts";

test.each(Object.keys(BOSS_STARTS))("%s is one press away, seen on the map, and the fight with it begins", (name) => {
  // One that does not go on any more: `node players/gates.ts` writes new ones.
  let s = BOSS_STARTS[name]!();
  const stop = s.chart.stops.find((x) => x.kind === "boss")!, group = GROUPS[stop.group!]!;
  expect(run.observe(s).chart.stops.find((x) => x.id === stop.id)!.foes.map((f) => f.id)).toEqual(group.foes);
  for (let i = 0, key = `go:${stop.id}`; i < 9 && s.place.at !== "fight"; i++, key = run.legal(s)[0]!.key) { const r = run.step(s, key); if (!r.ok) throw new Error(r.why); s = r.state; }
  expect(s.place.at === "fight" && [s.place.rank, s.place.group]).toEqual(["boss", stop.group]);
  // What it brings back has cost something in that made-up run (2026-12-24).
  for (const x of run.observe(BOSS_STARTS[name]!()).chart.stops.find((q) => q.id === stop.id)!.back ?? []) expect(x.blood).toBeGreaterThan(0);
});
