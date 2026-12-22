// Does the scoring of a deck predict wins? (player-agents unit U0-5; src/deck-score.ts, src/score-read.ts.) A way of
// drafting is a player: the same flags but for how it takes cards. Four commands, over one folder of rows:
//
//   node packages/sim/bin/deck-scores.ts play  --dir DIR --way NAME --game ID --hard --seeds confirm --from K --runs N [--workers W] <player flags>
//   node packages/sim/bin/deck-scores.ts score --dir DIR --pilot cheap|own --k 8 [--ways a,b] [--acts 2,3] [--from K --runs N] [--workers W] --game ID <flags of the one player the trials are fought by>
//   node packages/sim/bin/deck-scores.ts read  --dir DIR [--pilot cheap|own] [--from K --runs N]
//   node packages/sim/bin/deck-scores.ts price --dir DIR --way NAME --pilot cheap|own --k 2 [--acts 1,2,3] --decks N [--cards N] [--workers W] --game ID --hard --seeds confirm --from K --runs N <as score>
//
// play: whole runs of the way on the seeds, one row a run in DIR/NAME.runs.jsonl, with the state each act after the first
//   began in. score: every such state scored by trials and the route chain, one row a state in DIR/NAME.PILOT.jsonl; it
//   reads the states and never a run's end. read: wins of each way, its scores, and every pair of ways, wins against
//   scores. price: what the game's dead card and each card of its reward pool cost the way's decks to add, in health a
//   fight, act by act (src/card-price.ts), on the first N decks of each act: a fresh run's deck in act 1, the kept states
//   after it; --cards: on so many cards of the pool; rows in DIR/NAME.PILOT.prices.jsonl.
// A row that is there is not made again, so a stopped command goes on where it was; rows of two commits in one file are
//   refused. --minutes M (play, score, price): stops when the time is up, and says how much of what was asked was made.

import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { treeBuild } from "../../../harness/run/build-cache.ts";
import { parseFlags } from "../src/cli.ts";
import type { PriceRow } from "../src/card-price.ts";
import { priceReport } from "../src/card-price.ts";
import type { DeckRun, DeckScore, PilotName } from "../src/deck-score.ts";
import { runJobs } from "../src/pool.ts";
import type { ScoreRow } from "../src/score-read.ts";
import { report } from "../src/score-read.ts";
import { seedsOf } from "../src/seeds.ts";

const REPO = resolve(import.meta.dirname, "../../../..");

type RunLine = DeckRun & { readonly way: string; readonly commit: string; readonly plays: string };
type ScoreLine = DeckScore & { readonly way: string; readonly seed: number; readonly commit: string; readonly pilot: PilotName; readonly seconds: number };

const [command = "", ...argv] = process.argv.slice(2);
const own = new Map<string, string>();
const rest: string[] = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i]!;
  if (["--dir", "--way", "--pilot", "--k", "--ways", "--acts", "--decks", "--cards", "--minutes"].includes(a)) own.set(a.slice(2), argv[++i] ?? "");
  else rest.push(a);
}
const need = (k: string): string => {
  const v = own.get(k);
  if (v === undefined || v === "") throw new Error(`--${k} is needed; the flags are at the top of packages/sim/bin/deck-scores.ts`);
  return v;
};

const DIR = resolve(need("dir"));
mkdirSync(DIR, { recursive: true });

