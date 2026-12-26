// What every fight of the road takes from the same decks: runs are kept before a fight of each act, and each of them then fights every group of that act.
//
//   node players/each.ts --gather starts.json [--runs 60] [--seed 1] [--difficulty hard] [--taste known|looks] [--only melk|bitaxi|court]
//   node players/each.ts --with starts.json [--acts 1,2,3] [--rank fight,hard,boss] [--only group,group] [--who TWO] [--most 40] [--keep rows.jsonl] [--try '{"KINDS.grinder.n.hit":6}'] [--set '{"grinder.hull":30,"grinder.n.hit":9}']
//
// `--with` also takes what players/last.ts has gathered, and `--lights 12` lets as many be lit in every one of them: who came early and who came late to the same ship, at their own lights or at the same.
// Both take [--workers 3] [--seconds 900]. The starts of one build are good for the next, so what a fight took before a change and takes after it is asked of the same decks.
// A row says for a group: won, turns, blood lost on average and in the tenth, the middle and the ninetieth of a hundred (a lost fight counts all she had), containers and lights lost, wrecks held at the end.

import { appendFileSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import { book, run } from "../content/index.ts";
import type { Maker } from "../content/parts/peoples.ts";
import type { Door } from "../fight/door.ts";
import { broughtUp } from "../rules/older.ts";
import type { Difficulty, RunState } from "../rules/types.ts";
import { HABITS } from "./captain.ts";
import { type Fighter, fighter } from "./fighter.ts";
import { pilot } from "./run.ts";
import { columns } from "./table.ts";
import { tryOut } from "./try.ts";

const flag = (name: string, or: string): string => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? or : (process.argv[i + 1] ?? or); };
type Kept = { readonly act: number; readonly seed: number; readonly state: RunState };
export type Row = { readonly group: string; readonly act: number; readonly rank: string; readonly seed: number; readonly from: number; readonly won: boolean; readonly turns: number; readonly cost: number; readonly crates: number; readonly lights: number; readonly wrecks: number };
const TURNS = 50;

const read = (file: string, lights: string): Kept[] => (JSON.parse(readFileSync(file, "utf8")) as (Omit<Kept, "act"> & { readonly act?: number })[]).map((k) => ({ ...k, act: k.act ?? k.state.act, state: lights === "" ? k.state : { ...k.state, lights: Number(lights) } }));

/** One state for each act of a run: on the chart, before one of its first three fights there. */
function gather(seed: number, difficulty: Difficulty, taste: "looks" | "known", only: string): Kept[] {
  const go = pilot({ ...HABITS, taste, ...(only === "" ? {} : { only: only as Maker }) }, "QUICK", seed), out: Kept[] = [];
  let s = run.newRun({ seed, difficulty }), act = 1, fights = 0;
  for (let i = 0; i < 9000 && s.place.at !== "end"; i++) {
    if (s.act !== act) { act = s.act; fights = 0; }
    const key = go(s), stop = s.chart.stops.find((x) => key === `go:${x.id}`);
    if ((stop?.kind === "fight" || stop?.kind === "hard") && fights++ === seed % 3) out.push({ act, seed, state: s });
    const r = run.step(s, key);
    if (!r.ok) break;
    s = r.state;
  }
  return out;
}
/** The next stop she can reach becomes that fight, and beside those she has made there is no other on the chart: a great ship in the middle of it would shut off what lies behind. */
function fights({ act, seed, state }: Kept, group: string, who: Fighter): Row {
  const { rank } = book.groups[group]!, s0 = broughtUp(book, state), strikes = fighter(who, seed), ways = run.legal(s0).filter((l) => l.key.startsWith("go:")), key0 = (ways.find((l) => s0.chart.stops.some((x) => l.key === `go:${x.id}` && x.kind !== "boss" && !s0.been.includes(x.id))) ?? ways.find((l) => s0.chart.stops.some((x) => l.key === `go:${x.id}` && x.kind === "boss")))!.key;
  const press = (s: RunState, key: string): RunState => { const r = run.step(s, key); if (!r.ok) throw new Error(`${group} ${key}: ${r.why}`); return r.state; };
  let s = press({ ...s0, chart: { ...s0.chart, stops: s0.chart.stops.filter((x) => s0.been.includes(x.id) || `go:${x.id}` === key0).map((x, _i, two) => ({ ...x, lanes: x.lanes.filter((l) => two.some((y) => y.id === l.to)), ...(`go:${x.id}` === key0 ? { kind: rank, group } : {}) })) } }, key0), turns = 0;
  const { blood: from, containers: had, lights: lit } = s;
  while (s.place.at === "fight" && s.asks.length === 0 && turns < TURNS) { const key = strikes(s.place.fight); if (key === "end") turns++; s = press(s, `f:${key}`); }
  const won = run.ended(s) !== "lost" && turns < TURNS, ask = s.asks[0];
  return { group, act, rank, seed, from, won, turns, cost: won ? from - s.blood : from, crates: won ? had - s.containers : had, lights: lit - s.lights, wrecks: ask?.ask === "wrecks" ? ask.wrecks.length : 0 };
}

