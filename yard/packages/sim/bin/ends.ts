// Whether every fight ends (packages/sim/src/fight-ends.ts): the strongest player's whole runs, and every fight of them
// past the game's own far-out fence or cut at the cap, played again from its start by a player five times as wide.
//
//   pnpm sim:ends --game beast --hard --runs 200 --seeds dev --workers 2 [--width 5] [--cap 100] [--out FILE] [--runs-out]
//                 [--recorded FILE] [--first N]
//
// --recorded FILE: a JSON list of runs people and lookers played (fight-ends.ts `RecordedRun`: run logs, and walks a
// looker named by its player and seed), each read for its long fights against the same fence (`readRecorded`), and a
// run that stops inside a fight played on from where it stops (soft-lock.ts). A log the game's own client wrote names
// the game by its manifest id, which is read as the game's.
//
// --first N: the first-time player's N whole runs on the same seeds' pool (soft-lock.ts `firstTimerTraps`): every fight
// it does not win is played on from its second turn by the strongest player and the wider one.
//
// Every other flag is sim:runs's (src/cli.ts): the player's spec, the seeds, the difficulty. Writes the reading as JSON,
// stamped with the content hash it was read on (each run's fights beside it with --runs-out), and prints each long fight
// with its seed, whose it is and why. Exits 0 whatever the verdict: a check reads the JSON.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { contentHash } from "@yard/core";
import type { RecordedRun } from "../src/index.ts";
import { FIGHT_ENDS_WIDTH, STALL_TURNS, describeSpec, firstTimerTraps, loadGame, makeBot, parseFlags, readFightEnds, readRecorded, seedsOf, widerSpec } from "../src/index.ts";

import { wholeRuns } from "./made-whole.ts";
const argv = process.argv.slice(2);
const own = new Map<string, string>();
const rest: string[] = [];
for (let i = 0; i < argv.length; i++) {
  const f = argv[i]!;
  if (f === "--width" || f === "--cap" || f === "--recorded" || f === "--first") {
    const v = argv[++i];
    if (v === undefined) throw new Error(`${f} needs a value`);
    own.set(f, v);
  } else if (f === "--runs-out" || f === "--full") own.set(f, "1");
  else rest.push(f);
}
const flags = parseFlags(rest);
const num = (f: string, d: number): number => {
  const v = own.get(f);
  if (v === undefined) return d;
  const n = Number(v);
  if (!Number.isInteger(n) || n < 1) throw new Error(`${f} needs a whole number of 1 or more`);
  return n;
};
const width = num("--width", FIGHT_ENDS_WIDTH);
const cap = num("--cap", STALL_TURNS);
const seeds = seedsOf(flags.pool, flags.runs, flags.from);
const arm = `${describeSpec(flags)}, ${flags.difficulty}, ${flags.pool} seeds ${flags.from} to ${flags.from + flags.runs - 1}`;

const t0 = performance.now();
const r = await readFightEnds({ game: flags.game, gameId: flags.gameId, spec: flags.spec, seeds, difficulty: flags.difficulty, overrides: flags.overrides, arm }, { workers: flags.workers, width, cap });
const recordedFile = own.get("--recorded");
const recorded = recordedFile === undefined ? undefined : readRecorded(await loadGame(flags.game), JSON.parse(readFileSync(recordedFile, "utf8")) as RecordedRun[], flags.spec, r.fence, width, cap, [flags.gameId]);
const firstRuns = own.get("--first") === undefined ? 0 : num("--first", 1);
const firstGame = firstRuns === 0 ? null : await loadGame(flags.game);
const first = firstGame === null ? undefined : firstTimerTraps(firstGame, makeBot(firstGame, { bot: "first" }), makeBot(firstGame, flags.spec), makeBot(firstGame, widerSpec(flags.spec, width)), seedsOf(flags.pool, firstRuns, flags.from), flags.difficulty, cap, width);
const wall = (performance.now() - t0) / 1000;
const { runs, ...read } = r;
const reading = { ...read, ...(recorded === undefined ? {} : { recorded }), ...(first === undefined ? {} : { first }) };
const f = reading.fence;
console.log(`fight-ends on ${reading.game}: ${arm}`);
console.log(`  ${reading.fights} fights; the ${f.from} ones end by turn ${f.median} (median), quartiles ${f.q1} and ${f.q3}; far beyond is past turn ${f.far}; cut at ${f.cap}`);
console.log(`  ${reading.long.length} past it or cut: ${reading.long.filter((l) => l.fault === "game").length} cannot end, ${reading.long.filter((l) => l.fault === "slow").length} end slowly, ${reading.long.filter((l) => l.fault === "player").length} the player's`);
for (const l of reading.long.slice(0, 10)) console.log(`    [${l.fault}] ${l.says}`);
if (recorded !== undefined) {
  console.log(`  recorded runs: ${recorded.runs.length} (${recorded.runs.filter((x) => x.unread !== undefined).length} not read), ${recorded.long.length} long fights: ${recorded.long.filter((l) => l.fault === "game").length} cannot end`);
  for (const x of recorded.runs.filter((y) => y.unread !== undefined).slice(0, 10)) console.log(`    not read: ${x.run}: ${x.unread}`);
  for (const l of recorded.long.slice(0, 10)) console.log(`    [${l.fault}] ${l.says}`);
}
if (first !== undefined) {
  console.log(`  the first-time player: ${first.runs} runs, ${first.fights} fights, ${first.traps.length} not won, played on from its second turn: ${first.traps.filter((t) => t.fault === "soft-lock").length} soft locks`);
  for (const t of first.traps.filter((x) => x.fault === "soft-lock").slice(0, 10)) console.log(`    [soft lock] ${t.says}`);
}
for (const t of (recorded?.left ?? []).slice(0, 10)) console.log(`  where a recorded run stops: [${t.fault}] ${t.says}`);
console.log(`  verdict: ${reading.verdict}`);
console.log(`  wall ${wall.toFixed(0)} s`);
if (flags.out !== null) {
  const out = resolve(flags.out);
  mkdirSync(dirname(out), { recursive: true });
  const stamped = { ...reading, contentHash: contentHash((await loadGame(flags.game)).content), making: wholeRuns("sim:ends", own.has("--full")) };
  writeFileSync(out, `${JSON.stringify(own.has("--runs-out") ? { ...stamped, runs } : stamped, null, 1)}\n`);
  console.log(`JSON: ${out}`);
}
