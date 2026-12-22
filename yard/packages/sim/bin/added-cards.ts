// What middling cards cost a chosen deck at the fights that decide a run (src/added-cards.ts). Three commands over one folder:
//
//   node packages/sim/bin/added-cards.ts boards --dir DIR [--tiers boss] --minutes M --workers W --game ID --hard --seeds dev --from K --runs N <player flags>
//   node packages/sim/bin/added-cards.ts play   --dir DIR [--samples 6] [--cases id,id] --minutes M --workers W --game ID --hard <player flags>
//   node packages/sim/bin/added-cards.ts read   --dir DIR --game ID
//
// boards: whole runs of the player, a row a run in DIR/boards.jsonl: what it was offered, and its board at every fight of
//   the tiers. play: each board fought again as it is, with one more card the player nearly always leaves, with three, and
//   with three of the game's dead cards; the same seeds in every arm; a row a board and arm in DIR/arms.jsonl. read: the
//   arms against each other. A row that is there is not made again. When the minutes are up it stops and says what it has.

import { appendFileSync, existsSync, mkdirSync, readFileSync } from "node:fs";
import { join, resolve } from "node:path";
import type { CaseTier } from "@yard/core";
import type { Arm, ArmRow, BoardRun, Kept } from "../src/added-cards.ts";
import { ARMS, addedTo, leftCards, readArms } from "../src/added-cards.ts";
import { parseFlags } from "../src/cli.ts";
import { runJobs } from "../src/pool.ts";
import { seedsOf } from "../src/seeds.ts";
import { loadGame } from "../src/task.ts";

const [command = "", ...argv] = process.argv.slice(2);
const own = new Map<string, string>();
const rest: string[] = [];
for (let i = 0; i < argv.length; i++) {
  if (["--dir", "--tiers", "--minutes", "--samples", "--cases"].includes(argv[i]!)) own.set(argv[i]!.slice(2), argv[++i] ?? "");
  else rest.push(argv[i]!);
}
const dir = resolve(own.get("dir") ?? (() => { throw new Error("--dir is needed; the flags are at the top of this file"); })());
mkdirSync(dir, { recursive: true });
const flags = parseFlags(rest);
const until = performance.now() + Number(own.get("minutes") ?? 30) * 60_000;
/** The rows of a file; a line cut short by a killed command is left out. */
const rows = <T>(name: string): T[] =>
  !existsSync(join(dir, name)) ? [] : readFileSync(join(dir, name), "utf8").split("\n").flatMap((l) => { try { return l === "" ? [] : [JSON.parse(l) as T]; } catch { return []; } });
const add = (name: string, row: unknown): void => appendFileSync(join(dir, name), `${JSON.stringify(row)}\n`);
const say = (kind: string, had: number, made: number, asked: number): void =>
  console.log(`${had + made} of ${asked} ${kind}${had + made < asked ? ": the time was up; the same command goes on from here" : ""}`);

if (command === "boards") {
  const tiers = (own.get("tiers") ?? "boss").split(",") as CaseTier[];
  const seeds = seedsOf(flags.pool, flags.runs, flags.from);
  const have = new Set(rows<BoardRun>("boards.jsonl").map((r) => r.seed));
  const todo = seeds.filter((s) => !have.has(s));
  let made = 0;
  await runJobs("boardRun", todo.map((s) => ({ game: flags.game, spec: flags.spec, seed: s, difficulty: flags.difficulty, tiers })), Math.max(1, flags.workers), (_, r) => { add("boards.jsonl", r); made++; return performance.now() > until; });
  say("runs", seeds.length - todo.length, made, seeds.length);
} else if (command === "play") {
  const runs = rows<BoardRun>("boards.jsonl");
  const left = leftCards(runs.flatMap((r) => r.offers)).map((l) => l.card);
  if (left.length < 3) throw new Error(`only ${left.length} cards are nearly always left in ${runs.length} runs: play more boards`);
  const dead = (await loadGame(flags.game)).content.hardJunk;
  const cases = own.has("cases") ? new Set(own.get("cases")!.split(",")) : null;
  const have = new Set(rows<ArmRow>("arms.jsonl").map((r) => `${r.seed} ${r.caseId} ${r.arm}`));
  // A board's arms stand together, so a batch cut short holds whole pairs.
  const jobs = runs.flatMap((r) => r.boards).filter((b) => cases === null || cases.has(b.caseId))
    .flatMap((b: Kept) => (Object.keys(ARMS) as Arm[]).map((arm) => ({ game: flags.game, spec: flags.spec, difficulty: flags.difficulty, board: b, arm, cards: addedTo(b, arm, left, dead), samples: Number(own.get("samples") ?? 6) })));
  const todo = jobs.filter((j) => !have.has(`${j.board.seed} ${j.board.caseId} ${j.arm}`));
  let made = 0;
  await runJobs("armRow", todo, Math.max(1, flags.workers), (_, r) => { add("arms.jsonl", r); made++; return performance.now() > until; });
  say("boards by arm", jobs.length - todo.length, made, jobs.length);
} else if (command === "read") {
  const runs = rows<BoardRun>("boards.jsonl");
  const left = leftCards(runs.flatMap((r) => r.offers));
  console.log(`${runs.length} runs, ${runs.filter((r) => r.result === "won").length} won; ${left.length} cards nearly always left: ${left.map((l) => `${l.card} ${l.took}/${l.offered}`).join(", ")}`);
  const arms = rows<ArmRow>("arms.jsonl");
  const pct = (x: number): string => `${(100 * x).toFixed(0)}`;
  for (const c of [...new Set(arms.map((r) => r.caseId))].sort()) {
    const mine = arms.filter((r) => r.caseId === c);
    console.log(`${c} (act ${mine[0]!.act})`);
    for (const [arm, r] of readArms(mine)) {
      console.log(`  ${arm.padEnd(5)} ${r.boards} boards: won ${pct(r.won)} in 100, lost ${r.lost.toFixed(1)} health` + (arm === "none" ? "" : `; against none: ${r.wonGap[0] >= 0 ? "+" : ""}${pct(r.wonGap[0])} points [${pct(r.wonGap[1])}, ${pct(r.wonGap[2])}], ${r.lostGap[0] >= 0 ? "+" : ""}${r.lostGap[0].toFixed(1)} health lost [${r.lostGap[1].toFixed(1)}, ${r.lostGap[2].toFixed(1)}]`));
    }
  }
} else throw new Error("boards, play or read; the flags are at the top of this file");
