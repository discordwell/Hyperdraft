// Three runs as they stand before the last stop of an act, for opening any boss directly (client/boss-starts.ts): the ordinary
// player goes there on Hard, taking parts by their looks.
//
//   node players/gates.ts [--seed 1]      writes client/boss-runs.json

import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { run } from "../content/index.ts";
import type { RunState } from "../rules/types.ts";
import { HABITS } from "./captain.ts";
import { pilot } from "./run.ts";

const at = process.argv.indexOf("--seed"), first = at < 0 ? 1 : Number(process.argv[at + 1]);
/** She is there as she sets out for the boss, with some blood and light left. */
const there = (s: RunState, key: string): boolean => s.place.at === "chart" && s.asks.length === 0 && s.blood >= 50 && s.lights >= 12 && key === `go:${s.chart.stops.find((x) => x.kind === "boss")?.id}`;
const found: Record<number, RunState> = {};
for (let seed = first; Object.keys(found).length < 3 && seed < first + 60; seed++) {
  const go = pilot({ ...HABITS, taste: "looks" }, "QUICK", seed);
  let s = run.newRun({ seed, difficulty: "hard" });
  for (let i = 0; i < 6000 && s.place.at !== "end"; i++) {
    const key = go(s);
    if (found[s.act] === undefined && there(s, key)) found[s.act] = s;
    const r = run.step(s, key);
    if (!r.ok) break;
    s = r.state;
  }
}
const acts = Object.keys(found).map(Number);
if (acts.length < 3) throw new Error(`only acts ${acts.join()} were reached`);
writeFileSync(fileURLToPath(new URL("../client/boss-runs.json", import.meta.url)), `${JSON.stringify(found)}\n`);
for (const a of acts) { const s = found[a] as RunState; console.log(a, `blood ${s.blood}/${s.bloodMax}`, `deck ${s.deck.length}`, `people ${s.people.length}`, `containers ${s.containers}`, `lights ${s.lights}`, `day ${s.day}`); }
