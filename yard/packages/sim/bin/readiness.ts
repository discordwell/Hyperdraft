// Is readiness a measure of a deck that cards can be chosen by? (src/readiness.ts has the measure and the rule.) The runs
// are those of deck-scores.ts play: a folder a game, WAY.runs.jsonl in it for each way of drafting.
//
//   node packages/sim/bin/readiness.ts score --dir DIR --k 8 [--ways a,b] [--acts 2,3] [--from K --runs N] [--workers W] [--minutes M] --game ID <flags of the one player the trials are fought by>
//   node packages/sim/bin/readiness.ts judge --drafter WAY GAME=DIR ...
//
// score: each kept state's readiness trials, --k fights a case, by the trials' quick pilot; a row a state in
//   DIR/WAY.ready.jsonl. It reads the states and never a run's end. A row that is there is not made again. The runs must be
//   this build's own.
//   Rows of two builds, two players or two numbers of samples are never read together.
// judge: every pair of ways of every game, wins against scores, then runs of WAY against each other, and the verdict; no
//   verdict while a way lacks a seed another has played, or a kept start its score.

import { appendFileSync, existsSync, readFileSync, readdirSync } from "node:fs";
import { join, resolve } from "node:path";
import { treeBuild } from "../../../harness/run/build-cache.ts";
import { parseFlags } from "../src/cli.ts";
import type { DeckRun } from "../src/deck-score.ts";
import { holdFile } from "../src/hold-file.ts";
import { runJobs } from "../src/pool.ts";
import type { Readiness, Tested } from "../src/readiness.ts";
import { sayRuling } from "../src/readiness.ts";
import { lostIn } from "../src/score-read.ts";
import { seedsOf } from "../src/seeds.ts";

/** How a row was made: the build, the player's flags, the samples of a trial. */
type Making = { readonly commit: string; readonly plays: string; readonly samples?: number };
type RunLine = DeckRun & Making & { readonly way: string };
type ReadyLine = Readiness & Making & { readonly way: string; readonly seed: number };

const [command = "", ...argv] = process.argv.slice(2);
const own = new Map<string, string>();
const rest: string[] = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i]!;
  if (["--dir", "--k", "--ways", "--acts", "--minutes", "--drafter"].includes(a)) own.set(a.slice(2), argv[++i] ?? "");
  else rest.push(a);
}
const need = (k: string): string => {
  const v = own.get(k);
  if (v === undefined || v === "") throw new Error(`--${k} is needed; the flags are at the top of packages/sim/bin/readiness.ts`);
  return v;
};

/** The rows of a file, one for each key: a line cut short by a killed command is left out, and of two of one key the first stands. */
function rowsOf<T>(file: string, key: (row: T) => string): T[] {
  if (!existsSync(file)) return [];
  const rows = new Map<string, T>();
  for (const l of readFileSync(file, "utf8").split("\n")) {
    try {
      const row = JSON.parse(l) as T;
      if (!rows.has(key(row))) rows.set(key(row), row);
    } catch {}
  }
  return [...rows.values()];
}
/** Rows are read together only if they were made alike. */
function alike<T extends Making>(dir: string, rows: readonly T[], keys: readonly (keyof Making)[], as: Making | undefined = rows[0]): readonly T[] {
  for (const k of keys) {
    const other = rows.find((r) => r[k] !== as![k]);
    if (other !== undefined) throw new Error(`${dir} holds rows whose ${k} is "${other[k]}", not "${as![k]}": give another folder`);
  }
  return rows;
}
const runsOf = (dir: string, way: string): RunLine[] => rowsOf<RunLine>(join(dir, `${way}.runs.jsonl`), (r) => `${r.seed}`);
const readyOf = (dir: string, way: string): ReadyLine[] => rowsOf<ReadyLine>(join(dir, `${way}.ready.jsonl`), (r) => `${r.seed}|${r.act}`);
const waysIn = (dir: string): string[] => readdirSync(dir).flatMap((f) => /^(.+)\.runs\.jsonl$/.exec(f)?.[1] ?? []).sort();

