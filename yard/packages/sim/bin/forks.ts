// The fork matrix: bible part 1 section 9's forks 1, 2, 3, 4, 6, 7 and 8 on
// the game as it stands (src/fork-matrix.ts, src/fork-meter.ts). Every arm
// plays the same dev seeds under T2 and the middle of the skill dial, and
// under the five archetype-forced decks where the fork is per archetype. Arms
// that look better than the default on dev are played again with the default
// on the confirm pool. The frozen pool is never used. Forks 9 and 10 are
// bin/forks-search.ts.
//
//   pnpm sim:forks [--runs 200] [--confirm-runs N] [--forks 1,2,3,4,6,7,8] [--workers N] [--task-size 20] [--no-confirm] [--fresh] [--cached] [--game ID]
//
// --cached builds the tables from the cached configurations alone, from
// whatever source they were played with, playing nothing and writing nothing,
// so a long run's finished forks can be read while it goes on. With
// --cached --write it writes the tables, naming every source stamp used.
//
// Writes packages/sim/out/forks/dev-<runs>.md, confirm-<runs>.md and
// summary-<runs>.json (with -f<forks> when only some forks run); another --game than the first writes to
// out/forks-<id>/. The forks are the first game's bible's: an arm that names what another game's content lacks fails. Each
// configuration's runs are kept under out/forks/raw/ keyed by a hash of the
// engine, mechanics, content and sim sources, so a rerun after a crash plays
// only what is missing, and a rerun after any source change plays everything.

import { createHash } from "node:crypto";
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { basename, dirname, join } from "node:path";
import { fileURLToPath } from "node:url";
import { DEFAULT_GAME, contentHash, gameArg } from "@yard/core";
import { pathIn } from "../../core/node/manifest.ts";
import type { ForkConfig, ForkDef, ForkRow, ForkTable, PoolName, Task } from "../src/index.ts";
import { FORKS, betterArms, chunk, configsOf, criteriaTable, defaultWorkers, forkTableOf, gameRefOf, loadGame, manifestOf, overridesOf, runJobs, seedsOf, specOf } from "../src/index.ts";

const argv = process.argv.slice(2);
const manifest = manifestOf(gameArg(argv));
const game = gameRefOf(manifest);
const here = dirname(fileURLToPath(import.meta.url));
const OUT = join(here, manifest.id === DEFAULT_GAME ? "../out/forks" : `../out/forks-${manifest.id}`);
const PACKAGES = join(here, "../..");

let runs = 200;
let confirmRuns: number | null = null;
let forkNs: number[] = FORKS.map((f) => f.n);
let workers = defaultWorkers();
let taskSize = 20;
let confirm = true;
let fresh = false;
let cachedOnly = false;
let writeCached = false;
for (let i = 0; i < argv.length; i++) {
  const flag = argv[i]!;
  const next = (): string => {
    const v = argv[++i];
    if (v === undefined) throw new Error(`${flag} needs a value`);
    return v;
  };
  const whole = (v: string): number => {
    const n = Number(v);
    if (!Number.isInteger(n) || n <= 0) throw new Error(`${flag} needs a whole number, got ${v}`);
    return n;
  };
  if (flag === "--runs") runs = whole(next());
  else if (flag === "--confirm-runs") confirmRuns = whole(next());
  else if (flag === "--forks") forkNs = next().split(",").map(Number);
  else if (flag === "--workers") workers = whole(next());
  else if (flag === "--task-size") taskSize = whole(next());
  else if (flag === "--no-confirm") confirm = false;
  else if (flag === "--fresh") fresh = true;
  else if (flag === "--cached") cachedOnly = true;
  else if (flag === "--write") writeCached = true;
  else if (flag === "--game") next();
  else throw new Error(`unknown flag ${flag}`);
}
const forks: ForkDef[] = forkNs.map((n) => {
  const f = FORKS.find((x) => x.n === n);
  if (f === undefined) throw new Error(`no fork ${n}; the matrix holds ${FORKS.map((x) => x.n).join(", ")}`);
  return f;
});

