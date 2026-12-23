// Whole runs, and one table that says what a run is like.
//
//   node players/run.ts [--runs 200] [--seed 1] [--wheel person|strong] [--habits owner|careful] [--difficulty hard|regular]
//                       [--workers 2] [--seconds 55] [--json file] [--try '{"FOES.trailer.guns.0.hit":11}'] [--brief 1] [--keep file]
//                       [--pairs 4]: every fourth run's hard fights and bosses are fought again with the starter deck; 0 for none
//
// Seeds are played from the first on, and no new run starts after --seconds, so a table always comes. The person at the
// wheel (wheel.ts) with the owner's habits (captain.ts) is the one the numbers are set by; the strong one is the ceiling.

import { writeFileSync } from "node:fs";
import { availableParallelism } from "node:os";
import { fileURLToPath } from "node:url";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import { book, run } from "../content/index.ts";
import type { Fight } from "../fight/index.ts";
import { ahead } from "../../../packages/run/src/parts/rows.ts";
import { type Die, loose } from "../../../packages/run/src/dice.ts";
import type { Difficulty, Rank } from "../../../packages/run/src/types.ts";
import { choose, type Habits } from "./captain.ts";
import { Fought, type FightLog } from "./fought.ts";
import { againstStarter, type Met, type Pair, tableOf } from "./table.ts";
import { tryOut } from "./try.ts";
import { turn, type Wheel } from "./wheel.ts";
import type { RunState } from "../content/types.ts";

export type Who = { readonly wheel: Wheel; readonly habits: Habits };
export const OWNER: Who = { wheel: "person", habits: "owner" };

/** A player: the next key for a state, a turn planned at a time. It remembers the turn it is in, so give each run its own. */
export function pilot(who: Who = OWNER, seed = 1): (s: RunState) => string {
  const d: Die = loose(seed);
  let plan: string[] = [];
  let left = "";
  return (s) => {
    if (s.place.at !== "fight" || s.asks.length > 0) return choose(s, run.legal(s), who.habits);
    const f = s.place.fight as Fight;
    // A plan goes on only from the state it was made for: the same turn, one key further.
    const here = `${s.act}/${s.path.length}/${f.turn}/${plan.length}`;
    if (plan.length === 0 || here !== left) plan = [...turn(f, who.wheel, d)];
    const key = plan.shift() as string;
    left = `${s.act}/${s.path.length}/${f.turn}/${plan.length}`;
    return `f:${key}`;
  };
}

/** The two a person lies between (loops/heads.ts). */
export const pilots = {
  looks: (seed: number) => pilot(OWNER, seed),
  knows: (seed: number) => pilot({ wheel: "strong", habits: "careful" }, seed),
};

/** One run, and what the table wants to know of it. */
export type Played = {
  readonly seed: number;
  readonly end: RunState;
  readonly keys: readonly string[];
  readonly fights: readonly FightLog[];
  /** Each card or souvenir laid before the player, and whether it was taken; `at`: stops made by then. */
  readonly offers: readonly { readonly id: string; readonly taken: boolean; readonly at: number }[];
  /** Gold held on entering each shop, and what was spent there. */
  readonly shops: readonly { readonly gold: number; readonly spent: number }[];
  /** Rests where hull was missing and a card could be tuned, and how many went to a card; open hard fights with an easier road beside them, and how many were taken. */
  readonly habits: { rests: number; tuned: number; open: number; hard: number };
};

/** Stops made in the whole run. */
export const stopsOf = (s: RunState): number => (s.act - 1) * 12 + s.path.length;

export function play(seed: number, difficulty: Difficulty, choice: (s: RunState) => string): Played {
  let s = run.newRun({ seed, difficulty });
  const keys: string[] = [];
  const shops: { gold: number; spent: number }[] = [];
  const fights: FightLog[] = [];
  const offers: Played["offers"][number][] = [];
  const habits = { rests: 0, tuned: 0, open: 0, hard: 0 };
  let fought: Fought | null = null;
  while (run.ended(s) === null) {
    const key = choice(s);
    const r = run.step(s, key);
    if (!r.ok) throw new Error(`seed ${seed}, after ${keys.length} steps: ${r.why}`);
    const n = r.state;
    const [ask] = s.asks;
    if (ask?.ask === "offer") {
      const ids = key.startsWith("card:") || key === "pass" ? (ask.cards ?? []).map((c) => c.id) : (ask.artifacts ?? []);
      for (const id of ids) offers.push({ id, taken: key.slice(key.indexOf(":") + 1) === id, at: stopsOf(s) });
    }
    if (n.place.at === "shop" && s.place.at !== "shop") shops.push({ gold: s.gold, spent: 0 });
    if (s.place.at === "shop") {
      (shops.at(-1) as { spent: number }).spent += Math.max(0, s.gold - n.gold);
      const wares = [...s.place.shelf.cards, ...s.place.shelf.artifacts];
      if (key.startsWith("buy:") && wares.some((w) => `buy:${w.id}` === key)) offers.push({ id: key.slice(4), taken: true, at: stopsOf(s) });
      if (key === "leave") for (const w of wares) offers.push({ id: w.id, taken: false, at: stopsOf(s) });
    }
    if (s.place.at === "rest" && ask === undefined && s.health < s.healthMax) {
      habits.rests++;
      if (key !== "rest:repair" && key !== "leave") habits.tuned++;
    }
    if (s.place.at === "chart" && ask === undefined) {
      const open = ahead(s.chart, s.path);
      if (open.some((x) => x.kind === "hard") && open.some((x) => x.kind !== "hard")) {
        habits.open++;
        if (open.find((x) => `go:${x.id}` === key)?.kind === "hard") habits.hard++;
      }
    }
    if (s.place.at === "fight" && ask === undefined) {
      fought ??= new Fought(s, s.place.rank, s.place.group);
      fought.saw(s.place.fight as Fight, key.slice(2), r.events);
      if (n.place.at !== "fight" || n.place.fight === null || run.ended(n) !== null) {
        fights.push(fought.over(n, run.ended(n) !== "lost"));
        fought = null;
      }
    }
    s = n;
    keys.push(key);
    if (keys.length > 20_000) throw new Error(`seed ${seed}: a run that does not end`);
  }
  return { seed, end: s, keys, shops, fights, offers, habits };
}

