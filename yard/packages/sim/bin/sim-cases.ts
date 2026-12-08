// pnpm sim:cases: the case bench (src/case-bench.ts). Ordinary cases one at a time, from the boards a preset met them
// on, so a change to a case is read on the decks that really met it, paired, in minutes and not hours.
//
//   pnpm sim:cases --skill expert --runs 300 --seeds dev --harvest boards.json --workers 4
//   pnpm sim:cases --skill expert --boards boards.json --shuffles 4 --case wine_cellar --workers 4
//   pnpm sim:cases --skill expert --boards boards.json --a "" --b "--content enemies.sewer_rat.hp=7" --workers 4
//
// --harvest FILE plays the runs and writes every ordinary case's board (the content overrides given apply to the
// runs). --boards FILE plays each board again on --shuffles shuffles (default 4) and prints the ordinary lines, each
// case against the rulings' lines, and the draw's spread by case; --case keeps named cases, --max N keeps at most N
// boards a case (evenly through the file). With --a and --b, two configurations on the same boards and shuffles, with
// each case's difference B - A and its 95% interval. Other flags are sim:runs's (src/cli.ts).
//
// Elites and the boss (tune-fights, 2026-12-06): --tiers elite,boss with --harvest keeps those tiers' boards instead
// (normal is the default), and --hp N with --boards plays every board again at N HP (an elite taken whole or hurt);
// their cases print HP lost, turns, deaths and the HP going in, beside the rulings' bands.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import type { CaseTier } from "@yard/core";
import type { CaseBoard, CaseReplay, FightRow, RunFlags } from "../src/index.ts";
import { caseLines, chunk, describeSpec, drawSpread, formatCaseLines, meanOf, oneGame, parseFlags, rulingLines, runJobs, seedsOf, splitFlags } from "../src/index.ts";

const argv = process.argv.slice(2);
let harvest: string | null = null;
let boardsFile: string | null = null;
let shuffles = 4;
let only: Set<string> | null = null;
let max = Number.POSITIVE_INFINITY;
let aText: string | null = null;
let bText: string | null = null;
let tiers: CaseTier[] = ["normal"];
let hp: number | undefined;
const shared: string[] = [];
for (let i = 0; i < argv.length; i++) {
  const a = argv[i]!;
  if (a === "--harvest") harvest = argv[++i]!;
  else if (a === "--boards") boardsFile = argv[++i]!;
  else if (a === "--shuffles") shuffles = Math.max(1, Number(argv[++i]));
  else if (a === "--case") only = new Set(argv[++i]!.split(",").filter((x) => x.length > 0));
  else if (a === "--max") max = Math.max(1, Number(argv[++i]));
  else if (a === "--a") aText = argv[++i] ?? "";
  else if (a === "--b") bText = argv[++i] ?? "";
  else if (a === "--tiers") tiers = argv[++i]!.split(",").filter((x): x is CaseTier => x === "normal" || x === "elite" || x === "boss");
  else if (a === "--hp") hp = Math.max(1, Number(argv[++i]));
  else shared.push(a);
}
const base = parseFlags(shared);
// Returns nothing: a callback that returns true stops the pool (pool.ts runJobs), and stderr.write returns true.
const progress = (n: number) => (): void => {
  process.stderr.write(`\r${++done}/${n} jobs`);
};
let done = 0;

