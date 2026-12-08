// Forced-in and forced-out arms per card (bible part 3 section 4, Tier 1: "the
// win change when the card is forced in or forced out on paired seeds"). The
// base configuration, then for each card one arm that always takes it when
// offered (--prefer) and one that never does (--omit), all on the same seeds.
//
//   node packages/sim/bin/card-arms.ts --cards a,b,c [--runs 500] [--seeds dev] [--workers N] [--out PATH] [base flags of sim:runs]

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { chunk, describeSpec, mergeStats, newStats, parseFlags, runPool, seedsOf, summarise } from "../src/index.ts";
import type { AbSummary, BotSpec, RunRow, Stats, Task } from "../src/index.ts";

const argv = process.argv.slice(2);
let cards: string[] = [];
const rest: string[] = [];
for (let i = 0; i < argv.length; i++) {
  if (argv[i] === "--cards") cards = (argv[++i] ?? "").split(",").filter((c) => c.length > 0);
  else rest.push(argv[i]!);
}
if (cards.length === 0) throw new Error("--cards a,b,c is required");
const flags = parseFlags(rest);
const seeds = seedsOf(flags.pool, flags.runs, flags.from);
const base = flags.spec;
const arms: { readonly label: string; readonly spec: BotSpec }[] = [
  { label: "base", spec: base },
  ...cards.flatMap((c) => [
    { label: `prefer ${c}`, spec: { ...base, prefer: [...(base.prefer ?? []), c] } },
    { label: `omit ${c}`, spec: { ...base, omit: [...(base.omit ?? []), c] } },
  ]),
];
const chunks = chunk(seeds, flags.taskSize);
const tasks: Task[] = arms.flatMap((arm) => chunks.map((s) => ({ game: flags.game, spec: arm.spec, seeds: s, difficulty: flags.difficulty, overrides: flags.overrides })));
const t0 = performance.now();
let done = 0;
const results = await runPool(tasks, flags.workers, () => {
  done++;
  process.stderr.write(`\r${done}/${tasks.length} tasks`);
});
process.stderr.write("\n");
const rowsOf = (a: number): RunRow[] => results.slice(a * chunks.length, (a + 1) * chunks.length).flatMap((r) => r?.rows ?? []);
const statsOf = (a: number): Stats[] => results.slice(a * chunks.length, (a + 1) * chunks.length).flatMap((r) => (r === undefined ? [] : [r.stats]));
const baseRows = rowsOf(0);
const won = (rows: readonly RunRow[]) => rows.filter((r) => r.result === "won").length;
const pc = (x: number) => `${(100 * x).toFixed(1)}`;
const offers = (a: number, card: string) => statsOf(a).reduce((n, s) => n + (s.cards[card]?.offered ?? 0), 0);
const picks = (a: number, card: string) => statsOf(a).reduce((n, s) => n + (s.cards[card]?.picked ?? 0) + (s.cards[card]?.bought ?? 0), 0);

const baseStats = newStats();
for (const s of statsOf(0)) mergeStats(baseStats, s);
const t = baseStats.turns;
const share = (n: number) => `${pc(n / Math.max(1, t.turns))}%`;
console.log(`base: ${describeSpec({ spec: base, overrides: flags.overrides, difficulty: flags.difficulty, gameId: flags.gameId })} on ${flags.pool}[${flags.from}..${flags.from + seeds.length}): won ${won(baseRows)}/${baseRows.length} (${pc(won(baseRows) / baseRows.length)}%)`);
console.log(`base turns: ${t.turns}; forced ${share(t.forced)}, clear ${share(t.clear)}, close ${share(t.close)}, trap ${share(t.trap)}`);
console.log("card                         base picks  forced in: win B-A [95% CI] (B-only/A-only), HP as the boss starts B-A [CI]   forced out: the same");
const out: Record<string, { prefer: AbSummary; omit: AbSummary; basePicked: number; baseOffered: number }> = {};
cards.forEach((card, i) => {
  const prefer = summarise(baseRows, rowsOf(1 + 2 * i));
  const omit = summarise(baseRows, rowsOf(2 + 2 * i));
  out[card] = { prefer, omit, basePicked: picks(0, card), baseOffered: offers(0, card) };
  const cell = (s: AbSummary) => `${pc(s.winDiff).padStart(5)} [${pc(s.winLo)}, ${pc(s.winHi)}] (${s.bOnly}/${s.aOnly}), boss HP ${s.bossDiff.toFixed(1)} [${s.bossLo.toFixed(1)}, ${s.bossHi.toFixed(1)}]`;
  console.log(`${card.padEnd(28)} ${String(picks(0, card)).padStart(4)}/${String(offers(0, card)).padEnd(4)}  ${cell(prefer).padEnd(60)} ${cell(omit)}`);
});
console.log(`wall ${((performance.now() - t0) / 1000).toFixed(0)} s`);
const file = resolve(flags.out ?? "packages/sim/out/card-arms.json");
mkdirSync(dirname(file), { recursive: true });
writeFileSync(file, JSON.stringify({ base: describeSpec({ spec: base, overrides: flags.overrides, difficulty: flags.difficulty }), seeds: [flags.pool, flags.from, seeds.length], baseTurns: { ...t, gaps: undefined, greedyGaps: undefined }, cards: out }, null, 1));
console.log(`JSON: ${file}`);
