// Whether a measure's player is the cause of what it read (ledger LN86, LN90): the arm played by its player, each turn
// it searched read again by a search several times as wide, and the arm played again by that wider player, paired by
// seed (packages/sim/src/player-cause.ts).
//
//   pnpm sim:cause --game delve --skill expert --hard --runs 200 --seeds dev --workers 2 [--width 5] [--margin 1]
//       [--turn-share 0.02] [--headline runs|fights] [--every N] [--out FILE] [--progress FILE]
//
// --every N reads one turn in N again (the first game's turns have plays, and a search five times as wide a turn
// costs minutes a run there).
//
// Every other flag is sim:runs's (src/cli.ts). Writes the reading as JSON (the rows beside it with --rows) and prints
// its verdict. Exits 0 whatever the verdict: a check reads the JSON. Where it is while it runs: FILE with
// .progress.json (or --progress; src/progress.ts); a chunk stuck far past its fellows ends it with exit 3.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";
import { contentHash } from "@yard/core";
import { ChunkStuck, PLAYER_CAUSE_LIMITS, ProgressFile, describeSpec, loadGame, parseFlags, progressPath, readRunsCause, seedsOf } from "../src/index.ts";
import type { PlayerCauseLimits, RunsHeadline } from "../src/index.ts";

import { wholeRuns } from "./made-whole.ts";
const argv = process.argv.slice(2);
const own = new Map<string, string>();
const rest: string[] = [];
for (let i = 0; i < argv.length; i++) {
  const f = argv[i]!;
  if (["--width", "--margin", "--turn-share", "--headline", "--every", "--summary", "--progress"].includes(f)) {
    const v = argv[++i];
    if (v === undefined) throw new Error(`${f} needs a value`);
    own.set(f, v);
  } else if (f === "--rows" || f === "--full") own.set(f, "1");
  else rest.push(f);
}
const flags = parseFlags(rest);
const num = (f: string, d: number): number => {
  const v = own.get(f);
  if (v === undefined) return d;
  const n = Number(v);
  if (!Number.isFinite(n) || n < 0) throw new Error(`${f} needs a number of 0 or more`);
  return n;
};
const limits: PlayerCauseLimits = { width: num("--width", PLAYER_CAUSE_LIMITS.width), margin: num("--margin", PLAYER_CAUSE_LIMITS.margin), turnShare: num("--turn-share", PLAYER_CAUSE_LIMITS.turnShare), every: Math.max(1, num("--every", 1)) };
const h = own.get("--headline") ?? "runs";
if (h !== "runs" && h !== "fights") throw new Error("--headline takes runs or fights");
const headline: RunsHeadline = h === "runs" ? "runs won" : "fights won";
const seeds = seedsOf(flags.pool, flags.runs, flags.from);
const arm = `${describeSpec(flags)}, ${flags.difficulty}, ${flags.pool} seeds ${flags.from} to ${flags.from + flags.runs - 1}`;

const t0 = performance.now();
const progress = new ProgressFile({ file: progressPath(own.get("--progress"), flags.out ?? undefined), tool: "sim:cause", game: flags.gameId, workers: flags.workers });
let r: Awaited<ReturnType<typeof readRunsCause>>;
try {
  r = await readRunsCause({ game: flags.game, gameId: flags.gameId, spec: flags.spec, seeds, difficulty: flags.difficulty, overrides: flags.overrides, arm }, { workers: flags.workers, limits, headline, progress });
  progress.close();
} catch (e) {
  progress.close(e);
  console.error(e instanceof Error ? e.message : String(e));
  process.exit(e instanceof ChunkStuck ? 3 : 1);
}
const wall = (performance.now() - t0) / 1000;
const { rows, ...reading } = r;
const hd = reading.headline;
console.log(`player-cause on ${reading.game}: ${arm}`);
console.log(`  turns: ${reading.turns.beaten} of ${reading.turns.read} beaten by more than ${limits.margin} HP (${(100 * reading.turns.share).toFixed(1)}%; line ${(100 * limits.turnShare).toFixed(1)}%), mean gain ${reading.turns.meanGain} HP; ${reading.turns.chance} not judged (the wider best stops at a draw)`);
console.log(`  ${hd.name}: ${hd.base.toFixed(3)} -> ${hd.wider.toFixed(3)} wider (x${limits.width}), ${hd.diff >= 0 ? "+" : ""}${hd.diff.toFixed(3)} [${hd.lo.toFixed(3)}, ${hd.hi.toFixed(3)}], ${hd.gained} gained, ${hd.lost} lost${hd.stalled === undefined ? "" : `; stalled ${hd.stalled.base} and ${hd.stalled.wider}`}`);
if (reading.drafts !== undefined) {
  const d = reading.drafts;
  console.log(`  the run policy: taking the first card of every reward, runs won ${d.headline.base.toFixed(3)} -> ${d.headline.wider.toFixed(3)}, ${d.headline.diff >= 0 ? "+" : ""}${d.headline.diff.toFixed(3)} [${d.headline.lo.toFixed(3)}, ${d.headline.hi.toFixed(3)}]; the player took ${d.took.player.taken} of ${d.took.player.offered} cards offered`);
}
for (const g of reading.turns.worst.slice(0, 5)) console.log(`    seed ${g.seed} fight ${g.fight} turn ${g.turn}: +${g.gain} HP. Played: ${g.made}. Wider: ${g.wider}`);
console.log(`  verdict: ${reading.verdict}${reading.reasons.map((x) => `\n    ${x}`).join("")}`);
console.log(`  wall ${wall.toFixed(0)} s`);
if (flags.out !== null) {
  const out = resolve(flags.out);
  mkdirSync(dirname(out), { recursive: true });
  // The content it was read on, so a check sets aside a reading of a game that has changed since (lab-result.ts).
  const stamped = { ...reading, contentHash: contentHash((await loadGame(flags.game)).content), making: wholeRuns("sim:cause", own.has("--full")) };
  writeFileSync(out, `${JSON.stringify(own.has("--rows") ? { ...stamped, rows } : stamped, null, 1)}\n`);
  console.log(`JSON: ${out}`);
}
// A job chunk's summary (harness/jobs/T5.job.ts causeChunk): the verdict and its two numbers.
const summary = own.get("--summary");
if (summary !== undefined) writeFileSync(summary, `${JSON.stringify({ tool: "sim:cause", file: flags.out, verdict: reading.verdict, turnsBeaten: reading.turns.share, headline: { name: hd.name, diff: hd.diff, lo: hd.lo, hi: hd.hi } })}\n`);
