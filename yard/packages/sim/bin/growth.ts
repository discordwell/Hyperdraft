// Whether the measuring player uses the run's growth as a person does (WHY.md ask 2; src/growth.ts): its runs beside a
// person's recorded runs of the same game and difficulty, how often each wins and how much of the growth each uses.
//
//   pnpm sim:growth --game delve --skill expert --hard --runs 200 --seeds dev --workers 2 [--people DIR] [--out FILE]
//   pnpm sim:growth --game delve --hard --rows FILE [--people DIR]       (a sim:runs or sim:cause JSON with rows)
//
// --people defaults to playtests/runlogs; only a person's runs of the build the player is read on (its content hash) are
// read, and the rest are counted. Every other flag is sim:runs's (src/cli.ts). Exits 0 whatever the verdict.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import type { RunRow } from "../src/index.ts";
import { contentHash } from "@yard/core";
import { NO_GROWTH, describeSpec, growthSide, judgeGrowth, loadGame, parseFlags, peopleRuns, playRuns, seedsOf } from "../src/index.ts";

const argv = process.argv.slice(2);
const own = new Map<string, string>();
const rest: string[] = [];
for (let i = 0; i < argv.length; i++) {
  const f = argv[i]!;
  if (f === "--people" || f === "--rows") {
    const v = argv[++i];
    if (v === undefined) throw new Error(`${f} needs a value`);
    own.set(f, v);
  } else rest.push(f);
}
const flags = parseFlags(rest);
const YARD = resolve(fileURLToPath(new URL("../../..", import.meta.url)));
const people = resolve(own.get("--people") ?? `${YARD}/playtests/runlogs`);
const who = `${describeSpec(flags)}`;

let rows: RunRow[];
const from = own.get("--rows");
if (from !== undefined) {
  const j = JSON.parse(readFileSync(resolve(from), "utf8")) as { rows?: RunRow[] | { base: RunRow[] } };
  rows = Array.isArray(j.rows) ? j.rows : (j.rows?.base ?? []);
} else {
  const seeds = seedsOf(flags.pool, flags.runs, flags.from);
  rows = await playRuns({ game: flags.game, gameId: flags.gameId, spec: flags.spec, seeds, difficulty: flags.difficulty, overrides: flags.overrides, arm: who }, flags.spec, flags.workers);
}
const player = growthSide(who, rows.map((r) => ({ result: r.result, growth: r.growth ?? NO_GROWTH })));
// Only a person's runs of the build the player is read on: a run of another build is of another game.
const build = contentHash((await loadGame(flags.game)).content);
const theirs = peopleRuns(people, flags.gameId, flags.difficulty, build);
const read = { ...judgeGrowth(flags.gameId, flags.difficulty, player, theirs.length === 0 ? null : growthSide("a person", theirs)), build, otherBuilds: theirs.other ?? 0 };
const side = (s: typeof player) => `${s.who}: ${s.won} of ${s.runs} won (${(100 * s.rate).toFixed(1)}%); growth a run ${s.acts.toFixed(1)} (${Object.entries(s.use).map(([k, v]) => `${k} ${v.toFixed(1)}`).join(", ")})`;
console.log(`growth-use on ${read.game}, ${read.difficulty}`);
console.log(`  ${side(read.player)}`);
console.log(`  ${read.people === null ? `no person's runs of this build (${build}) in ${people}` : side(read.people)}; ${read.otherBuilds} of other builds left out`);
console.log(`  verdict: ${read.verdict}${read.reasons.map((x) => `\n    ${x}`).join("")}`);
if (flags.out !== null) {
  const out = resolve(flags.out);
  mkdirSync(dirname(out), { recursive: true });
  writeFileSync(out, `${JSON.stringify(read, null, 1)}\n`);
  console.log(`JSON: ${out}`);
}
