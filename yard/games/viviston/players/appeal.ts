// The last fight against one boss, from runs that came that far: `node players/appeal.ts [--boss appeal] [--runs 30] [--from 1] [--taste looks|known] [--way QUICK] [--who TWO] [--seconds 300]`.
// The road there is played by `--way`; then the same state fights each boss named (`--boss appeal,everythingInItsPlace`), several times over.

import { GROUPS } from "../content/foes.ts";
import { run } from "../content/index.ts";
import { comesBack } from "../rules/reckon.ts";
import { book } from "../content/index.ts";
import type { Group, RunState } from "../rules/types.ts";
import { HABITS } from "./captain.ts";
import { type Fighter, fighter } from "./fighter.ts";
import { pilot } from "./run.ts";

const flag = (name: string, or: string): string => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? or : (process.argv[i + 1] as string); };
const bosses = flag("boss", "appeal").split(","), runs = Number(flag("runs", "30")), from = Number(flag("from", "1")), taste = flag("taste", "looks") as "looks" | "known", way = flag("way", "QUICK") as Fighter, who = flag("who", "TWO") as Fighter, until = Date.now() + 1000 * Number(flag("seconds", "300")), times = Number(flag("times", "2"));
type Row = { won: boolean; blood: number; turns: number };
const rows = new Map<string, Row[]>(), costs: number[][] = [], kinds = new Map<string, number>();
let there = 0;
for (let seed = from; there < runs && Date.now() < until; seed++) {
  const go = pilot({ ...HABITS, taste }, way, seed);
  let s: RunState = run.newRun({ seed, difficulty: "hard" }), before: RunState | null = null;
  for (let i = 0; i < 6000 && s.place.at !== "end"; i++) {
    const key = go(s), boss = s.act === 3 ? s.chart.stops.find((x) => x.kind === "boss")?.id : undefined;
    if (s.place.at === "chart" && s.asks.length === 0 && boss !== undefined && key === `go:${boss}`) { before = s; break; }
    const r = run.step(s, key); if (!r.ok) break; s = r.state;
  }
  if (before === null) continue;
  there++;
  const back = comesBack(book, before, GROUPS["appeal"] as Group);
  costs.push(back.map((x) => x.blood)); for (const x of back) kinds.set(x.kind, (kinds.get(x.kind) ?? 0) + 1);
  const said: string[] = [];
  for (const boss of bosses) for (let t = 0; t < times; t++) {
    const stop = before.chart.stops.find((x) => x.kind === "boss")!, fight = fighter(who, seed * 31 + t);
    let f: RunState = { ...before, dice: { ...before.dice, seed: before.dice.seed + t * 7919 }, chart: { stops: before.chart.stops.map((x) => (x.kind === "boss" ? { ...x, group: boss } : x)) } };
    const first = run.step(f, `go:${stop.id}`); if (!first.ok) throw new Error(first.why); f = first.state;
    let turns = 0;
    for (let i = 0; i < 3000 && f.place.at === "fight"; i++) { const key = fight(f.place.fight); const r = run.step(f, `f:${key}`); if (!r.ok) throw new Error(r.why); turns = Math.max(turns, (f.place.fight as { turn: number }).turn); f = r.state; }
    const won = f.place.at === "end" && f.place.won;
    rows.set(boss, [...(rows.get(boss) ?? []), { won, blood: f.blood, turns }]); said.push(`${boss} ${won ? "won" : "LOST"} ${f.blood} in ${turns}`);
  }
  if (process.argv.includes("--say")) console.log(seed, `blood ${before.blood}/${before.bloodMax} lights ${before.lights} deck ${before.deck.length}`, back.map((x) => `${x.kind} ${x.blood}`).join(", "), "|", said.join("; "));
}
const mean = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
for (const [boss, all] of rows) console.log(boss, `n ${all.length}  lost ${Math.round(100 * mean(all.map((r) => (r.won ? 0 : 1))))} %  turns ${mean(all.map((r) => r.turns)).toFixed(1)}  blood left ${mean(all.filter((r) => r.won).map((r) => r.blood)).toFixed(0)}`);
console.log("blood of the three, on average", [0, 1, 2].map((i) => mean(costs.map((c) => c[i] ?? 0)).toFixed(0)).join(" "), "most", Math.max(...costs.flat()));
console.log([...kinds].sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(", "));
