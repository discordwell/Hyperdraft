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
//   scores, a pair told apart by an exact paired test; where both pilots scored, the two side by side. price: what the
//   game's dead card and each card of its reward pool cost the way's decks to add, in health a fight, act by act
//   (src/card-price.ts), on the first N decks of each act: a fresh run's deck in act 1, the kept states after it;
//   --cards: on so many cards of the pool; rows in DIR/NAME.PILOT.prices.jsonl.
// A row that is there is not made again, so a stopped command goes on where it was. One command at a time writes a file,
//   and a row that is in it twice counts once. Scores by two commits, two players or two numbers of samples are never
//   read together, nor are runs of two commits: every command refuses such a folder.
// --minutes M (play, score, price): stops when the time is up, and says how much of what was asked was made.

import { appendFileSync, existsSync, mkdirSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { treeBuild } from "../../../harness/run/build-cache.ts";
import { parseFlags } from "../src/cli.ts";
import { holdFile } from "../src/hold-file.ts";
import type { PriceRow } from "../src/card-price.ts";
import { priceReport } from "../src/card-price.ts";
import type { DeckRun, DeckScore, PilotName } from "../src/deck-score.ts";
import { runJobs } from "../src/pool.ts";
import type { ScoreRow } from "../src/score-read.ts";
import { pilotsReport, report } from "../src/score-read.ts";
import { seedsOf } from "../src/seeds.ts";

const REPO = resolve(import.meta.dirname, "../../../..");

/** How a row was made: the build, the player's flags, the samples of a trial, the cards priced. */
type Making = { readonly commit: string; readonly plays: string; readonly samples?: number; readonly most?: number };
type RunLine = DeckRun & Making & { readonly way: string };
type ScoreLine = DeckScore & Making & { readonly way: string; readonly seed: number; readonly pilot: PilotName; readonly seconds: number };
type PriceLine = PriceRow & Making;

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

const MAKING = ["commit", "plays", "samples", "most"] as const;

/** Refuses rows that differ in any of `keys` from `now`: what this command would write, or the first of them. */
function oneMaking(rows: readonly Making[], keys: readonly (keyof Making)[], now: Partial<Making> | undefined = rows[0]): void {
  for (const k of keys) {
    const other = rows.find((r) => r[k] !== now![k]);
    if (other !== undefined) throw new Error(`${DIR} holds rows whose ${k} is "${other[k]}", not "${now![k]}": give another folder`);
  }
}

/** The rows of a file, the first of each `key`: files joined by hand may hold one twice. A line cut short by a killed command is left out. */
function rowsOf<T extends Making>(file: string, key: (row: T) => string | number): T[] {
  if (!existsSync(file)) return [];
  const all = readFileSync(file, "utf8").split("\n").flatMap((l) => {
    try {
      return [JSON.parse(l) as T];
    } catch {
      return [];
    }
  });
  oneMaking(all, MAKING);
  const rows = new Map<string | number, T>();
  for (const row of all) if (!rows.has(key(row))) rows.set(key(row), row);
  return [...rows.values()];
}
const stateKey = (r: { readonly seed: number; readonly act: number }): string => `${r.seed}|${r.act}`;
const runsFile = (way: string): string => join(DIR, `${way}.runs.jsonl`);
const scoresFile = (way: string, pilot: PilotName): string => join(DIR, `${way}.${pilot}.jsonl`);
const runsOf = (way: string): RunLine[] => rowsOf<RunLine>(runsFile(way), (r) => r.seed);
const scoresOf = (way: string, pilot: PilotName): ScoreLine[] => rowsOf<ScoreLine>(scoresFile(way, pilot), stateKey);
const append = (file: string, row: unknown): void => appendFileSync(file, `${JSON.stringify(row)}\n`);

/** Every way with runs in the folder. */
const waysIn = (): string[] => (existsSync(DIR) ? readdirSync(DIR) : []).flatMap((f) => /^(.+)\.runs\.jsonl$/.exec(f)?.[1] ?? []).filter((w) => runsOf(w).length > 0).sort();
/** `ways`, or every way there is where none is named; one with no runs is an error. */
function withRuns(ways: readonly string[] | undefined): readonly string[] {
  const there = waysIn();
  const none = ways?.filter((w) => !there.includes(w)) ?? [];
  if (there.length === 0 || none.length > 0) throw new Error(`no runs${none.length === 0 ? "" : ` of ${none.join(", ")}`} in ${DIR}`);
  return ways ?? there;
}

/** Takes a file to write it: no other command does until this one ends, and a line cut short does not take the next row with it. */
function writes(file: string): void {
  const held = holdFile(file);
  if (held !== null) throw new Error(`${file} is being written by another command (process ${held.heldBy})`);
  if (existsSync(file) && !readFileSync(file, "utf8").endsWith("\n")) appendFileSync(file, "\n");
}

/** The flags that say who plays what: which seeds and how many threads aside. */
const playsOf = (flags: readonly string[]): string => flags.filter((_, i) => !["--seeds", "--from", "--runs", "--workers"].some((f) => flags[i] === f || flags[i - 1] === f)).join(" ");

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
  const plays = playsOf(rest);
  mkdirSync(DIR, { recursive: true });
  writes(file);
  const had = runsOf(way);
  oneMaking(had, ["plays"], { plays });
  oneMaking(waysIn().flatMap(runsOf), ["commit"], { commit });
  const done = new Set(had.map((r) => r.seed));
  const seeds = seedsOf(flags.pool, flags.runs, flags.from).filter((s) => !done.has(s));
  const jobs = seeds.map((seed) => ({ game: flags.game, spec: flags.spec, overrides: flags.overrides, seed, difficulty: flags.difficulty }));
  await timed(seeds.length, (made) => runJobs("deckStarts", jobs, flags.workers, (_, r) => { append(file, { way, commit, plays, ...r }); made(); }), () => {
    const all = runsOf(way);
    console.log(`${way}: ${all.filter((r) => r.result === "won").length} won of ${all.length}; ${(all.reduce((a, r) => a + r.seconds, 0) / Math.max(1, all.length)).toFixed(1)} s a run`);
  });
} else if (command === "score") {
  const pilot = pilotName();
  const samples = Number(own.get("k") ?? 8);
  const acts = own.get("acts")?.split(",").map(Number);
  const flags = parseFlags(rest);
  const commit = treeBuild(REPO);
  const plays = playsOf(rest);
  const wanted = rest.includes("--runs") ? new Set(seedsOf(flags.pool, flags.runs, flags.from)) : null;
  const ways = withRuns(own.get("ways")?.split(","));
  // Of every way in the folder, not of these alone: decks are compared by the trials of one player.
  oneMaking(waysIn().flatMap((w) => scoresOf(w, pilot)), ["commit", "plays", "samples"], { commit, plays, samples });
  const todo: { readonly way: string; readonly seed: number; readonly act: number; readonly state: string }[] = [];
  for (const way of ways) {
    writes(scoresFile(way, pilot));
    const done = new Set(scoresOf(way, pilot).map(stateKey));
    for (const { seed, starts } of runsOf(way)) for (const s of starts) if ((wanted?.has(seed) ?? true) && (acts?.includes(s.act) ?? true) && !done.has(stateKey({ seed, act: s.act }))) todo.push({ way, seed, act: s.act, state: s.state });
  }
  // Seed by seed over every way, so a command stopped early leaves whole pairs.
  todo.sort((a, b) => a.seed - b.seed || a.act - b.act || (a.way < b.way ? -1 : 1));
  console.error(`${todo.length} states to score`);
  const jobs = todo.map((t) => ({ game: flags.game, spec: flags.spec, overrides: flags.overrides, seed: t.seed, state: t.state, pilot, samples }));
  await timed(todo.length, (made) => runJobs("deckScore", jobs, flags.workers, (i, r) => {
    const { way, seed } = todo[i]!;
    append(scoresFile(way, pilot), { way, seed, commit, plays, pilot, ...r });
    made();
  }), () => {});
} else if (command === "read") {
  const pilot = own.has("pilot") ? pilotName() : "cheap";
  const flags = parseFlags(rest);
  const wanted = rest.includes("--runs") ? new Set(seedsOf(flags.pool, flags.runs, flags.from)) : null;
  const inn = (r: { readonly seed: number }): boolean => wanted?.has(r.seed) ?? true;
  const ways = withRuns(undefined);
  const runs = ways.flatMap(runsOf).filter(inn);
  if (runs.length === 0) throw new Error(`no runs of these seeds in ${DIR}`);
  oneMaking(runs, ["commit"]);
  const scoresBy = (p: PilotName): ScoreLine[] => {
    const all = ways.flatMap((w) => scoresOf(w, p)).filter(inn);
    oneMaking(all, ["commit", "plays", "samples"]);
    return all;
  };
  console.log(report(runs, scoresBy(pilot)));
  const [cheap, search] = [scoresBy("cheap"), scoresBy("own")];
  if (cheap.length > 0 && search.length > 0) console.log(`\n${pilotsReport(runs, cheap, search)}`);
} else if (command === "price") {
  const way = need("way");
  const pilot = pilotName();
  const samples = Number(own.get("k") ?? 2);
  const decks = Number(need("decks"));
  const most = Number(own.get("cards") ?? 1000);
  const flags = parseFlags(rest);
  const commit = treeBuild(REPO);
  const file = join(DIR, `${way}.${pilot}.prices.jsonl`);
  const acts = (own.get("acts") ?? "1,2,3").split(",").map(Number);
  // Act 1 is priced on a fresh run's deck, the later ones on kept states.
  if (acts.some((a) => a > 1)) withRuns([way]);
  mkdirSync(DIR, { recursive: true });
  writes(file);
  const had = rowsOf<PriceLine>(file, stateKey);
  const plays = playsOf(rest);
  oneMaking(had, ["commit", "plays", "samples", "most"], { commit, plays, samples, most });
  const done = new Set(had.map(stateKey));
  const kept = new Map(runsOf(way).map((r) => [r.seed, r.starts]));
  const seeds = seedsOf(flags.pool, flags.runs, flags.from);
  type Deck = { readonly seed: number; readonly act: number; readonly state: string | null };
  const decksOf = (act: number): Deck[] => seeds.flatMap((seed): Deck[] => (act === 1 ? [{ seed, act, state: null }] : (kept.get(seed) ?? []).flatMap((s) => (s.act === act ? [{ seed, act, state: s.state }] : []))));
  const todo = acts.flatMap((act) => decksOf(act).slice(0, decks).filter((t) => !done.has(stateKey(t))));
  const jobs = todo.map((t) => ({ game: flags.game, spec: flags.spec, overrides: flags.overrides, difficulty: flags.difficulty, seed: t.seed, state: t.state, pilot, samples, most }));
  await timed(todo.length, (made) => runJobs("cardPrice", jobs, flags.workers, (i, r) => { append(file, { way, seed: todo[i]!.seed, commit, plays, pilot, samples, most, ...r }); made(); }), () => console.log(priceReport(rowsOf<PriceLine>(file, stateKey))));
} else {
  console.error(readFileSync(import.meta.filename, "utf8").split("\n\nimport ")[0]!.replace(/^\/\/ ?/gm, ""));
  process.exitCode = 1;
}
