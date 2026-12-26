// How good the number is that the chart gives for a fight (fight/cost.ts): the strong player goes through whole runs, and
// before each of its fights the same fight is reckoned as the page does it. The card means an ordinary player, so STRONG should
// pay less than it says.
//
//   node players/foretold.ts [--runs 40] [--seed 1] [--difficulty hard|regular] [--workers 2] [--seconds 600] [--dice 16] [--two 4] [--taste genre] [--json file]
//
// `--taste genre`: who plays the runs has never seen this game (genre.ts), and slips now and then: it is for such a one that the card is written.

import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import { book, run } from "../content/index.ts";
import type { Door } from "../fight/door.ts";
import { DICE, costOf, leftOf } from "../fight/cost.ts";
import { PLAYERS, playOut } from "../fight/players.ts";
import { meetingOf } from "../rules/reckon.ts";
import type { State } from "../fight/types.ts";
import type { Meeting } from "../rules/fight-door.ts";
import type { Difficulty, Rank, RunState } from "../rules/types.ts";
import { HABITS } from "./captain.ts";
import { forget, newcomer, novice } from "./genre.ts";
import { pilot, play } from "./run.ts";

/** One fight: what was reckoned before it, and what was left of her after it. */
export type Row = { readonly seed: number; readonly act: number; readonly rank: Rank; readonly group: string; readonly blood: number; readonly max: number; readonly lights: number; readonly fought: readonly number[]; readonly two: readonly number[]; readonly left: number; readonly ms: number };
type Job = { readonly foretold: true; readonly first: number; readonly runs: number; readonly step: number; readonly difficulty: Difficulty; readonly until: number; readonly dice: number; readonly two: number; readonly genre: boolean };

function work(job: Job): Row[] {
  const door = book.door as Door;
  if (job.genre) forget(run.newRun({ seed: 1, difficulty: job.difficulty }).bloodMax);
  const rows: Row[] = [];
  for (let i = 0; i < job.runs && Date.now() < job.until; i += job.step) {
    const seed = job.first + i, head = job.genre ? newcomer() : null, goes = head === null ? pilot(HABITS, "STRONG", seed) : pilot({ ...head.habits, day: HABITS.day }, "TWO", seed, novice(seed)), next = (s: RunState): string => { head?.see(s); return goes(s); }, met: Omit<Row, "left">[] = [];
    let inside = false;
    const see = (s: RunState): string => {
      const { place } = s;
      if (place.at !== "fight" || s.asks.length > 0) inside = false;
      else if (!inside) {
        inside = true;
        const { begins } = place.fight as State;
        const meeting: Meeting = { ...meetingOf(book, s, place.rank, place.group), begins: begins as Meeting["begins"] }, t = process.cpuUsage().user;
        const fought = Array.from({ length: job.dice }, (_, n) => leftOf(door, meeting, n + 1)), ms = (process.cpuUsage().user - t) / 1000 / job.dice;
        const two = Array.from({ length: job.two }, (_, n) => { const e = playOut(door.known, door.start({ ...meeting, seed: n + 1 }), PLAYERS.TWO, n + 1); return e.over === "lost" ? 0 : e.blood; });
        met.push({ seed, act: s.act, rank: place.rank, group: place.group, blood: s.blood, max: s.bloodMax, lights: s.lights, fought, two, ms });
      }
      return next(s);
    };
    // A fight she gave up has no end to hold the number against.
    const { fights } = play(seed, job.difficulty, see);
    rows.push(...met.flatMap((m, n) => { const f = fights[n]; return f === undefined ? [] : [{ ...m, left: f.won ? f.to : 0 }]; }));
  }
  return rows;
}

const flag = (name: string, or: string): string => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? or : (process.argv[i + 1] ?? or); };
const mean = (all: readonly number[]): number => all.reduce((a, b) => a + b, 0) / Math.max(1, all.length);
/** What the card says, as a number: all her blood where it says that she would die. */
const saidOf = (r: Row): number => { const cost = costOf(r.blood, r.fought); return cost === "dies" ? r.blood : cost.about; };
/** Whether what was paid is no more than the card said for when it goes badly. */
const within = (r: Row): boolean => { const cost = costOf(r.blood, r.fought); return cost === "dies" || cost.bad === "dies" || r.blood - r.left <= (cost.bad ?? cost.about + 7); };

if (!isMainThread && workerData && "foretold" in (workerData as object)) parentPort?.postMessage(work(workerData as Job));
else if (import.meta.main) {
  const runs = Number(flag("runs", "40")), workers = Math.min(runs, Number(flag("workers", "2")));
  const job = { foretold: true, difficulty: flag("difficulty", "hard") as Difficulty, until: Date.now() + Number(flag("seconds", "600")) * 1000, dice: Number(flag("dice", String(DICE))), two: Number(flag("two", "0")), genre: flag("taste", "") === "genre" } as const;
  const rows = (await Promise.all(Array.from({ length: workers }, (_, i) => new Promise<Row[]>((good, bad) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { ...job, first: Number(flag("seed", "1")) + i, runs: runs - i, step: workers } satisfies Job });
    w.once("message", good);
    w.once("error", bad);
  })))).flat();
  if (flag("json", "") !== "") writeFileSync(flag("json", ""), JSON.stringify(rows));
  console.log("act rank   fights | paid by STRONG | the card says (off by, on the mean) | lost: STRONG, those fought for the card | paid no more than when it goes badly | ms a fight");
  for (const act of [1, 2, 3]) for (const rank of ["fight", "hard", "boss"] as const) {
    const of = rows.filter((r) => r.act === act && r.rank === rank);
    if (of.length === 0) continue;
    const paid = mean(of.map((r) => r.blood - r.left)), said = of.map(saidOf);
    console.log(`${act}   ${rank.padEnd(6)} ${String(of.length).padStart(6)} | ${paid.toFixed(1).padStart(14)} | ${mean(said).toFixed(1)} (${mean(of.map((r, i) => Math.abs((said[i] as number) - (r.blood - r.left)))).toFixed(1)}) | ${of.filter((r) => r.left <= 0).length}, ${mean(of.map((r) => r.fought.filter((q) => q <= 0).length / r.fought.length)).toFixed(2)} | ${of.filter(within).length} | ${mean(of.map((r) => r.ms)).toFixed(0)}`);
  }
}