if (harvest !== null) {
  const seeds = seedsOf(base.pool, base.runs, base.from);
  const jobs = chunk(seeds, 5).map((s) => ({ game: base.game, spec: base.spec, seeds: s, difficulty: base.difficulty, overrides: base.overrides, tiers }));
  const res = await runJobs("caseHarvest", jobs, Math.max(1, base.workers), progress(jobs.length));
  process.stderr.write("\n");
  const boards: CaseBoard[] = res.flatMap((r) => r ?? []);
  const out = resolve(harvest);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, JSON.stringify({ flags: describeSpec(base), seeds: `${base.pool}[${base.from}..${base.from + base.runs})`, boards }));
  const counts = new Map<string, number>();
  for (const b of boards) counts.set(b.caseId, (counts.get(b.caseId) ?? 0) + 1);
  console.log(`${boards.length} boards from ${describeSpec(base)} on ${base.pool}[${base.from}..${base.from + base.runs}): ${[...counts.entries()].sort((a, b) => b[1] - a[1]).map(([k, n]) => `${k} ${n}`).join(", ")}`);
  console.log(`JSON: ${out}`);
  process.exit(0);
}
if (boardsFile === null) throw new Error("give --harvest FILE or --boards FILE");
if ((aText === null) !== (bText === null)) throw new Error("give both --a and --b, or neither");

const file = JSON.parse(readFileSync(resolve(boardsFile), "utf8")) as { flags: string; seeds: string; boards: CaseBoard[] };
const byCase = new Map<string, CaseBoard[]>();
for (const b of file.boards) if (only === null || only.has(b.caseId)) byCase.set(b.caseId, [...(byCase.get(b.caseId) ?? []), b]);
const kept: CaseBoard[] = [];
for (const list of byCase.values()) {
  const n = Math.min(list.length, max);
  for (let i = 0; i < n; i++) kept.push(list[Math.floor((i * list.length) / n)]!);
}
const arms: RunFlags[] = aText === null ? [base] : [parseFlags([...shared, ...splitFlags(aText)]), parseFlags([...shared, ...splitFlags(bText!)])];
oneGame(arms);
const parts = chunk(kept, 6);
const jobs = parts.flatMap((bs) => arms.map((f) => ({ game: f.game, spec: f.spec, difficulty: f.difficulty, overrides: f.overrides, boards: bs, samples: shuffles, ...(hp === undefined ? {} : { hp }) })));
const t0 = performance.now();
const res = await runJobs("caseReplay", jobs, Math.max(1, base.workers), progress(jobs.length));
process.stderr.write("\n");
const replaysOf = (arm: number): CaseReplay[] => parts.flatMap((_, c) => res[c * arms.length + arm] ?? []);

const f1 = (x: number) => (Number.isNaN(x) ? "-" : x.toFixed(1));
const pc = (x: number) => `${(100 * x).toFixed(0)}%`;
const lost = (f: FightRow) => Math.max(0, f.hpStart - f.hpEnd);
function report(label: string, rs: readonly CaseReplay[]): string[] {
  const fights = rs.flatMap((r) => r.fights);
  const l = rulingLines(fights);
  const out = [`${label}: ${rs.length} boards of ${file.flags} on ${file.seeds}, ${shuffles} shuffles each (${fights.length} fights)${hp === undefined ? "" : `, each at ${hp} HP`}`];
  out.push(...hardLines(fights));
  if (l !== null) {
    out.push(`  ordinary: clean (0-1 HP) ${pc(l.clean)}; HP lost median ${f1(l.hp.median)}, mean ${f1(l.hp.mean)}, P90 ${f1(l.hp.p90)}; 11+ HP ${pc(l.eleven)}; deaths ${l.deaths}; turns median ${f1(l.turnsMedian)}, mean ${f1(l.turnsMean)}; one-turn ${pc(l.oneTurn)}; growth thirds ${l.thirds.map((t) => f1(t.mean)).join(" / ")}`);
    out.push("  the rulings: clean 30-40%, median near 2, mean about 4, P90 near 11, 11+ one in ten, a rare death; turns median 3, mean 3.3-3.7; one-turn at most 5%; the top third pays about half the bottom");
  }
  out.push(...formatCaseLines(caseLines(fights)));
  out.push("  the draw's spread (per board over its shuffles; between: SD of the boards' means):");
  const ids = [...new Set(rs.map((r) => r.caseId))];
  for (const id of ids) {
    const s = drawSpread(rs.filter((r) => r.caseId === id));
    out.push(`    ${id.padEnd(32)} ${String(s.boards).padStart(4)} boards; within SD ${f1(s.within)}, best to worst ${f1(s.range)}; between ${f1(s.between)}; a clean shuffle and a 5+ one ${pc(s.both)}`);
  }
  return out;
}

