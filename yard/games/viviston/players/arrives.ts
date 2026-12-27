// How many reach the city, and what each act of the road takes from those who set out: the runs end where the last battle would begin.
//
//   node players/arrives.ts [--runs 90] [--seed 1] [--difficulty hard] [--taste known|looks|genre] [--who TWO] [--day 14] [--only melk|bitaxi|court] [--workers 3] [--seconds 300]
//                        [--set '{"ram.hull":110,"ram.n.hit":30}'] [--try '{"NUMBERS.strikes":[1,1.8,2]}'] [--keep arrived.json] [--rows rows.jsonl]
//
// `--keep` writes those that arrived as players/last.ts takes them, `--rows` each fight on a line of its own.

import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import { book, run } from "../content/index.ts";
import type { Maker } from "../content/parts/peoples.ts";
import type { State } from "../fight/types.ts";
import type { Difficulty, RunState } from "../rules/types.ts";
import { HABITS } from "./captain.ts";
import type { Fighter } from "./fighter.ts";
import { forget, newcomer, novice } from "./genre.ts";
import { pilot } from "./run.ts";
import { setShips, tryOut } from "./try.ts";

type Way = { readonly runs: number; readonly seed: number; readonly difficulty: Difficulty; readonly taste: "known" | "looks" | "genre"; readonly who: Fighter; readonly day: number; readonly only: string; readonly seconds: number; readonly sets: string; readonly tried: string };
type Fought = { readonly seed: number; readonly act: number; readonly rank: string; readonly group: string; readonly had: number; readonly cost: number; readonly turns: number; readonly lost: boolean };
type Went = { readonly seed: number; readonly arrived: RunState | null; readonly act: number; readonly lostTo: string | null; readonly fights: readonly Fought[] };
/** So many turns, and nobody comes out of it any more. */
const LONG = 60;

function goes(way: Way, seed: number): Went {
  const head = way.taste === "genre" ? newcomer() : null, habits = head !== null ? { ...head.habits, day: way.day } : { ...HABITS, day: way.day, taste: way.taste as "known" | "looks", ...(way.only === "" ? {} : { only: way.only as Maker }) };
  const go = head !== null ? pilot(habits, way.who, seed, novice(seed)) : pilot(habits, way.who, seed), fights: Fought[] = [];
  let s = run.newRun({ seed, difficulty: way.difficulty }), turns = 0;
  for (let i = 0; i < 9000 && s.place.at !== "end"; i++) {
    head?.see(s);
    const key = go(s), last = s.act === book.numbers.acts ? s.chart.stops.find((x) => x.kind === "boss")?.id : undefined;
    if (s.asks.length === 0 && last !== undefined && key === `go:${last}`) return { seed, arrived: s, act: s.act, lostTo: null, fights };
    const r = run.step(s, key);
    if (!r.ok) throw new Error(`seed ${seed}, ${key}: ${r.why}`);
    // Something can be asked on the way in, before the fight has begun.
    if (s.place.at === "fight" && s.place.fight !== null) {
      if (key === "f:end") turns++;
      const { group } = s.place, { began } = s.place.fight as State, over = r.state.place.at !== "fight" || r.state.asks.length > 0;
      if (over || turns > LONG) { const lost = turns > LONG || r.state.place.at === "end"; fights.push({ seed, act: s.act, rank: book.groups[group]?.rank ?? "", group, had: began, cost: lost ? began : began - r.state.blood, turns, lost }); if (turns > LONG) return { seed, arrived: null, act: s.act, lostTo: group, fights }; turns = 0; }
    }
    s = r.state;
  }
  return { seed, arrived: null, act: s.act, lostTo: s.tally.lostTo, fights };
}

const flag = (name: string, or: string): string => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? or : (process.argv[i + 1] ?? or); };
if (!isMainThread) {
  const { way, step, of } = workerData as { way: Way; step: number; of: number }, until = Date.now() + 1000 * way.seconds;
  tryOut(way.tried); setShips(way.sets, way.difficulty);
  if (way.taste === "genre") forget(run.newRun({ seed: 1, difficulty: way.difficulty }).bloodMax);
  for (let i = step; i < way.runs && Date.now() < until; i += of) parentPort?.postMessage(goes(way, way.seed + i));
  parentPort?.close();
} else if (import.meta.main) {
  const way: Way = { runs: Number(flag("runs", "90")), seed: Number(flag("seed", "1")), difficulty: flag("difficulty", "hard") as Difficulty, taste: flag("taste", "known") as Way["taste"], who: flag("who", "TWO") as Fighter, day: Number(flag("day", String(HABITS.day))), only: flag("only", ""), seconds: Number(flag("seconds", "300")), sets: flag("set", "{}"), tried: flag("try", "") };
  const of = Number(flag("workers", "3")), all: Went[] = [], began = Date.now();
  await Promise.all(Array.from({ length: of }, (_, step) => new Promise<void>((good, bad) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: { way, step, of } }); w.on("message", (x: Went) => all.push(x)); w.once("error", bad); w.once("exit", () => good()); })));
  all.sort((a, b) => a.seed - b.seed);
  const there = all.flatMap((w) => (w.arrived === null ? [] : [w.arrived])), rows = all.flatMap((w) => w.fights), mean = (xs: readonly number[]): string => (xs.length === 0 ? "-" : (xs.reduce((a, b) => a + b, 0) / xs.length).toFixed(1));
  const at = (xs: readonly number[], q: number): number => [...xs].sort((a, b) => a - b)[Math.min(xs.length - 1, Math.floor(q * xs.length))] ?? 0;
  console.log(`${way.difficulty}, ${way.taste}: ${there.length} of ${all.length} reach the city, ${Math.round((100 * there.length) / all.length)} % (${Math.round((Date.now() - began) / 1000)} s); lost in act ${[1, 2, 3].map((a) => `${a}: ${all.filter((w) => w.arrived === null && w.act === a).length}`).join(", ")}`);
  console.log(`they arrive on day ${mean(there.map((s) => s.day))} with ${mean(there.map((s) => s.blood))} blood, ${mean(there.map((s) => s.containers))} containers, ${mean(there.map((s) => s.lights))} lights`);
  for (const act of [1, 2, 3]) for (const rank of ["fight", "hard", "boss"]) { const of = rows.filter((r) => r.act === act && r.rank === rank), cost = of.map((r) => r.cost); if (of.length > 0) console.log(`  act ${act} ${rank.padEnd(5)} ${(of.length / all.length).toFixed(1)} a run, blood ${mean(cost).padStart(5)}, the middle ${String(at(cost, 0.5)).padStart(2)}, the high tenth ${String(at(cost, 0.9)).padStart(2)}, lost ${of.filter((r) => r.lost).length}, turns ${mean(of.map((r) => r.turns))}`); }
  const lost = new Map<string, number>(); for (const w of all) if (w.lostTo !== null) lost.set(w.lostTo, (lost.get(w.lostTo) ?? 0) + 1);
  console.log(`lost to ${[...lost].sort((a, b) => b[1] - a[1]).map(([g, n]) => `${g} ${n}`).join(", ") || "nobody"}`);
  if (flag("rows", "") !== "") writeFileSync(flag("rows", ""), rows.map((r) => `${JSON.stringify(r)}\n`).join(""));
  if (flag("keep", "") !== "") writeFileSync(flag("keep", ""), JSON.stringify(all.flatMap((w) => (w.arrived === null ? [] : [{ seed: w.seed, state: w.arrived }]))));
}