/** A hash of every source a result depends on, so a cached configuration is reused only by the same code and content. */
function sourceHash(): string {
  const h = createHash("sha1");
  // The game's content in its package's place: its module's folder, named by the package's folder.
  const pack = dirname(pathIn(manifest, manifest.pack.module));
  const roots: readonly (readonly [string, string])[] = [["core", join(PACKAGES, "core/src")], ["mechanics", join(PACKAGES, "mechanics/src")], [basename(dirname(pack)), pack], ["sim", join(PACKAGES, "sim/src")]];
  for (const [pkg, root] of roots) {
    // The tables (fork-matrix.ts) read the rows and never change them.
    const files = (readdirSync(root, { recursive: true }) as string[]).filter((f) => f.endsWith(".ts") && !(pkg === "sim" && f === "fork-matrix.ts")).sort();
    for (const f of files) h.update(`${pkg}/${f}\n`).update(readFileSync(join(root, f)));
  }
  return h.digest("hex").slice(0, 12);
}

const base = await loadGame(game);
const stamp = `${sourceHash()}-${contentHash(base.content).slice(0, 12)}`;

/** The source stamps of the results the last `play` returned. */
const stamps = new Set<string>();

type Cached = { readonly stamp: string; readonly key: string; readonly task: string; readonly seeds: readonly number[]; readonly rows: ForkRow[] };

/** What a configuration plays, so a cached result is reused only for the same arm, spec and overrides. */
const taskOf = (c: ForkConfig): string => JSON.stringify({ spec: specOf(c), overrides: overridesOf(c.arm, base.content) });

function cachePath(pool: PoolName, n: number, key: string): string {
  return join(OUT, "raw", `${pool}-${n}`, `${key.replaceAll("|", "__").replaceAll("+", "_")}.json`);
}

/** Plays every configuration that has no cached result for these seeds and this source, and returns all of them. */
async function play(configs: readonly ForkConfig[], pool: PoolName, n: number): Promise<Map<string, ForkRow[]>> {
  const seeds = seedsOf(pool, n);
  const out = new Map<string, ForkRow[]>();
  stamps.clear();
  const todo: ForkConfig[] = [];
  for (const c of configs) {
    const file = cachePath(pool, n, c.key);
    if (!fresh && existsSync(file)) {
      const cached = JSON.parse(readFileSync(file, "utf8")) as Cached;
      if ((cachedOnly || cached.stamp === stamp) && cached.key === c.key && cached.task === taskOf(c) && cached.seeds.length === seeds.length && cached.seeds.every((s, i) => s === seeds[i])) {
        out.set(c.key, cached.rows);
        stamps.add(cached.stamp);
        continue;
      }
    }
    todo.push(c);
  }
  const chunks = chunk(seeds, taskSize);
  const tasks: Task[] = todo.flatMap((c) => chunks.map((s) => ({ game, spec: specOf(c), seeds: s, difficulty: "regular" as const, overrides: overridesOf(c.arm, base.content) })));
  process.stderr.write(`${pool}: ${configs.length} configurations, ${configs.length - todo.length} cached, ${todo.length} to play (${tasks.length} tasks of ${taskSize} runs) on ${workers} workers\n`);
  if (tasks.length === 0 || cachedOnly) return out;
  const parts = new Map<string, (ForkRow[] | undefined)[]>();
  const t0 = performance.now();
  let done = 0;
  await runJobs("forkArms", tasks, workers, (index, r) => {
    const c = todo[Math.floor(index / chunks.length)]!;
    const got = parts.get(c.key) ?? new Array<ForkRow[] | undefined>(chunks.length).fill(undefined);
    got[index % chunks.length] = r.rows;
    parts.set(c.key, got);
    if (got.every((x) => x !== undefined)) {
      const rows = got.flatMap((x) => x!);
      out.set(c.key, rows);
      stamps.add(stamp);
      const file = cachePath(pool, n, c.key);
      mkdirSync(dirname(file), { recursive: true });
      writeFileSync(file, JSON.stringify({ stamp, key: c.key, task: taskOf(c), seeds, rows } satisfies Cached));
    }
    done++;
    const s = (performance.now() - t0) / 1000;
    process.stderr.write(`\r${pool}: ${done}/${tasks.length} tasks, ${s.toFixed(0)} s, about ${((s / done) * (tasks.length - done) / 60).toFixed(0)} min left   `);
  });
  process.stderr.write("\n");
  return out;
}

