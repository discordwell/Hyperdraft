// What every part and everybody aboard is worth, measured in whole runs.
//
//   node players/worth.ts [--runs 2000] [--seed 1] [--difficulty hard] [--day 9] [--workers 3] [--seconds 600]
//                         [--who TWO] [--acts 3] [--keep /tmp/worth.jsonl]
//
// Whoever chooses by what it believes a part is worth can only be shown to be right. So here, whenever parts are shown to
// her, she takes one of them or none, each as likely, and does the same with whoever asks to come aboard. All else she plays
// as she always does. Two things come of it:
//
// - `took` and `left`: how far runs came that took it, and those that were shown it and did not. The plain question, and a
//   blunt answer: one part is a small thing in a whole run.
// - `saves`: the blood it saves her in each fight she has it in, more or less than any part does. All fights at once say
//   it: what a fight took is laid to the group, the lights, how many parts have joined her and which, and who is aboard
//   (least squares, held to small numbers where little was seen). What any part does comes first: `one more part`.
//
// `--keep` adds the runs to a file and reads those that are in it already, so that a long measurement can be made in parts.

import { appendFileSync, existsSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import { book, run } from "../content/index.ts";
import { type Die, loose, pick } from "../rules/dice.ts";
import { harderAt } from "../rules/siege.ts";
import type { Difficulty, RunState } from "../rules/types.ts";
import { HABITS } from "./captain.ts";
import type { Fighter } from "./fighter.ts";
import { type Fought, named, pilot, play } from "./run.ts";
import { columns } from "./table.ts";

/** Something shown to her, of which she took one or none by chance. */
export type Shown = { readonly what: "part" | "person"; readonly from: readonly string[]; readonly took: string | null };
type Told = { readonly seed: number; readonly far: number; readonly won: boolean; readonly shown: readonly Shown[]; readonly fights: readonly Fought[] };

/** A player that takes parts and people by chance, and writes down what it was shown. */
export function careless(choice: (s: RunState) => string, d: Die, shown: Shown[]): (s: RunState) => string {
  return (s) => {
    const [ask] = s.asks;
    const cards = ask?.ask === "parts" ? ask.cards : ask?.ask === "wrecks" ? (ask.wrecks.find((w) => w.fate === null)?.parts ?? []) : [];
    if (ask && cards.length > 0) {
      const i = ask.ask === "wrecks" ? ask.wrecks.findIndex((w) => w.fate === null) : 0;
      const card = pick(d, [...cards, null]);
      shown.push({ what: "part", from: cards.map(named), took: card && named(card) });
      if (card) return ask.ask === "wrecks" ? `graft:${i}:${card.id}` : `take:${card.id}`;
      // None of them: what she does with a wreck she would not graft.
      return ask.ask === "wrecks" ? choice({ ...s, asks: [{ ...ask, wrecks: ask.wrecks.map((w, j) => (j === i ? { ...w, parts: [] } : w)) }, ...s.asks.slice(1)] }) : "none";
    }
    // Whoever has a price was weighed against it before they were asked.
    if (ask?.ask === "aboard" && ask.from !== "port") {
      const who = pick(d, [...ask.who, null]);
      shown.push({ what: "person", from: ask.who, took: who });
      return who === null ? "nobody" : `yes:${who}`;
    }
    return choice(s);
  };
}

type Job = { readonly measures: true; readonly seeds: readonly number[]; readonly difficulty: Difficulty; readonly day: number; readonly who: Fighter; readonly acts: number; readonly until: number };
function work(job: Job): void {
  for (const seed of job.seeds) {
    if (Date.now() > job.until) break;
    const shown: Shown[] = [];
    const p = play(seed, job.difficulty, careless(pilot({ ...HABITS, day: job.day }, job.who, seed), loose(seed * 7 + 3), shown), job.acts);
    // How far she came: a point for each fight won, so that a run that ends late is not the same as one that ends early.
    parentPort?.postMessage({ seed, far: p.fights.filter((f) => f.won).length, won: p.won || p.act > job.acts, shown, fights: p.fights } satisfies Told);
  }
  parentPort?.postMessage(null);
}

// ---------------------------------------------------------------------------
// Least squares, each number held to nothing as strongly as if it were known to lie within `within` of it.

function fit(rows: readonly { readonly x: ReadonlyMap<number, number>; readonly y: number }[], n: number, within: readonly number[]): { readonly b: readonly number[]; readonly se: readonly number[] } {
  const solve = (noise: number): { b: number[]; inv: number[][] } => {
    const a = Array.from({ length: n }, (_, i) => { const r = new Array<number>(2 * n).fill(0); r[i] = noise / (within[i] as number) ** 2; r[n + i] = 1; return r; });
    const xy = new Array<number>(n).fill(0);
    for (const { x, y } of rows) for (const [i, v] of x) { xy[i] = (xy[i] as number) + v * y; for (const [j, w] of x) (a[i] as number[])[j] = ((a[i] as number[])[j] as number) + v * w; }
    for (let i = 0; i < n; i++) {
      const p = a[i] as number[];
      const by = p[i] as number;
      for (let c = 0; c < 2 * n; c++) p[c] = (p[c] as number) / by;
      for (let r = 0; r < n; r++) {
        const q = a[r] as number[];
        const m = q[i] as number;
        if (r !== i && m !== 0) for (let c = 0; c < 2 * n; c++) q[c] = (q[c] as number) - m * (p[c] as number);
      }
    }
    const inv = a.map((r) => r.slice(n));
    return { b: inv.map((r) => r.reduce((sum, v, j) => sum + v * (xy[j] as number), 0)), inv };
  };
  let noise = 100;
  let got = solve(noise);
  for (let i = 0; i < 3; i++) {
    noise = rows.reduce((sum, { x, y }) => sum + (y - [...x].reduce((v, [j, w]) => v + w * (got.b[j] as number), 0)) ** 2, 0) / Math.max(1, rows.length);
    got = solve(noise);
  }
  return { b: got.b, se: got.inv.map((r, i) => Math.sqrt(noise * (r[i] as number))) };
}

/** A fight that is lost took all she had, and this much more. */
const SUNK = 25;
/** One more part is told apart by how many she has: from none, from 4, from 8, from 12. */
const STEPS = [0, 4, 8, 12];

type Line = { readonly id: string; readonly shown: number; readonly took: number; readonly farTook: number; readonly farLeft: number; readonly wonTook: number; readonly wonLeft: number; readonly had: number; readonly saves: number; readonly se: number };
export function measure(runs: readonly Told[]): Line[] {
  const at = new Map<string, number>();
  const within: number[] = [];
  const place = (key: string, w: number): number => {
    if (!at.has(key)) { at.set(key, within.length); within.push(w); }
    return at.get(key) as number;
  };
  const had = new Map<string, number>();
  const rows = runs.flatMap((r) => r.fights.map((f) => {
    const x = new Map<number, number>();
    const add = (key: string, w: number, by = 1): void => { const i = place(key, w); x.set(i, (x.get(i) ?? 0) + by); };
    add(`group ${f.group}`, 50);
    add(`lights ${harderAt(f.lights)}`, 10);
    add("blood", 1, f.from / 10);
    // What one more part does, whichever it is, by how many have joined her already: the first ones tell most.
    const parts = f.deck.filter((c) => book.cards[c.split("/")[0] as string]?.family !== "start").length;
    STEPS.forEach((from, i) => add(`more ${from}`, 5, Math.max(0, Math.min(parts, STEPS[i + 1] ?? 99) - from)));
    for (const c of f.deck) {
      const [id = "", way] = c.split("/");
      // What she set out with is in every fight: only what became of it can be told.
      if (book.cards[id]?.family !== "start") add(id, 4);
      if (way) add(c, 3);
    }
    for (const who of f.people) add(who, 4);
    for (const id of new Set([...f.deck.flatMap((c) => [c, c.split("/")[0] as string]), ...f.people])) had.set(id, (had.get(id) ?? 0) + 1);
    return { x, y: f.won ? f.from - f.to : f.from + SUNK };
  }));
  const { b, se } = fit(rows, within.length, within);
  const mean = (xs: readonly number[]): number => (xs.length === 0 ? Number.NaN : xs.reduce((p, q) => p + q, 0) / xs.length);
  const ids = new Set([...runs.flatMap((r) => r.shown.flatMap((s) => s.from.map((c) => c.split("/")[0] as string))), ...[...at.keys()].filter((k) => (!k.includes(" ") && k !== "blood") || k.startsWith("more "))]);
  return [...ids].map((id): Line => {
    const seen = runs.filter((r) => r.shown.some((s) => s.from.some((c) => c.split("/")[0] === id)));
    const took = seen.filter((r) => r.shown.some((s) => s.took?.split("/")[0] === id));
    const left = seen.filter((r) => !took.includes(r));
    const i = at.get(id);
    return { id, shown: seen.length, took: took.length, farTook: mean(took.map((r) => r.far)), farLeft: mean(left.map((r) => r.far)), wonTook: mean(took.map((r) => Number(r.won))), wonLeft: mean(left.map((r) => Number(r.won))), had: had.get(id) ?? 0, saves: i === undefined ? Number.NaN : -(b[i] as number), se: i === undefined ? Number.NaN : (se[i] as number) };
  });
}

const f1 = (x: number): string => (Number.isFinite(x) ? x.toFixed(1) : "-");
const pct = (x: number): string => (Number.isFinite(x) ? `${Math.round(100 * x)}%` : "-");
export function sheet(lines: readonly Line[]): string {
  const head = ["", "shown in", "took", "far: took", "left", "won: took", "left", "fights with it", "saves a fight", "give or take"];
  const row = (l: Line): string[] => [`  ${l.id}`, `${l.shown}`, `${l.took}`, f1(l.farTook), f1(l.farLeft), pct(l.wonTook), pct(l.wonLeft), `${l.had}`, f1(l.saves), f1(l.se)];
  const by = (of: readonly Line[]): string[][] => [...of].sort((a, b) => (Number.isFinite(b.saves) ? b.saves : -99) - (Number.isFinite(a.saves) ? a.saves : -99)).map(row);
  const parts = lines.filter((l) => book.cards[l.id] && !l.id.includes("/"));
  const mid = (of: readonly Line[]): string => { const w = of.filter((l) => l.had > 0).map((l) => [l.saves, 1 / l.se ** 2] as const); return f1(w.reduce((n, [v, k]) => n + v * k, 0) / w.reduce((n, [, k]) => n + k, 0)); };
  const rows = [head];
  for (const rarity of ["common", "uncommon", "rare", "burden"]) {
    const of = parts.filter((l) => book.cards[l.id]?.rarity === rarity);
    if (of.length > 0) rows.push([`${rarity}, ${mid(of)} on the whole`, ...head.slice(1).map(() => "")], ...by(of));
  }
  const more = lines.filter((l) => l.id.startsWith("more "));
  if (more.length > 0) rows.splice(1, 0, ["one more part, whichever", ...head.slice(1).map(() => "")], ...more.map((l) => ["  when she has " + l.id.slice(5) + " or more", ...head.slice(1, 8).map(() => ""), f1(l.saves), f1(l.se)]));
  const people = lines.filter((l) => book.people[l.id]);
  if (people.length > 0) rows.push([`people, ${mid(people)} on the whole`, ...head.slice(1).map(() => "")], ...by(people));
  const ways = lines.filter((l) => l.id.includes("/") && l.had >= 20);
  if (ways.length > 0) rows.push(["grown further: what that adds", ...head.slice(1).map(() => "")], ...by(ways));
  return columns(rows);
}

// ---------------------------------------------------------------------------

const flag = (name: string, or: string): string => {
  const i = process.argv.indexOf(`--${name}`);
  return i < 0 ? or : (process.argv[i + 1] ?? or);
};

if (!isMainThread && workerData && "measures" in (workerData as object)) work(workerData as Job);
else if (import.meta.main && isMainThread) {
  const [runs, seed, workers] = [Number(flag("runs", "2000")), Number(flag("seed", "1")), Number(flag("workers", "3"))];
  const keep = flag("keep", "");
  const all: Told[] = keep !== "" && existsSync(keep) ? readFileSync(keep, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l) as Told) : [];
  const done = new Set(all.map((r) => r.seed));
  const seeds = Array.from({ length: runs }, (_, i) => seed + i).filter((x) => !done.has(x));
  const job = { measures: true, difficulty: flag("difficulty", "hard") as Difficulty, day: Number(flag("day", "9")), who: flag("who", "TWO") as Fighter, acts: Number(flag("acts", "3")), until: Date.now() + Number(flag("seconds", "600")) * 1000 } as const;
  await Promise.all(Array.from({ length: Math.min(workers, seeds.length) }, (_, i) => new Promise<void>((good, bad) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { ...job, seeds: seeds.filter((__, j) => j % workers === i) } satisfies Job });
    w.on("message", (r: Told | null) => {
      if (r === null) return good();
      all.push(r);
      if (keep !== "") appendFileSync(keep, `${JSON.stringify(r)}\n`);
    });
    w.once("error", bad);
  })));
  console.log(`${all.length} runs of ${job.acts} acts, ${job.difficulty}, ${job.who}: ${pct(all.filter((r) => r.won).length / all.length)} came through, ${f1(all.reduce((n, r) => n + r.far, 0) / all.length)} fights won a run\n\n${sheet(measure(all))}`);
}
