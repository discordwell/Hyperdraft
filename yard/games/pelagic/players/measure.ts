// Fights by the hundred: how often the searching bot wins each fight with a deck, and the health it ends on.
//
//   node games/pelagic/players/measure.ts --deck starter --fight a1-shark,a1-squid --n 40
//     --deck    names of players/decks.ts, by commas; `first` `drafted` `late` are a deck of each build for Act 1, 2 and 3;
//               `mid-2` and `end-2` are six decks of whole runs, from the middle of Act 2 and as its boss's fight opens;
//               one step from a deck is `+hollow_stone` a keepsake more, `~hollow_stone` one less, `@krill` a card more,
//               `:rockfish>krill` one card for another
//     --keepsakes  what each of these is worth to each deck, by commas, or `all`: with it and without, on the same seeds
//     --cards      the same for one more copy of each of these cards
//     --fight   fights by key, or `act` (every fight of the deck's own act), or `act1` `act2` `act3`
//     --n       fights of each pair (40); --procs how many processes (4)
//     --from    the first of the seeds, which follow each other; without it one is drawn and printed. The same seeds give
//               two versions of the bot or of a card the same fights, so their difference can be read pair by pair.
//     --regular on Regular; Hard without it. --hp the health she comes with; --out a file for every record, as JSON
//     --shown   she ends every turn on the orders the screen proposes, to be held against the same seeds without it
//     --beam --nodes --steps: the search's own (players/search.ts)

import { fork } from "node:child_process";
import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { game } from "../content/index.ts";
import { SLICE_KEEPSAKES } from "../content/keepsakes.ts";
import { idOf } from "../mechanics/fall/data.ts";
import { DECKS, DECK_GROUPS, deckNamed, stepOf } from "./decks.ts";
import type { FightRecord, FightSetup } from "./record.ts";
import { fightsOf, playFight } from "./record.ts";
import { flagsOf, onShownOrders, searcher } from "./search.ts";

type Job = Omit<FightSetup, "deck"> & { readonly deck: string };
export type Row = FightRecord & { readonly deck: string };

const flags = flagsOf(process.argv.slice(2));

async function main(): Promise<void> {
  const named = flags.text("deck", "starter").split(",").flatMap((d) => DECK_GROUPS[d] ?? [d]);
  const more = flags.text("keepsakes", "").split(",").flatMap((k) => (k === "" ? [] : k === "all" ? Object.keys(SLICE_KEEPSAKES).map(idOf) : [k]));
  const cards = flags.text("cards", "").split(",").filter((k) => k !== "");
  const decks = named.flatMap((d) => [d, ...more.map((k) => `${d}${deckNamed(d)!.keepsakes.includes(k) ? "~" : "+"}${k}`), ...cards.map((k) => `${d}@${k}`)]);
  const n = flags.number("n", 40);
  const from = flags.number("from", 1 + Math.floor(Math.random() * 1_000_000_000));
  const difficulty = flags.has("regular") ? "regular" : "hard";
  const jobs: Job[] = [];
  for (const deck of decks) {
    const d = deckNamed(deck);
    if (d === null) throw new Error(`no deck ${deck}: ${Object.keys(DECKS).join(" ")}`);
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
      const give = (): void => void child.send(jobs[next++] ?? "done");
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
  const plain = rows.filter((r) => stepOf(r.deck) === null);
  const steps = stepsWorth(rows);
  for (const line of [...(steps.length === 0 ? table(rows) : []), "", ...byFight(plain), "", ...steps]) console.log(line);
}

const mean = (xs: readonly number[]): number => (xs.length === 0 ? 0 : xs.reduce((a, b) => a + b, 0) / xs.length);
/** The standard error of a mean. */
const error = (xs: readonly number[]): number => (xs.length < 2 ? 0 : Math.sqrt(xs.reduce((a, x) => a + (x - mean(xs)) ** 2, 0) / (xs.length - 1) / xs.length));

/** The health a fight cost: all she came with where she lost it. */
const cost = (r: Row): number => r.hpStart - r.hpEnd;
/** One line for each fight, over all the decks: the health it costs, how often nothing, in what share of the hunt's turns some damage reaches her, how long it is; then the health it costs each deck, and its wins where it lost any. */
export function byFight(rows: readonly Row[]): readonly string[] {
  return [...new Set(rows.map((r) => r.fight))].map((fight) => {
    const of = rows.filter((r) => r.fight === fight);
    const turns = of.flatMap((r) => r.lost);
    const share = (n: number, all: number): string => `${String(Math.round((100 * n) / Math.max(1, all))).padStart(3)}%`;
    const decks = [...new Set(of.map((r) => r.deck))].map((deck) => {
      const its = of.filter((r) => r.deck === deck);
      const won = its.filter((r) => r.won).length;
      return `${deck} ${mean(its.map(cost)).toFixed(0)}${won === its.length ? "" : ` (${won}/${its.length})`}`;
    });
    return `${fight.padEnd(20)} costs ${mean(of.map(cost)).toFixed(1).padStart(4)} +-${error(of.map(cost)).toFixed(1)}  nothing ${share(of.filter((r) => r.won && cost(r) <= 0).length, of.length)}  hurt in ${share(turns.filter((x) => x > 0).length, turns.length)} of turns  ${mean(of.map((r) => r.turns)).toFixed(1)} turns, most ${Math.max(...of.map((r) => r.turns))} | ${decks.join(", ")}`;
  });
}

/** What each step from a deck is worth: the health it saves over all the decks and fights that were played with it and without, seed by seed, the best first; then by deck. A deck played with its keepsake taken away says what it is worth to have. */
export function stepsWorth(rows: readonly Row[]): readonly string[] {
  const at = new Map(rows.map((r) => [`${r.deck}\t${r.fight}\t${r.seed}`, r]));
  const pairs = rows.flatMap((r) => {
    const s = stepOf(r.deck);
    const was = s === null ? undefined : at.get(`${s.from}\t${r.fight}\t${r.seed}`);
    if (s === null || was === undefined) return [];
    const taken = s.step.startsWith("~");
    const by = taken ? -1 : 1;
    return [{ step: taken ? `+${s.step.slice(1)}` : s.step, from: s.from, saves: by * (cost(was) - cost(r)), turns: by * (r.turns - was.turns), wins: by * (Number(r.won) - Number(was.won)) }];
  });
  return [...new Set(pairs.map((p) => p.step))]
    .map((step) => ({ step, of: pairs.filter((p) => p.step === step) }))
    .sort((a, b) => mean(b.of.map((p) => p.saves)) - mean(a.of.map((p) => p.saves)))
    .map(({ step, of }) => {
      const saves = of.map((p) => p.saves);
      const decks = [...new Set(of.map((p) => p.from))].map((d) => `${d} ${mean(of.filter((p) => p.from === d).map((p) => p.saves)).toFixed(0)}`);
      const wins = of.reduce((n, p) => n + p.wins, 0);
      return `${step.padEnd(24)} saves ${mean(saves).toFixed(1).padStart(5)} +-${error(saves).toFixed(1)}  turns ${mean(of.map((p) => p.turns)).toFixed(1).padStart(4)}  fights won ${wins >= 0 ? "+" : ""}${wins} of ${of.length} | ${decks.join(", ")}`;
    });
}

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
  const bot = flags.has("shown") ? onShownOrders(searcher(game, flags)) : searcher(game, flags);
  process.on("message", (job: Job | "done") => {
    if (job === "done") process.exit(0);
    process.send!({ deck: job.deck, ...playFight(game, bot, { ...job, deck: deckNamed(job.deck)! }) } satisfies Row);
  });
} else await main();