type Report = { readonly fork: number; readonly title: string; readonly table: ForkTable; readonly better: string[] };

function report(results: Map<string, ForkRow[]>, pool: PoolName, n: number, which: readonly ForkDef[]): { markdown: string; reports: Report[] } {
  const res = (c: ForkConfig) => results.get(c.key);
  const reports = which.map((f) => {
    const table = forkTableOf(f, res);
    return { fork: f.n, title: f.title, table, better: betterArms(table, f) };
  });
  const md = [
    `# Fork matrix on ${pool}[0..${n}) (source ${[...stamps].join(", ") || stamp})`,
    "",
    `Generated by \`pnpm sim:forks\`. Every interval is 95%. Policies: T2, and T2 fallible at epsilon 10 (the middle of the skill dial). Act 1, Regular.`,
    "",
    ...reports.flatMap((r) => {
      const f = which.find((x) => x.n === r.fork)!;
      return [r.table.markdown, "", "**Thresholds**", "", criteriaTable(r.table, f), "", `Arms that look better than the default: ${r.better.length === 0 ? "none" : r.better.join(", ")}.`, ""];
    }),
  ].join("\n");
  return { markdown: md, reports };
}

function totals(results: Map<string, ForkRow[]>): Record<string, { runs: number; won: number; c: Record<string, number> }> {
  const out: Record<string, { runs: number; won: number; c: Record<string, number> }> = {};
  for (const [key, rows] of results) {
    const c: Record<string, number> = {};
    for (const r of rows) for (const [k, v] of Object.entries(r.c)) c[k] = (c[k] ?? 0) + v;
    out[key] = { runs: rows.length, won: rows.filter((r) => r.result === "won").length, c };
  }
  return out;
}

const t0 = performance.now();
mkdirSync(OUT, { recursive: true });
const dev = await play(configsOf(forks), "dev", runs);
const devReport = report(dev, "dev", runs, forks);
const suffix = forks.length === FORKS.length ? "" : `-f${forks.map((f) => f.n).join("")}`;
const write = (name: string, text: string) => {
  if (!cachedOnly || writeCached) writeFileSync(join(OUT, name), text);
};
write(`dev-${runs}${suffix}.md`, devReport.markdown);
console.log(devReport.markdown);

const summary: Record<string, unknown> = {
  stamp,
  dev: { runs, forks: devReport.reports.map((r) => ({ fork: r.fork, criteria: r.table.criteria, winDiff: r.table.winDiff, better: r.better })), totals: totals(dev) },
};
const toConfirm = devReport.reports.filter((r) => r.better.length > 0);
if (confirm && toConfirm.length > 0) {
  const n = confirmRuns ?? runs;
  const which = toConfirm.map((r) => {
    const f = forks.find((x) => x.n === r.fork)!;
    return { ...f, arms: f.arms.filter((a, i) => i === 0 || r.better.includes(a.arm.id)) };
  });
  const conf = await play(configsOf(which), "confirm", n);
  const confReport = report(conf, "confirm", n, which);
  write(`confirm-${n}${suffix}.md`, confReport.markdown);
  console.log(confReport.markdown);
  summary["confirm"] = { runs: n, forks: confReport.reports.map((r) => ({ fork: r.fork, criteria: r.table.criteria, winDiff: r.table.winDiff, better: r.better })), totals: totals(conf) };
}
write(`summary-${runs}${suffix}.json`, JSON.stringify(summary, null, 1));
console.log(`wall ${((performance.now() - t0) / 60000).toFixed(1)} min; tables in ${OUT}`);
