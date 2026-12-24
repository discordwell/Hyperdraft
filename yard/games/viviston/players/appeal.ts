// The last fight against one boss, from runs that came that far: `node players/appeal.ts [--boss appeal,everythingInItsPlace] [--runs 36] [--from 1] [--taste looks|known] [--way QUICK] [--who TWO] [--seconds 900] [--times 1] [--keep decks.json] [--every 3] [--mend 8] [--say] [--rows]`.
// The road there is played by `--way` and kept in `--keep`, for it does not change with the boss; then the same state fights each boss named.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { GROUPS, KINDS } from "../content/foes.ts";
import { book, run } from "../content/index.ts";
import { comesBack } from "../rules/reckon.ts";
import type { Group, RunState } from "../rules/types.ts";
import { HABITS } from "./captain.ts";
import { type Fighter, fighter } from "./fighter.ts";
import { pilot } from "./run.ts";

const flag = (name: string, or: string): string => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? or : (process.argv[i + 1] as string); };
const bosses = flag("boss", "appeal").split(","), runs = Number(flag("runs", "36")), from = Number(flag("from", "1")), taste = flag("taste", "looks") as "looks" | "known", way = flag("way", "QUICK") as Fighter, who = flag("who", "TWO") as Fighter, until = Date.now() + 1000 * Number(flag("seconds", "900")), times = Number(flag("times", "1")), keep = flag("keep", "");
// Rules on trial, for this process alone.
const its = KINDS["appeal"]!.n as Record<string, number>; for (const name of Object.keys(its)) if (process.argv.includes(`--${name}`)) its[name] = Number(flag(name, ""));

type Kept = { readonly seed: number; readonly state: RunState };
const kept: Kept[] = keep !== "" && existsSync(keep) ? (JSON.parse(readFileSync(keep, "utf8")) as Kept[]) : [];
for (let seed = Math.max(from, ...kept.map((k) => k.seed + 1)); kept.length < runs && Date.now() < until; seed++) {
  const go = pilot({ ...HABITS, taste }, way, seed);
  let s: RunState = run.newRun({ seed, difficulty: "hard" });
  for (let i = 0; i < 6000 && s.place.at !== "end"; i++) {
    const key = go(s), boss = s.act === 3 ? s.chart.stops.find((x) => x.kind === "boss")?.id : undefined;
    if (s.place.at === "chart" && s.asks.length === 0 && boss !== undefined && key === `go:${boss}`) { kept.push({ seed, state: s }); break; }
    const r = run.step(s, key); if (!r.ok) break; s = r.state;
  }
}
if (keep !== "") writeFileSync(keep, JSON.stringify(kept));

/** `cost`: what she left there; all she had, where she was lost. */
type Row = { readonly won: boolean; readonly cost: number; readonly turns: number };
const rows = new Map<string, Row[]>(), back: number[][] = [];
for (const { seed, state } of kept.slice(0, runs)) {
  const three = comesBack(book, state, GROUPS["appeal"] as Group), said: string[] = []; back.push(three.map((x) => x.blood));
  for (const boss of bosses) for (let t = 0; t < times && Date.now() < until; t++) {
    const stop = state.chart.stops.find((x) => x.kind === "boss")!, fight = fighter(who, seed * 31 + t);
    let f: RunState = { ...state, dice: { ...state.dice, seed: state.dice.seed + t * 7919 }, chart: { stops: state.chart.stops.map((x) => (x.kind === "boss" ? { ...x, group: boss } : x)) } };
    const first = run.step(f, `go:${stop.id}`); if (!first.ok) throw new Error(first.why); f = first.state;
    const had = f.blood; let turns = 0;
    for (let i = 0; i < 3000 && f.place.at === "fight"; i++) { turns = Math.max(turns, (f.place.fight as { turn: number }).turn); const r = run.step(f, `f:${fight(f.place.fight)}`); if (!r.ok) throw new Error(r.why); f = r.state; }
    const won = f.place.at === "end" && f.place.won, cost = won ? had - f.blood : had;
    rows.set(boss, [...(rows.get(boss) ?? []), { won, cost, turns }]); said.push(`${boss} ${won ? "won" : "LOST"} ${cost} in ${turns}`); if (process.argv.includes("--rows")) console.log("ROW", taste, boss, seed, Number(won), cost, turns);
  }
  if (process.argv.includes("--say")) console.log(seed, `blood ${state.blood}/${state.bloodMax} lights ${state.lights} deck ${state.deck.length}`, three.map((x) => `${x.kind} ${x.blood}`).join(", "), "|", said.join("; "));
}
const mean = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);
for (const [boss, all] of rows) console.log(`${taste} ${boss.padEnd(22)} fights ${all.length}  blood ${mean(all.map((r) => r.cost)).toFixed(1)}  ended ${all.filter((r) => !r.won).length}  lose nothing ${all.filter((r) => r.cost <= 0).length}  turns ${mean(all.map((r) => r.turns)).toFixed(1)}`, JSON.stringify(its));
console.log("blood of the three, on average", [0, 1, 2].map((i) => mean(back.map((c) => c[i] ?? 0)).toFixed(0)).join(" "));