/** Elite and boss cases against the rulings' bands (act1-rulings: elites 5-6 turns and 10-18 HP, the boss 8-10 and 15-22, for the expert). */
function hardLines(fights: readonly FightRow[]): string[] {
  const hard = fights.filter((f) => f.tier !== "normal");
  if (hard.length === 0) return [];
  const out = ["  elites and the boss (the rulings, for the expert: an elite 5-6 turns and 10-18 HP, the boss 8-10 turns and 15-22 HP):"];
  const q = (xs: readonly number[], p: number) => [...xs].sort((a, b) => a - b)[Math.min(xs.length - 1, Math.floor(p * xs.length))] ?? Number.NaN;
  for (const id of [...new Set(hard.map((f) => f.case))].sort()) {
    const fs = hard.filter((f) => f.case === id);
    const hps = fs.map(lost);
    const turns = fs.map((f) => f.turns);
    const deaths = fs.filter((f) => f.result !== "won").length;
    const m = meanOf(hps);
    out.push(`    ${id.padEnd(30)} ${String(fs.length).padStart(5)} fights; HP in ${f1(meanOf(fs.map((f) => f.hpStart)).mean)}; HP lost ${f1(m.mean)} [${f1(m.lo)}, ${f1(m.hi)}], median ${f1(q(hps, 0.5))}, P90 ${f1(q(hps, 0.9))}; turns median ${f1(q(turns, 0.5))}, mean ${f1(meanOf(turns).mean)}; deaths ${deaths} (${pc(deaths / fs.length)}); no case progress ${pc(meanOf(fs.map((f) => f.idleCaseTurns / Math.max(1, f.turns))).mean)}, a spend lost ${pc(meanOf(fs.map((f) => f.lostTurns / Math.max(1, f.turns))).mean)} of turns`);
  }
  return out;
}

const labels = arms.map((f) => describeSpec(f));
if (arms.length === 1) console.log(report(labels[0]!, replaysOf(0)).join("\n"));
else {
  const [ra, rb] = [replaysOf(0), replaysOf(1)];
  console.log(report(`A ${labels[0]}`, ra).join("\n"));
  console.log("");
  console.log(report(`B ${labels[1]}`, rb).join("\n"));
  console.log("\nPaired by board and shuffle, B - A (HP lost a fight, turns), 95% intervals:");
  const ids = [...new Set(ra.map((r) => r.caseId))];
  const pairOf = (sel: (f: FightRow) => number, id: string | null) => {
    const ds: number[] = [];
    ra.forEach((r, i) => {
      if (id !== null && r.caseId !== id) return;
      const s = rb[i]!;
      r.fights.forEach((f, k) => {
        const g = s.fights[k];
        if (g !== undefined) ds.push(sel(g) - sel(f));
      });
    });
    return meanOf(ds);
  };
  const ci = (m: { mean: number; lo: number; hi: number }) => `${m.mean >= 0 ? "+" : ""}${f1(m.mean)} [${f1(m.lo)}, ${f1(m.hi)}]`;
  for (const id of [null, ...ids]) console.log(`  ${(id ?? "all").padEnd(32)} HP ${ci(pairOf(lost, id))}; turns ${ci(pairOf((f) => f.turns, id))}`);
}
const wall = (performance.now() - t0) / 1000;
console.log(`\nwall ${wall.toFixed(1)} s`);
if (base.out !== null) {
  const out = resolve(base.out);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, JSON.stringify({ labels, boards: boardsFile, shuffles, replays: arms.map((_, i) => replaysOf(i)) }));
  console.log(`JSON: ${out}`);
}