/** The rows of a file; a line cut short by a killed command is left out. */
function rowsOf<T>(file: string): T[] {
  if (!existsSync(file)) return [];
  return readFileSync(file, "utf8")
    .split("\n")
    .flatMap((l) => {
      try {
        return l === "" ? [] : [JSON.parse(l) as T];
      } catch {
        return [];
      }
    });
}
const waysIn = (): string[] => readdirSync(DIR).flatMap((f) => /^(.+)\.runs\.jsonl$/.exec(f)?.[1] ?? []).sort();
const runsFile = (way: string): string => join(DIR, `${way}.runs.jsonl`);
const scoresFile = (way: string, pilot: string): string => join(DIR, `${way}.${pilot}.jsonl`);
const append = (file: string, row: unknown): void => appendFileSync(file, `${JSON.stringify(row)}\n`);
/** A line cut short would take the next row with it. */
const mend = (file: string): void => {
  if (existsSync(file) && !readFileSync(file, "utf8").endsWith("\n")) appendFileSync(file, "\n");
};
function sameBuild(file: string, rows: readonly { readonly commit: string }[], commit: string): void {
  const other = rows.find((r) => r.commit !== commit);
  if (other !== undefined) throw new Error(`${file} holds rows of ${other.commit}, and this tree is ${commit}: give another folder`);
}

/** `work` over `n` rows, stopped after --minutes; `made` is called for each row, and the last line says how many there were time for. */
async function timed(n: number, work: (made: () => void) => Promise<unknown>, end: () => void): Promise<void> {
  let rows = 0;
  const say = (): void => {
    end();
    console.log(`${rows} of ${n} rows asked for were made${rows < n ? ": the time was up" : ""}`);
  };
  const minutes = Number(own.get("minutes") ?? Infinity);
  if (!(minutes > 0)) throw new Error("--minutes needs a number above 0");
  // Every row is on disk as it comes, so the jobs under way are all that is lost.
  const clock = Number.isFinite(minutes) ? setTimeout(() => { say(); process.exit(0); }, minutes * 60_000) : undefined;
  await work(() => void rows++);
  clearTimeout(clock);
  say();
}

function pilotName(): PilotName {
  const pilot = need("pilot");
  if (pilot !== "cheap" && pilot !== "own") throw new Error("--pilot takes cheap or own");
  return pilot;
}