// ---------------------------------------------------------------------------
// The command.

type Job = { readonly who: Who; readonly difficulty: Difficulty; readonly first: number; readonly runs: number; readonly step: number; readonly until: number; readonly tried: string; readonly pairs: number };
type Done = { readonly played: readonly Played[]; readonly pairs: readonly Pair[] };

/** Every `step`th seed from the first, until the runs or the time are used up; then what the decks came to, against the starter. */
function work(job: Job): Done {
  const played: Played[] = [];
  const pairs: Pair[] = [];
  tryOut(job.tried);
  for (let i = 0; i < job.runs && Date.now() < job.until; i += job.step) {
    const p = play(job.first + i, job.difficulty, pilot(job.who, job.first + i));
    played.push(p);
    // The starter deck fights long, and longer than the runs take: some of them say enough.
    if (job.pairs > 0 && i % job.pairs === 0) pairs.push(...againstStarter(p, job.who.wheel));
  }
  return { played, pairs };
}

const flag = (name: string, or: string): string => {
  const i = process.argv.indexOf(`--${name}`);
  return i < 0 ? or : (process.argv[i + 1] ?? or);
};

export async function many(who: Who, o: { readonly runs: number; readonly seed: number; readonly difficulty: Difficulty; readonly workers: number; readonly seconds: number; readonly tried: string; readonly pairs: number }): Promise<Done> {
  const until = Date.now() + o.seconds * 1000;
  const jobs = Array.from({ length: Math.min(o.workers, o.runs) }, (_, i): Job => ({ who, difficulty: o.difficulty, first: o.seed + i, runs: o.runs - i, step: o.workers, until, tried: o.tried, pairs: o.pairs }));
  const done = await Promise.all(jobs.map((job) => new Promise<Done>((good, bad) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: job });
    w.once("message", good);
    w.once("error", bad);
  })));
  return { played: done.flatMap((x) => x.played).sort((a, b) => a.seed - b.seed), pairs: done.flatMap((x) => x.pairs) };
}

if (!isMainThread && workerData && "who" in (workerData as object)) parentPort?.postMessage(work(workerData as Job));
else if (import.meta.main) {
  const began = Date.now();
  const who: Who = { wheel: flag("wheel", "person") as Wheel, habits: flag("habits", "owner") as Habits };
  const strong = who.wheel === "strong";
  const { played, pairs } = await many(who, {
    tried: flag("try", ""), pairs: Number(flag("pairs", "4")), runs: Number(flag("runs", strong ? "40" : "200")), seed: Number(flag("seed", "1")), difficulty: flag("difficulty", "hard") as Difficulty,
    workers: Math.min(availableParallelism(), Number(flag("workers", "2"))), seconds: Number(flag("seconds", strong ? "45" : "55")),
  });
  const table = tableOf(played, pairs);
  console.log(`${who.wheel === "person" ? "A person" : "The strong player"} with ${who.habits === "owner" ? "the owner's" : "careful"} habits, ${flag("difficulty", "hard")}: ${played.length} runs in ${Math.round((Date.now() - began) / 1000)} s\n`);
  console.log(flag("brief", "") === "" ? table.text : table.brief);
  // The fights they met, for bench.ts to play again with other numbers.
  if (flag("keep", "") !== "") writeFileSync(flag("keep", ""), JSON.stringify(played.flatMap((p) => p.fights.map(({ act, rank, group, hullMax, deck, artifacts }): Met => ({ act, rank, group, hullMax, deck, artifacts })))));
  if (flag("json", "") !== "") writeFileSync(flag("json", ""), JSON.stringify(table.data, null, 1));
}

export type { Rank };
export { book };
