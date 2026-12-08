// The shipped expert on the anchor (BUILD.md E2): the `expert` preset with its weights as they were at 17a6f39b
// (players/expert-shipped.json), on Hard, over three acts, read against what was measured on that build
// (harness/fixtures/index.json): its wins and its reach through Act 1, each with Wilson's 95% interval.
//
//   node packages/content-anchor/bin/baseline.ts [--seeds dev:0:120,confirm:0:100] [--workers 2] [--out FILE]
//
// --seeds    pool:from:count ranges; the default is the seeds measured on the build (220).
// --workers  threads (default 2: this is a measurement, and other runs may be measuring too).
// --out      the run rows as JSON lines (default out/baseline.jsonl). A seed already in it is not played again, so
//            a stopped reading continues where it stopped; each row carries the commit it was played at.
//
// Exits 0 when both shares fall inside the build's intervals, 2 when one does not.

import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";
import type { BotSpec, GameRef, PoolName, Task } from "@yard/sim";
import { LEAF_AT_THE_TAG, NO_OVERRIDES, chunk, gitCommit, isPoolName, runPool, seedsOf } from "@yard/sim";
import type { Measured, Run } from "./read.ts";
import { compare, formatLine, tally } from "./read.ts";

const here = (p: string) => fileURLToPath(new URL(p, import.meta.url));
const PLAYER = here("../players/expert-shipped.json");
const INDEX = here("../../../harness/fixtures/index.json");

/** The anchor, by file: the sim's workers load a game by module, and the sim does not depend on this package. */
export const ANCHOR: GameRef = { module: pathToFileURL(here("../src/index.ts")).href, export: "anchor" };

type Range = { readonly pool: PoolName; readonly from: number; readonly runs: number };
type Shipped = { readonly bot: "t2"; readonly t2: NonNullable<BotSpec["t2"]>; readonly eval: Readonly<Record<string, number>> };
type MeasuredPart = { readonly seeds: Range; readonly won: number; readonly throughAct1: number; readonly at: string };
type Row = Run & { readonly pool: PoolName; readonly day: number; readonly encounters: number; readonly seconds: number; readonly commit: string | null };

/**
 * The shipped expert as a bot: its search numbers, every leaf weight, and its run policy table (the same file). The file
 * names the tag's leaf weights; a weight added since is read at the value that turns its change off (LEAF_AT_THE_TAG).
 */
export function shippedSpec(): BotSpec {
  const s = (JSON.parse(readFileSync(PLAYER, "utf8")) as { shipped: Shipped }).shipped;
  return { bot: s.bot, t2: s.t2, eval: { ...LEAF_AT_THE_TAG, ...s.eval }, policy: PLAYER };
}

/** What was measured on the build, by seed range, from the fixture index. */
export function measuredParts(): readonly MeasuredPart[] {
  const index = JSON.parse(readFileSync(INDEX, "utf8")) as { fixtures: { id: string; proof: { measured: MeasuredPart[] } }[] };
  const anchor = index.fixtures.find((f) => f.id === "anchor");
  if (anchor === undefined) throw new Error(`${INDEX} has no anchor fixture`);
  return anchor.proof.measured;
}

function parseRanges(text: string): Range[] {
  return text.split(",").map((part) => {
    const [pool, from, runs] = part.split(":");
    if (pool === undefined || !isPoolName(pool) || from === undefined || runs === undefined) throw new Error(`--seeds wants pool:from:count, got "${part}"`);
    return { pool, from: Number(from), runs: Number(runs) };
  });
}

async function main(argv: readonly string[]): Promise<void> {
  let ranges: Range[] = measuredParts().map((m) => m.seeds);
  let workers = 2;
  let out = here("../out/baseline.jsonl");
  for (let i = 0; i < argv.length; i++) {
    const flag = argv[i];
    const next = () => {
      const v = argv[++i];
      if (v === undefined) throw new Error(`${flag} needs a value`);
      return v;
    };
    if (flag === "--seeds") ranges = parseRanges(next());
    else if (flag === "--workers") workers = Math.max(1, Number(next()));
    else if (flag === "--out") out = resolve(next());
    else throw new Error(`unknown flag ${flag}`);
  }
  await run(ranges, workers, out);
}

