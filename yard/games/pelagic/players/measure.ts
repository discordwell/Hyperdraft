// Fights by the hundred: how often the searching bot wins each fight with a deck, and the health it ends on.
//
//   node games/pelagic/players/measure.ts --deck starter --fight a1-shark,a1-squid --n 40
//     --deck    names of players/decks.ts, by commas
//     --fight   fights by key, or `act` (every fight of the deck's own act), or `act1` `act2` `act3`
//     --n       fights of each pair (40); --procs how many processes (4)
//     --from    the first of the seeds, which follow each other; without it one is drawn and printed. The same seeds give
//               two versions of the bot or of a card the same fights, so their difference can be read pair by pair.
//     --regular on Regular; Hard without it. --hp the health she comes with; --out a file for every record, as JSON
//     --beam --nodes --steps: the search's own (players/search.ts)

import { fork } from "node:child_process";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { game } from "../content/index.ts";
import { DECKS } from "./decks.ts";
import type { FightRecord, FightSetup } from "./record.ts";
import { fightsOf, playFight } from "./record.ts";
import { flagsOf, searcher } from "./search.ts";

type Job = Omit<FightSetup, "deck"> & { readonly deck: string };
export type Row = FightRecord & { readonly deck: string };

/** What a process is sent when no fight is left. */
const DONE = "done";
const flags = flagsOf(process.argv.slice(2));

async function main(): Promise<void> {
  const decks = flags.text("deck", "starter").split(",");
  const n = flags.number("n", 40);
  const from = flags.number("from", 1 + Math.floor(Math.random() * 1_000_000_000));
  const difficulty = flags.has("regular") ? "regular" : "hard";
  const jobs: Job[] = [];
  for (const deck of decks) {
    const d = DECKS[deck];
    if (d === undefined) throw new Error(`no deck ${deck}: ${Object.keys(DECKS).join(" ")}`);
    const fights = flags.text("fight", "act").split(",").flatMap((f) => (f === "act" ? fightsOf(d.act) : /^act[123]$/.test(f) ? fightsOf(Number(f[3])) : [f]));
    for (const fight of fights)
      for (let i = 0; i < n; i++) jobs.push({ fight, deck, seed: from + i, difficulty, ...(flags.has("hp") ? { hp: flags.number("hp", 80) } : {}) });
  }
  const rows: Row[] = [];
  let next = 0;
  const started = Date.now();
  await Promise.all(
    Array.from({ length: Math.min(flags.number("procs", 4), jobs.length) }, () => new Promise<void>((done, fail) => {
      const child = fork(fileURLToPath(import.meta.url), [...process.argv.slice(2), "--child"]);
      const give = (): void => void child.send(jobs[next++] ?? DONE);
      child.on("message", (row: Row) => {
        rows.push(row);
        give();
      });
      child.on("exit", (code) => (code === 0 ? done() : fail(new Error(`a process ended with ${code}`))));
      give();
    })),
  );
  if (flags.has("out")) writeFileSync(flags.text("out", ""), JSON.stringify(rows));
  console.log(`${rows.length} fights on ${difficulty === "hard" ? "Hard" : "Regular"}, seeds from ${from}, ${Math.round((Date.now() - started) / 1000)} s`);
  for (const line of table(rows)) console.log(line);
}

const mean = (xs: readonly number[]): number => (xs.length === 0 ? 0 : xs.reduce((a, b) => a + b, 0) / xs.length);
/** The standard error of a mean. */
const error = (xs: readonly number[]): number => (xs.length < 2 ? 0 : Math.sqrt(xs.reduce((a, x) => a + (x - mean(xs)) ** 2, 0) / (xs.length - 1) / xs.length));

/** One line for each deck in each fight: wins, the health a won fight ends on, turns, and the hunter's health left where she lost. */
export function table(rows: readonly Row[]): readonly string[] {
  const pairs = new Map<string, Row[]>();
  for (const r of rows) pairs.set(`${r.deck}\t${r.fight}`, [...(pairs.get(`${r.deck}\t${r.fight}`) ?? []), r]);
  return [...pairs].map(([k, of]) => {
    const [deck, fight] = k.split("\t") as [string, string];
    const won = of.filter((r) => r.won);
    const lost = of.filter((r) => !r.won);
    const health = won.map((r) => r.hpEnd);
    const p = won.length / of.length;
    return `${deck.padEnd(9)} ${fight.padEnd(18)} won ${String(Math.round(100 * p)).padStart(3)}% (${won.length}/${of.length}, +-${Math.round(100 * Math.sqrt((p * (1 - p)) / of.length))})  ends on ${mean(health).toFixed(1).padStart(4)} +-${error(health).toFixed(1)} of ${of[0]!.hpStart}  turns ${mean(of.map((r) => r.turns)).toFixed(1)}${lost.length === 0 ? "" : `  lost with ${mean(lost.map((r) => r.hunter.at(-1) ?? 0)).toFixed(0)} left`}`;
  });
}

if (process.send !== undefined && flags.has("child")) {
  const bot = searcher(game, flags);
  process.on("message", (job: Job | typeof DONE) => {
    if (job === DONE) process.exit(0);
    process.send!({ deck: job.deck, ...playFight(game, bot, { ...job, deck: DECKS[job.deck]! }) } satisfies Row);
  });
} else await main();
