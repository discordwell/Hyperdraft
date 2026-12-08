// The run log reader (BRIEF 5.13, the owner, 2026-12-06: "what are their options, what do they do, and what's the
// status?"):
//
//   pnpm sim:runlog <files or folders> [--out DIR] [--bot SKILL|none] [--fight-rollouts N] [--run-rollouts N] [--futures N] [--commit C] [--game ID]
//
// Reads every run log (.jsonl: the client's, a bot's, the text game's) and every client save (.json: the browser's
// `yard.noir.save`, a sent run-*.json, converted as far as the save allows) under the paths, replays each through this
// build and refuses one it cannot rebuild, naming the build that would. Writes to DIR (default: a `report` folder
// beside the first path):
//   decisions.jsonl     one row per decision: its kind, its options with their features, the choice, the state
//   <run id>.report.md  the run: fights, the deck as it grew, what was offered and taken, each card's life, the days
//                       off, the time and looks, and the bot's view of it
//   <run id>.turns.md   what happened, turn by turn: each action and the game's own log of it, by day and case
//   compare.jsonl       each decision against the bot (SKILL, default expert): its choice, agreement, and for the
//                       measured disagreements a rollout of each side over N futures (default 3), the cost their mean
//   summary.md, .json   over every run of each tuning (never pooled across tunings): results by who, where runs end,
//                       pick rates and win rates by pick and build, time per decision, agreement by kind
//   refused.txt         the logs and saves this build cannot rebuild, and why

import { mkdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { gameArg, withoutGame } from "@yard/core";
import { refusalText } from "@yard/protocol";
import type { CompareRow, RunDigest, SkillName } from "../src/index.ts";
import { SKILLS, compareRun, corpusOf, corpusReport, decisionRows, digestOf, gameRefOf, gitCommit, loadGame, loadLogs, makeBot, manifestOf, parseFlags, readRun, runAccount, runReport, splitFlags, turnsReport } from "../src/index.ts";

type Args = { readonly paths: string[]; readonly out: string | null; readonly bot: SkillName | null; readonly fight: number; readonly run: number; readonly futures: number; readonly commit: string | null };

function parseArgs(argv: readonly string[]): Args {
  const paths: string[] = [];
  let out: string | null = null;
  let bot: SkillName | null = "expert";
  let fight = 40;
  let run = 8;
  let futures = 3;
  let commit: string | null = null;
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i]!;
    const next = (): string => {
      const v = argv[++i];
      if (v === undefined) throw new Error(`${a} needs a value`);
      return v;
    };
    if (a === "--out") out = next();
    else if (a === "--bot") {
      const v = next();
      if (v === "none") bot = null;
      else if (Object.hasOwn(SKILLS, v)) bot = v as SkillName;
      else throw new Error(`--bot takes none or a skill: ${Object.keys(SKILLS).join(", ")}`);
    } else if (a === "--fight-rollouts") fight = Number(next());
    else if (a === "--run-rollouts") run = Number(next());
    else if (a === "--futures") futures = Math.max(1, Math.floor(Number(next())) || 1);
    else if (a === "--commit") commit = next();
    else if (a.startsWith("--")) throw new Error(`unknown flag ${a}`);
    else paths.push(a);
  }
  if (paths.length === 0) throw new Error("usage: pnpm sim:runlog <files or folders> [--out DIR] [--bot SKILL|none] [--fight-rollouts N] [--run-rollouts N] [--futures N] [--commit C] [--game ID]");
  return { paths, out, bot, fight, run, futures, commit };
}

// The logs are read as the game's: one of another game is refused by its content hash, never read as this one.
const game = await loadGame(gameRefOf(manifestOf(gameArg(process.argv.slice(2)))));
const args = parseArgs(withoutGame(process.argv.slice(2)));
const first = resolve(args.paths[0]!);
const outDir = resolve(args.out ?? join(statSync(first, { throwIfNoEntry: false })?.isDirectory() === true ? first : dirname(first), "report"));
mkdirSync(outDir, { recursive: true });
const commit = gitCommit();

const { logs, skipped } = loadLogs(game, args.paths, { commit: args.commit });
const refused: string[] = skipped.filter((s) => !s.reason.startsWith("not ")).map((s) => `${s.file}: ${s.reason}`);
const decisions: string[] = [];
const compares: string[] = [];
const digests: RunDigest[] = [];
const spec = args.bot === null ? null : parseFlags(splitFlags(SKILLS[args.bot].flags)).spec;
const t0 = performance.now();

for (const [i, l] of logs.entries()) {
  process.stderr.write(`[${i + 1}/${logs.length}] ${l.file}: replaying\n`);
  const r = readRun(game, l, commit);
  if (!r.ok) {
    refused.push(`${l.file}: ${refusalText(r.refusal)}`);
    continue;
  }
  const run = r.run;
  for (const row of decisionRows(run)) decisions.push(JSON.stringify(row));
  const acc = runAccount(run);
  let rows: CompareRow[] | null = null;
  if (spec !== null) {
    process.stderr.write(`[${i + 1}/${logs.length}] comparing ${run.steps.length} decisions with ${args.bot}, up to ${args.fight} fight and ${args.run} run rollouts over ${args.futures} futures\n`);
    rows = compareRun(run, { makeBot: () => makeBot(run.game, spec), fightRollouts: args.fight, runRollouts: args.run, futures: args.futures });
    for (const c of rows) compares.push(JSON.stringify(c));
  }
  writeFileSync(join(outDir, `${run.log.header.runId}.report.md`), runReport(run, acc, rows === null || args.bot === null ? null : { bot: args.bot, rows }));
  writeFileSync(join(outDir, `${run.log.header.runId}.turns.md`), turnsReport(run));
  digests.push(digestOf(run, acc, rows));
}

writeFileSync(join(outDir, "decisions.jsonl"), decisions.map((d) => `${d}\n`).join(""));
if (spec !== null) writeFileSync(join(outDir, "compare.jsonl"), compares.map((d) => `${d}\n`).join(""));
const corpora = corpusOf(game, digests);
writeFileSync(join(outDir, "summary.md"), corpora.length === 0 ? "# 0 runs\n" : corpora.map((c) => corpusReport(game, c, args.bot)).join("\n"));
writeFileSync(join(outDir, "summary.json"), JSON.stringify(corpora, null, 1));
if (refused.length > 0) writeFileSync(join(outDir, "refused.txt"), refused.map((x) => `${x}\n`).join(""));

console.log(`${digests.length} run${digests.length === 1 ? "" : "s"} read, ${decisions.length} decisions, ${refused.length} refused, ${skipped.filter((x) => x.reason.startsWith("not ")).length} other files skipped; ${((performance.now() - t0) / 1000).toFixed(1)} s`);
for (const x of refused) console.log(`  refused ${x}`);
for (const l of logs) for (const p of l.problems ?? []) console.log(`  read short ${l.file}: ${p}`);
console.log(`Reports: ${outDir}`);
