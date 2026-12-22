// What a run says, line by line, with the test player at the wheel: node players/voices.ts [--seed 1] [--runs 1] [--count]
// `--count`: only how often each moment was spoken of, and how many voices a fight had.

import { parseArgs } from "node:util";
import { run } from "../content/index.ts";
import { LINES } from "../content/voices.ts";
import { choose, play } from "./run.ts";

const { values } = parseArgs({ options: { seed: { type: "string", default: "1" }, runs: { type: "string", default: "1" }, count: { type: "boolean", default: false } } });
const count: Record<string, number> = {};
const perFight: Record<number, number> = {};
for (let seed = Number(values.seed); seed < Number(values.seed) + Number(values.runs); seed++) {
  const { keys } = play(seed, "regular", (s) => choose(s, "some"));
  let s = run.newRun({ seed, difficulty: "regular" });
  const out = [`${s.story?.now.lines.map((l) => `${l.who}: ${l.says}`)}`];
  let voices = 0;
  for (const key of keys) {
    const r = run.step(s, key);
    if (!r.ok) throw new Error(r.why);
    for (const e of r.events) {
      if (e.e === "fightBegun") out.push(`-- road ${r.state.act}, stop ${r.state.path.length}: ${e.group}`);
      if (e.e === "voice") { out.push(`   [${key}] ${e.who}: ${e.says}`); if (s.place.at === "fight") voices++; }
      if (e.e === "fightWon") { perFight[voices] = (perFight[voices] ?? 0) + 1; voices = 0; }
      if (e.e === "end") out.push(`== ${e.won ? "won" : "lost"} on road ${r.state.act}`);
    }
    s = r.state;
  }
  for (const id of s.story?.said ?? []) { const l = LINES[Number(id)]; if (l) count[`${l.who} ${l.when}`] = (count[`${l.who} ${l.when}`] ?? 0) + 1; }
  if (!values.count) console.log(out.join("\n"), "\n", JSON.stringify(s.story?.deeds), JSON.stringify(s.story?.worst)?.slice(0, 300));
}
if (values.count) console.log(JSON.stringify({ perFight, count }));
