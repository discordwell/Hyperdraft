// How much of a run its player has seen before: ten runs in a row of one profile, each with the events that its signals showed and the people who asked to come aboard, and how many of them no run before it had.
//
//   node players/variety.ts [--profiles 6] [--runs 10] [--difficulty hard] [--who QUICK] [--seed 1]
//
// Each table is made twice: with a profile that remembers (rules/fresh.ts), and with one that does not, as it was until 2026-12-27.

import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import { fileURLToPath } from "node:url";
import { type Profile, profiles } from "../client/streak.ts";
import { book, run } from "../content/index.ts";
import { NOTHING } from "../rules/fresh.ts";
import type { Difficulty, RunState } from "../rules/types.ts";
import type { Fighter } from "./fighter.ts";
import { pilot } from "./run.ts";

const LONGEST = 60;
/** One run to its end, or to a fight that does not end. */
function played(from: RunState, who: Fighter, seed: number): RunState {
  const next = pilot(undefined, who, seed); let s = from, turns = 0;
  while (run.ended(s) === null && turns < LONGEST) { const key = next(s), r = run.step(s, key); if (!r.ok) throw new Error(r.why); turns = s.place.at !== "fight" ? 0 : key === "f:end" ? turns + 1 : turns; s = r.state; }
  return s;
}
type Row = { readonly events: number; readonly fresh: number; readonly again: number; readonly people: number; readonly met: number; readonly same: number; readonly leaver: string | null; readonly won: boolean };
type Job = { readonly remembers: boolean; readonly profile: number; readonly runs: number; readonly difficulty: Difficulty; readonly who: Fighter; readonly seed: number };
function row(job: Job): Row[] {
  let p: Profile = profiles.fresh, last: readonly string[] = [], asked: readonly string[] = []; const seen = { events: new Set<string>(), people: new Set<string>() }, out: Row[] = [];
  for (let i = 0; i < job.runs; i++) {
    const seed = job.seed + 1000 * job.profile + i, { events, people, ships } = p, { before, leaver, ...begun } = run.newRun({ seed, difficulty: job.difficulty, before: job.remembers ? { events, people, ships } : NOTHING }), s = played(job.remembers && before !== undefined && leaver !== undefined ? { ...begun, before, leaver } : begun, job.who, seed);
    // What a signal showed: not the pages of one, and not whoever came back.
    const had = s.shown.signals.filter((id) => book.signals[id]?.after === undefined && book.signals[id]?.inside === undefined), offered = s.shown.people, told = [...s.shown.signals, ...s.promises.map((x) => x.id), ...s.returns.map((x) => x.id)];
    out.push({ events: had.length, fresh: had.filter((id) => !seen.events.has(id)).length, again: had.filter((id) => last.includes(id)).length, people: offered.length, met: offered.filter((id) => !seen.people.has(id)).length, same: offered.filter((id) => asked.includes(id)).length, leaver: told.find((id) => book.signals[id]?.orHome === true) ?? null, won: run.ended(s) === "won" });
    had.forEach((id) => seen.events.add(id)); offered.forEach((id) => seen.people.add(id)); last = had; asked = offered;
    p = profiles.afterRun(p, s, run.ended(s) ?? "lost");
  }
  return out;
}

const flag = (name: string, or: string): string => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? or : (process.argv[i + 1] ?? or); };
if (!isMainThread) parentPort?.postMessage((workerData as Job[]).map((job) => [job, row(job)] as const));
else if (import.meta.main) {
  const n = Number(flag("profiles", "6")), runs = Number(flag("runs", "10")), base = { runs, difficulty: flag("difficulty", "hard") as Difficulty, who: flag("who", "QUICK") as Fighter, seed: Number(flag("seed", "1")) };
  const jobs = Array.from({ length: 2 * n }, (_, i): Job => ({ ...base, remembers: i % 2 === 1, profile: i >> 1 }));
  const done = (await Promise.all([0, 1].map((half) => new Promise<readonly (readonly [Job, Row[]])[]>((good, bad) => { const w = new Worker(fileURLToPath(import.meta.url), { workerData: jobs.filter((_, i) => i % 2 === half) }); w.once("message", good); w.once("error", bad); })))).flat();
  for (const remembers of [false, true]) {
    const of = done.filter(([job]) => job.remembers === remembers).map(([, rows]) => rows), mean = (at: number, what: (r: Row) => number): string => (of.reduce((sum, rows) => sum + what(rows[at] as Row), 0) / of.length).toFixed(1).padStart(6);
    console.log(`\n${remembers ? "The profile remembers" : "Nothing is remembered, as it was"} (${n} profiles, ${runs} runs in a row, ${base.difficulty}, ${base.who})\nrun   events   new  as in the run before   people asking   new  as in the run before   first home`);
    for (let i = 0; i < runs; i++) console.log(`${String(i + 1).padStart(3)} ${mean(i, (r) => r.events)} ${mean(i, (r) => r.fresh)} ${mean(i, (r) => r.again)}               ${mean(i, (r) => r.people)}   ${mean(i, (r) => r.met)} ${mean(i, (r) => r.same)}                 ${of.map((rows) => (rows[i] as Row).leaver?.slice(0, 5) ?? "-").join(" ")}`);
    const sum = (what: (r: Row) => number): string => (of.flat().reduce((a, r) => a + what(r), 0) / of.length).toFixed(1);
    console.log(`all: ${sum((r) => r.events)} events, ${sum((r) => r.fresh)} of them new, ${sum((r) => r.again)} the same as in the run before; ${sum((r) => r.people)} people, ${sum((r) => r.met)} of them new, ${sum((r) => r.same)} as in the run before; won ${of.flat().filter((r) => r.won).length} of ${of.flat().length}`);
  }
}