if (command === "score") {
  const dir = resolve(need("dir"));
  const samples = Number(need("k"));
  const acts = own.get("acts")?.split(",").map(Number);
  const minutes = Number(own.get("minutes") ?? Infinity);
  const flags = parseFlags(rest);
  const commit = treeBuild(resolve(import.meta.dirname, "../../../.."));
  const plays = rest.filter((_, i) => !["--seeds", "--from", "--runs", "--workers"].some((f) => rest[i] === f || rest[i - 1] === f)).join(" ");
  const wanted = rest.includes("--runs") ? new Set(seedsOf(flags.pool, flags.runs, flags.from)) : null;
  const todo: { readonly way: string; readonly seed: number; readonly act: number; readonly state: string }[] = [];
  for (const way of own.get("ways")?.split(",") ?? waysIn(dir)) {
    const file = join(dir, `${way}.ready.jsonl`);
    const held = holdFile(file);
    if (held !== null) throw new Error(`${file} is being written by another command (process ${held.heldBy})`);
    if (existsSync(file) && !readFileSync(file, "utf8").endsWith("\n")) appendFileSync(file, "\n");
    const had = alike(dir, readyOf(dir, way), ["commit", "plays", "samples"], { commit, plays, samples });
    const done = new Set(had.map((r) => `${r.seed}|${r.act}`));
    for (const { seed, starts } of alike(dir, runsOf(dir, way), ["commit"], { commit, plays, samples })) for (const s of starts) if ((wanted?.has(seed) ?? true) && (acts?.includes(s.act) ?? true) && !done.has(`${seed}|${s.act}`)) todo.push({ way, seed, act: s.act, state: s.state });
  }
  todo.sort((a, b) => a.seed - b.seed || a.act - b.act || (a.way < b.way ? -1 : 1));
  let made = 0;
  const say = (): void => console.log(`${made} of ${todo.length} states scored${made < todo.length ? ": the time was up" : ""}`);
  const clock = Number.isFinite(minutes) ? setTimeout(() => { say(); process.exit(0); }, minutes * 60_000) : undefined;
  const jobs = todo.map((t) => ({ game: flags.game, spec: flags.spec, overrides: flags.overrides, seed: t.seed, state: t.state, pilot: "cheap" as const, samples }));
  await runJobs("readiness", jobs, flags.workers, (i, r) => {
    const { way, seed } = todo[i]!;
    appendFileSync(join(dir, `${way}.ready.jsonl`), `${JSON.stringify({ way, seed, commit, plays, ...r })}\n`);
    made++;
  });
  clearTimeout(clock);
  say();
} else if (command === "judge") {
  const tested = rest.map((a): Tested => {
    const [game = "", at = ""] = a.split(/=(.*)/s);
    const dir = resolve(at);
    const ways = existsSync(dir) ? waysIn(dir) : [];
    const none = ways.filter((way) => runsOf(dir, way).length === 0);
    if (ways.length === none.length) throw new Error(`${a}: no runs there; give GAME=DIR`);
    if (none.length > 0) throw new Error(`${a}: no runs of ${none.join(", ")} there`);
    const runs = ways.flatMap((way) => alike(dir, runsOf(dir, way), ["plays"]));
    const scores = ways.flatMap((way) => readyOf(dir, way));
    const commit = alike(dir, runs, ["commit"])[0]!.commit;
    alike(dir, scores, ["commit", "plays", "samples"], scores[0] && { ...scores[0], commit });
    const scored = new Set(scores.map((r) => `${r.way}|${r.seed}|${r.act}`));
    return {
      game,
      runs: runs.map((r) => ({ way: r.way, seed: r.seed, won: r.result === "won", unscored: r.starts.map((s) => s.act).filter((act) => !scored.has(`${r.way}|${r.seed}|${act}`)) })),
      starts: scores.flatMap((r) => { const loss = lostIn(r, "ready"); return loss === null ? [] : [{ way: r.way, seed: r.seed, act: r.act, loss }]; }),
    };
  });
  if (tested.length === 0) throw new Error("judge needs GAME=DIR, one for each game");
  console.log(sayRuling(tested, need("drafter")));
} else {
  console.error(readFileSync(import.meta.filename, "utf8").split("\n\nimport ")[0]!.replace(/^\/\/ ?/gm, ""));
  process.exitCode = 1;
}