type Job = { readonly t: "gather"; readonly seed: number } | { readonly t: "fight"; readonly kept: number; readonly group: string };
if (!isMainThread) {
  const { trial, sets, difficulty, taste, only, who, file, lights } = workerData as { lights: string; only: string; trial: string; sets: string; difficulty: Difficulty; taste: "looks" | "known"; who: Fighter; file: string };
  tryOut(trial);
  // What `--try` cannot reach, for the engine reads it once.
  // As the ships are on the difficulty that is counted: some have a hull and numbers of their own on Hard, which --try does not reach.
  for (const [path, n] of Object.entries(JSON.parse(sets) as Record<string, number>)) {
    const [id = "", ...way] = path.split("."), { known } = book.door as unknown as Door, kinds = difficulty === "hard" ? known.hard : known.foes, last = way.pop() ?? "";
    const it = way.reduce<unknown>((x, k) => (x as Record<string, unknown> | undefined)?.[k], kinds.get(id)) as Record<string, number> | undefined;
    if (it?.[last] === undefined) throw new Error(`--set: there is no ${path}`);
    console.error(`${path} ${it[last]} -> ${n}`);
    it[last] = n;
  }
  const kept = file === "" ? [] : read(file, lights);
  parentPort!.on("message", (job: Job | null) => { if (job === null) process.exit(0); parentPort!.postMessage(job.t === "gather" ? gather(job.seed, difficulty, taste, only) : fights(kept[job.kept]!, job.group, who)); });
} else if (import.meta.main) {
  const into = flag("gather", ""), file = flag("with", ""), until = Date.now() + 1000 * Number(flag("seconds", "900")), jobs: Job[] = [], out: unknown[] = [];
  if (into !== "") for (let i = 0; i < Number(flag("runs", "60")); i++) jobs.push({ t: "gather", seed: Number(flag("seed", "1")) + i });
  else {
    const kept = read(file, ""), acts = flag("acts", "1,2,3").split(",").map(Number), ranks = flag("rank", "fight,hard").split(","), only = flag("only", "").split(",").filter((x) => x !== "");
    for (const act of acts) for (const k of kept.flatMap((x, i) => (x.act === act ? [i] : [])).slice(0, Number(flag("most", "40")))) for (const [id, g] of Object.entries(book.groups)) if (g.act === act && ranks.includes(g.rank) && (only.length === 0 || only.includes(id))) jobs.push({ t: "fight", kept: k, group: id });
  }
  await Promise.all(Array.from({ length: Number(flag("workers", "3")) }, () => new Promise<void>((done, fail) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { trial: flag("try", ""), sets: flag("set", "{}"), lights: flag("lights", ""), difficulty: flag("difficulty", "hard"), taste: flag("taste", "known"), only: flag("gather", "") === "" ? "" : flag("only", ""), who: flag("who", "TWO"), file } });
    const next = (): void => w.postMessage(Date.now() < until ? (jobs.shift() ?? null) : null);
    w.on("message", (x) => { if (Array.isArray(x)) out.push(...x); else { out.push(x); if (flag("keep", "") !== "") appendFileSync(flag("keep", ""), `${JSON.stringify(x)}\n`); } next(); });
    w.on("error", fail); w.on("exit", () => done()); next();
  })));
  if (into !== "") { const all = (out as Kept[]).sort((a, b) => a.act - b.act || a.seed - b.seed); writeFileSync(into, JSON.stringify(all)); console.log([1, 2, 3].map((act) => `act ${act}: ${all.filter((x) => x.act === act).length}`).join(", ")); }
  else {
    const rows = out as Row[], mean = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length), f = (xs: readonly number[]): string => mean(xs).toFixed(1), at = (xs: readonly number[], q: number): string => String([...xs].sort((a, b) => a - b)[Math.min(xs.length - 1, Math.floor(q * xs.length))]);
    const by = [...new Set(rows.map((r) => r.group))].map((id) => { const of = rows.filter((r) => r.group === id); return { id, of, cost: of.map((r) => r.cost), first: of[0]! }; }).sort((a, b) => a.first.act - b.first.act || a.first.rank.localeCompare(b.first.rank) || mean(a.cost) - mean(b.cost));
    console.log(columns([["group", "act", "fights", "won %", "turns", "blood", "10%", "50%", "90%", "crates", "lights", "wrecks"], ...by.map(({ id, of, cost, first }) => [`${first.rank === "fight" ? "" : `${first.rank} `}${id}`, String(first.act), String(of.length), String(Math.round((100 * of.filter((r) => r.won).length) / of.length)), f(of.map((r) => r.turns)), f(cost), at(cost, 0.1), at(cost, 0.5), at(cost, 0.9), f(of.map((r) => r.crates)), f(of.map((r) => r.lights)), f(of.map((r) => r.wrecks))])]));
  }
}