async function run(ranges: readonly Range[], workers: number, out: string): Promise<void> {
  const wanted = ranges.flatMap((r) => seedsOf(r.pool, r.runs, r.from).map((seed) => ({ seed, pool: r.pool })));
  const have = new Map<number, Row>();
  if (existsSync(out)) for (const line of readFileSync(out, "utf8").split("\n")) if (line.trim() !== "") {
    const row = JSON.parse(line) as Row;
    have.set(row.seed, row);
  }
  const todo = wanted.filter((w) => !have.has(w.seed));
  const poolOf = new Map(wanted.map((w) => [w.seed, w.pool]));
  const commit = gitCommit();
  const spec = shippedSpec();
  const tasks: Task[] = chunk(todo.map((w) => w.seed), 5).map((seeds) => ({ game: ANCHOR, spec, seeds, difficulty: "hard", overrides: NO_OVERRIDES }));
  console.log(`anchor ${ANCHOR.module}: the shipped expert on Hard over three acts; ${wanted.length} seeds, ${have.size === 0 ? "none" : wanted.length - todo.length} already in ${out}; ${tasks.length} tasks on ${workers} threads at ${commit ?? "an unknown commit"}`);
  mkdirSync(dirname(out), { recursive: true });
  const t0 = performance.now();
  let done = 0;
  await runPool(tasks, workers, (_, r) => {
    const rows = r.rows.map((x): Row => ({ seed: x.seed, pool: poolOf.get(x.seed)!, result: x.result, act: x.act, day: x.day, encounters: x.encounters, seconds: Math.round(x.seconds * 100) / 100, commit }));
    appendFileSync(out, rows.map((x) => JSON.stringify(x) + "\n").join(""));
    for (const x of rows) have.set(x.seed, x);
    done++;
    process.stderr.write(`\r${done}/${tasks.length} tasks, ${((performance.now() - t0) / 1000).toFixed(0)} s`);
  });
  if (tasks.length > 0) process.stderr.write("\n");

  const rows = wanted.map((w) => have.get(w.seed)!);
  for (const r of ranges) {
    const part = rows.filter((x) => x.pool === r.pool && seedsOf(r.pool, r.runs, r.from).includes(x.seed));
    const t = tally(part);
    console.log(`${r.pool}[${r.from}..${r.from + r.runs}): won ${t.won} of ${t.runs}; ended in Acts 1, 2, 3: ${t.endedIn.join(", ")}; through Act 1 ${t.throughAct1}${t.capped > 0 ? `; capped ${t.capped}` : ""}`);
  }
  const parts = measuredParts();
  const then: Measured = { runs: parts.reduce((s, m) => s + m.seeds.runs, 0), won: parts.reduce((s, m) => s + m.won, 0), throughAct1: parts.reduce((s, m) => s + m.throughAct1, 0) };
  const lines = compare(tally(rows), then);
  console.log(`\nAgainst the build (${then.runs} runs, ${parts.map((m) => `${m.seeds.pool}[${m.seeds.from}..${m.seeds.from + m.seeds.runs}) at ${m.at}`).join(", ")}):`);
  for (const l of lines) console.log(formatLine(l));
  const commits = [...new Set(rows.map((x) => x.commit))];
  console.log(`played at ${commits.join(", ")}; ${(rows.reduce((s, x) => s + x.seconds, 0) / rows.length).toFixed(2)} s a run a thread`);
  process.exitCode = lines.every((l) => l.inside) ? 0 : 2;
}

if (import.meta.main) await main(process.argv.slice(2));