if (command === "play") {
  const way = need("way");
  const flags = parseFlags(rest);
  const file = runsFile(way);
  const commit = treeBuild(REPO);
  const plays = rest.filter((_, i) => !["--seeds", "--from", "--runs", "--workers"].some((f) => rest[i] === f || rest[i - 1] === f)).join(" ");
  mend(file);
  const had = rowsOf<RunLine>(file);
  sameBuild(file, had, commit);
  if (had.some((r) => r.plays !== plays)) throw new Error(`${file} holds runs of "${had[0]!.plays}", not of "${plays}"`);
  const done = new Set(had.map((r) => r.seed));
  const seeds = seedsOf(flags.pool, flags.runs, flags.from).filter((s) => !done.has(s));
  const jobs = seeds.map((seed) => ({ game: flags.game, spec: flags.spec, overrides: flags.overrides, seed, difficulty: flags.difficulty }));
  await timed(seeds.length, (made) => runJobs("deckStarts", jobs, flags.workers, (_, r) => { append(file, { way, commit, plays, ...r }); made(); }), () => {
    const all = rowsOf<RunLine>(file);
    console.log(`${way}: ${all.filter((r) => r.result === "won").length} won of ${all.length}; ${(all.reduce((a, r) => a + r.seconds, 0) / Math.max(1, all.length)).toFixed(1)} s a run`);
  });
} else if (command === "score") {
  const pilot = pilotName();
  const samples = Number(own.get("k") ?? 8);
  const acts = own.get("acts")?.split(",").map(Number);
  const flags = parseFlags(rest);
  const commit = treeBuild(REPO);
  const wanted = rest.includes("--runs") ? new Set(seedsOf(flags.pool, flags.runs, flags.from)) : null;
  const todo: { readonly way: string; readonly seed: number; readonly act: number; readonly state: string }[] = [];
  for (const way of own.get("ways")?.split(",") ?? waysIn()) {
    const file = scoresFile(way, pilot);
    mend(file);
    const had = rowsOf<ScoreLine>(file);
    sameBuild(file, had, commit);
    if (had.some((r) => r.samples !== samples)) throw new Error(`${file} holds scores of ${had[0]!.samples} samples, not ${samples}`);
    const done = new Set(had.map((r) => `${r.seed}|${r.act}`));
    for (const { seed, starts } of rowsOf<RunLine>(runsFile(way))) for (const s of starts) if ((wanted?.has(seed) ?? true) && (acts?.includes(s.act) ?? true) && !done.has(`${seed}|${s.act}`)) todo.push({ way, seed, act: s.act, state: s.state });
  }
  // Seed by seed over every way, so a command stopped early leaves whole pairs.
  todo.sort((a, b) => a.seed - b.seed || a.act - b.act || (a.way < b.way ? -1 : 1));
  console.error(`${todo.length} states to score`);
  const jobs = todo.map((t) => ({ game: flags.game, spec: flags.spec, overrides: flags.overrides, seed: t.seed, state: t.state, pilot, samples }));
  await timed(todo.length, (made) => runJobs("deckScore", jobs, flags.workers, (i, r) => {
    const { way, seed } = todo[i]!;
    append(scoresFile(way, pilot), { way, seed, commit, pilot, ...r });
    made();
  }), () => {});
} else if (command === "read") {
  const pilot = own.get("pilot") ?? "cheap";
  const flags = parseFlags(rest);
  const wanted = rest.includes("--runs") ? new Set(seedsOf(flags.pool, flags.runs, flags.from)) : null;
  const inn = (r: { readonly seed: number }): boolean => wanted?.has(r.seed) ?? true;
  const runs = waysIn().flatMap((w) => rowsOf<RunLine>(runsFile(w)).filter(inn).map(({ way, seed, result, act }) => ({ way, seed, result, act })));
  const scores = waysIn().flatMap((w): ScoreRow[] => rowsOf<ScoreLine>(scoresFile(w, pilot)).filter(inn));
  console.log(report(runs, scores));
} else if (command === "price") {
  const way = need("way");
  const pilot = pilotName();
  const samples = Number(own.get("k") ?? 2);
  const decks = Number(need("decks"));
  const most = Number(own.get("cards") ?? 1000);
  const flags = parseFlags(rest);
  const commit = treeBuild(REPO);
  const file = join(DIR, `${way}.${pilot}.prices.jsonl`);
  mend(file);
  type Line = PriceRow & { readonly commit: string; readonly samples: number; readonly most: number };
  const had = rowsOf<Line>(file);
  sameBuild(file, had, commit);
  if (had.some((r) => r.samples !== samples || r.most !== most)) throw new Error(`${file} holds prices of ${had[0]!.most} cards on ${had[0]!.samples} samples, not ${most} on ${samples}`);
  const done = new Set(had.map((r) => `${r.seed}|${r.act}`));
  const kept = new Map(rowsOf<RunLine>(runsFile(way)).map((r) => [r.seed, r.starts]));
  const seeds = seedsOf(flags.pool, flags.runs, flags.from);
  type Deck = { readonly seed: number; readonly act: number; readonly state: string | null };
  const decksOf = (act: number): Deck[] => seeds.flatMap((seed): Deck[] => (act === 1 ? [{ seed, act, state: null }] : (kept.get(seed) ?? []).flatMap((s) => (s.act === act ? [{ seed, act, state: s.state }] : []))));
  const todo = (own.get("acts") ?? "1,2,3").split(",").flatMap((act) => decksOf(Number(act)).slice(0, decks).filter((t) => !done.has(`${t.seed}|${t.act}`)));
  const jobs = todo.map((t) => ({ game: flags.game, spec: flags.spec, overrides: flags.overrides, difficulty: flags.difficulty, seed: t.seed, state: t.state, pilot, samples, most }));
  await timed(todo.length, (made) => runJobs("cardPrice", jobs, flags.workers, (i, r) => { append(file, { way, seed: todo[i]!.seed, commit, pilot, samples, most, ...r }); made(); }), () => console.log(priceReport(rowsOf<Line>(file))));
} else {
  console.error(readFileSync(import.meta.filename, "utf8").split("\n\nimport ")[0]!.replace(/^\/\/ ?/gm, ""));
  process.exitCode = 1;
}
