// Whole runs, and one table that says what a run is like.
//
//   node players/run.ts [--runs 200] [--seed 1] [--difficulty hard|regular] [--day 14] [--container 16] [--part 1.5] [--crate 8] [--taste known|looks|genre]
//                       [--workers 2] [--seconds 55] [--json file] [--brief 1] [--learn 1] [--try '{"NUMBERS.dark":6}'] [--who TWO] [--act1 TWO,KEEP] [--only melk|bitaxi|court] [--want mother,tugOfWar,oksana]
//
// Seeds are played from the first on, and no new run starts after --seconds, so a table always comes. The player sees
// the whole chart and plans the stops it can afford (road.ts), fights one act at a time (fighter.ts) and weighs all
// else by the content's own worths (captain.ts). `--day` is what a quarter of the city is worth to it, in blood: a low
// one lingers, a high one hurries; `--container`, `--part` and `--crate` (a container in a fight) are what those are worth. `--who` fights for it (fighter.ts); `--act1` lets several of them play the first act
// alone, side by side.
//
// `--taste genre` is somebody's first run (genre.ts): two hundred of them from start 1 on, about three minutes on six workers:
//   node players/run.ts --taste genre --runs 200 --seed 1 --difficulty hard --workers 6 --seconds 900 --json runs.json
// The table is the same, and at its foot stands which deck was in mind. In the file `minds` has a row for a run: `won`, `act` it
// ended in, `lostTo` (the group; null where it was won or a fight went on for ever), `blood` at its last stop, `deck`, and `mind`:
// `plan` (the two things its deck was built on), `taken` parts, how many of them `belong`, and `whole`, 0 to 1. `fights` has a
// row for a fight: `run` (its place in `minds`), `act`, `rank`, `group`, blood `from` and `to`, `won`, `left` containers, `deck`.

import { writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import { book, run } from "../content/index.ts";
import { WORTH } from "../fight/players.ts";
import { freeRacks, grafted, groupOn } from "../rules/reckon.ts";
import { harderAt } from "../rules/siege.ts";
import type { CardInDeck, Difficulty, Group, Rank, RunState, StopKind, Tally } from "../rules/types.ts";
import { stopOf } from "../rules/chart.ts";
import { choose, HABITS, type Habits } from "./captain.ts";
import { type Fighter, fighter } from "./fighter.ts";
import type { Whole } from "../../../packages/sim/src/genre.ts";
import { forget, newcomer, novice } from "./genre.ts";
import { KNOWN, LEARNT, plan } from "./road.ts";
import { byGroup, firstAct, learnt, tableOf } from "./table.ts";
import { tryOut } from "./try.ts";

/** One fight, as it went. */
export type Fought = { readonly act: number; readonly rank: Rank; readonly group: string; readonly from: number; readonly to: number; readonly turns: number; readonly foes: number; readonly held: number; readonly thrown: number; readonly lights: number; readonly won: boolean; /** What she came with: each part as `id` or `id/way`, and who was aboard. */ readonly deck: readonly string[]; readonly people: readonly string[]; readonly day: number; /** Racks with nothing in them, and containers aboard. */ readonly empty: number; readonly containers: number; /** Containers aboard as it was over. */ readonly left: number; /** The blood each of its turns took, and how many things were stowed in it. */ readonly took: readonly number[]; readonly stowed: number };
/** How an act went: the state it began with and the one it ended with. */
export type ActLog = {
  readonly act: number;
  readonly days: number;
  readonly lights: readonly [number, number];
  readonly blood: readonly [number, number];
  readonly containers: readonly [number, number];
  readonly parts: readonly [number, number];
  readonly deck: number;
  readonly people: number;
  /** What the tally gained in it. */
  readonly tally: Tally;
  /** What stood on its chart. */
  readonly chart: Readonly<Record<StopKind, number>>;
  readonly over: boolean;
};
/** A stop as she left it, or was lost at it. */
export type Left = { readonly act: number; readonly kind: StopKind; readonly day: number; readonly lights: number; readonly blood: number; readonly lost: boolean };
export type Played = { /** What deck the genre's player had in mind when the run ended, and how whole it was. */ readonly mind?: Whole; readonly stops: readonly Left[];  readonly seed: number; readonly won: boolean; readonly act: number; readonly acts: readonly ActLog[]; readonly fights: readonly Fought[]; readonly end: Pick<RunState, "lights" | "containers" | "racks" | "deck" | "people" | "arms" | "tally" | "day">; readonly steps: number; /** The fight that she would not end, or could not: she gave the run up there. */ readonly stuck: string | null; /** Parts to choose from on wrecks and in quiet water: how often each was shown, and taken. */ readonly offers: Readonly<Record<string, readonly [number, number]>> };

/** A player: the next key for a state. Give each run its own. */
export function pilot(habits: Habits = HABITS, who: Fighter = "QUICK", seed = 1, fights?: (f: unknown) => string): (s: RunState) => string {
  const strike = fights ?? fighter(who, seed);
  // What a container is worth in a fight is the captain's to say: the rest of the run lies in it. Said for one press and taken back, as whoever plays next in this process weighs with the same table.
  const price = WORTH as { crate: number };
  return (s) => {
    if (s.asks.length === 0 && s.place.at === "fight") {
      const was = price.crate; price.crate = habits.crate;
      try { return `f:${strike(s.place.fight)}`; } finally { price.crate = was; }
    }
    if (s.asks.length === 0 && s.place.at === "chart" && s.blood < HUNGRY && run.legal(s).some((a) => a.key === "feed")) return "feed";
    if (s.asks.length === 0 && s.place.at === "chart") return `go:${plan(s, habits, harder(s)).stops[0]}`;
    return choose(s, run.legal(s), habits);
  };
}
/** With less blood than this she eats a container before she goes on. */
const HUNGRY = 24;
/** How much more her fights have taken than such fights usually do; a run's first ones say little. */
function harder(s: RunState): number {
  const usual = s.story.reduce((sum, l) => sum + (l.what === "won" ? (KNOWN.takes[l.rank][l.act - 1] as number) : 0), 0);
  return (s.tally.bloodLost + 40) / (usual + 40);
}

const less = <T>(a: T, b: T): T => (typeof a === "number" ? ((a - (b as number)) as T) : typeof a === "object" && a !== null ? (Object.fromEntries(Object.entries(a).map(([k, v]) => [k, less(v, (b as Record<string, unknown>)[k])])) as T) : a);

/** A part and how it has grown, in one word. */
export const named = (c: Pick<CardInDeck, "id" | "way"> & { readonly both?: boolean }): string => (c.both ? `${c.id}/both` : c.way === null ? c.id : `${c.id}/${c.way}`);

/** Turns after which a fight is given up: nobody plays one that long. */
const LONG_ENOUGH = 60;

/** `upTo`: she stops once she has left that many behind her. `start`: another way to set out (content/starts.ts). */
export function play(seed: number, difficulty: Difficulty, choice: (s: RunState) => string, upTo = 3, start?: string): Played {
  let s = run.newRun({ seed, difficulty, ...(start === undefined ? {} : { start }) });
  const fights: Fought[] = [];
  const acts: ActLog[] = [];
  let began = s;
  // What comes back on the way into an act counts to that act.
  let before = s.tally;
  let entered: RunState | null = null;
  const close = (end: RunState): void => {
    const chart = Object.fromEntries(Object.keys(end.tally.stops).map((k) => [k, began.chart.stops.filter((x) => x.kind === k).length])) as Record<StopKind, number>;
    acts.push({
      act: began.act, days: end.day - began.day, lights: [began.lights, end.lights], blood: [began.blood, end.blood], containers: [began.containers, end.containers], parts: [grafted(began), grafted(end)],
      deck: end.deck.length, people: end.people.length, tally: less(end.tally, before), chart, over: end.act === began.act && end.place.at === "end",
    });
  };
  const stops: Left[] = [];
  const left = (at: RunState): void => void stops.push({ act: at.act, kind: stopOf(at.chart, at.at).kind, day: at.day, lights: at.lights, blood: at.blood, lost: run.ended(at) === "lost" });
  let steps = 0;
  let turns = 0;
  /** Of the fight that goes on: the blood each of its turns took, and what was stowed in it. */
  let took: number[] = [], stowed = 0;
  const bloodOf = (at: RunState): number => (at.place.at === "fight" ? book.door.health(at.place.fight).you : at.blood);
  let stuck: string | null = null;
  const offers: Record<string, [number, number]> = {};
  const offered = (cards: readonly { readonly id: string }[], took: string | undefined): void => {
    for (const { id } of cards) {
      const o = (offers[id] ??= [0, 0]);
      o[0]++;
      if (id === took) o[1]++;
    }
  };
  while (run.ended(s) === null && s.act <= upTo) {
    const key = choice(s);
    turns = s.place.at !== "fight" ? 0 : key === "f:end" ? turns + 1 : turns;
    if (turns > LONG_ENOUGH && s.place.at === "fight") {
      stuck = s.place.group;
      break;
    }
    if (s.asks.length === 0 && (key.startsWith("go:") || s.place.at === "seam")) left(s);
    const [asks] = s.asks;
    const [act, which, part] = key.split(":");
    if (asks?.ask === "wrecks") offered(asks.wrecks[Number(which)]?.parts ?? [], act === "graft" ? part : undefined);
    if (asks?.ask === "parts") offered(asks.cards, act === "take" ? which : undefined);
    const r = run.step(s, key);
    if (!r.ok) throw new Error(`seed ${seed}, after ${steps} steps: ${r.why}`);
    const n = r.state;
    if (key === "f:end" && s.place.at === "fight") took.push(bloodOf(s) - bloodOf(n));
    if (key.startsWith("f:stow:")) stowed++;
    // The second of the last ships comes in the step that breaks the first.
    if (entered && entered.place.at === "fight" && !(n.place.at === "fight" && n.place.group === entered.place.group)) {
      const { rank, group } = entered.place;
      const [ask] = n.asks;
      fights.push({
        act: s.act, rank, group, from: entered.blood, to: n.blood, turns: n.tally.turns - entered.tally.turns, foes: groupOn(book.groups[group] as Group, s.difficulty).foes.length, held: ask?.ask === "wrecks" ? ask.wrecks.length : 0,
        thrown: n.tally.thrown - entered.tally.thrown, lights: entered.lights, won: run.ended(n) !== "lost",
        deck: entered.deck.map(named), people: entered.people.map((h) => h.id), day: entered.day, empty: freeRacks(entered), containers: entered.containers, left: n.containers, took, stowed,
      });
      entered = null;
      turns = 0;
    }
    if (n.place.at === "fight" && n.asks.length === 0 && entered === null) { entered = n; took = []; stowed = 0; }
    // An act ends with the press that leaves it, once the wrecks of its boss are dealt with.
    if (n.act !== s.act) {
      close(s);
      [began, before] = [n, s.tally];
    }
    s = n;
    if (++steps > 20_000) throw new Error(`seed ${seed}: a run that does not end`);
  }
  if (run.ended(s) !== null || stuck !== null) {
    close(s);
    left(s);
  }
  const { lights, containers, racks, deck, people, arms, tally, day } = s;
  return { stops, seed, won: run.ended(s) === "won", act: s.act, acts, fights, end: { lights, containers, racks, deck, people, arms, tally, day }, steps, stuck, offers };
}

// ---------------------------------------------------------------------------
// The command.

/** The decks a first run had in mind, by the first thing they were built on: runs, won, and where the others ended. */
function inMind(played: readonly Played[]): string {
  const by = new Map<string, Played[]>();
  for (const p of played) { const what = p.mind?.plan.split(" + ")[0] || "none yet"; by.set(what, [...(by.get(what) ?? []), p]); }
  const line = (what: string, of: readonly Played[]): string => `  ${what.padEnd(18)}${String(of.length).padStart(5)}${String(of.filter((p) => p.won).length).padStart(6)}   ${[1, 2, 3].map((a) => of.filter((p) => !p.won && p.act === a).length).join(" / ")}`;
  return ["DECK IN MIND       runs   won   ended in act 1 / 2 / 3", ...[...by].sort((a, b) => b[1].length - a[1].length).map(([what, of]) => line(what, of))].join("\n");
}

type Job = { readonly habits: Habits; readonly who: Fighter; readonly acts: number; readonly difficulty: Difficulty; readonly first: number; readonly runs: number; readonly step: number; readonly until: number; readonly tried: string; readonly genre: boolean };

function work(job: Job): Played[] {
  tryOut(job.tried);
  const played: Played[] = [];
  if (job.genre) {
    forget(run.newRun({ seed: 1, difficulty: job.difficulty }).bloodMax);
    for (let i = 0; i < job.runs && Date.now() < job.until; i += job.step) {
      const seed = job.first + i, head = newcomer(), go = pilot({ ...head.habits, day: job.habits.day }, job.who, seed, novice(seed)), p = play(seed, job.difficulty, (s) => { head.see(s); return go(s); }, job.acts);
      played.push({ ...p, mind: head.whole(p.end) });
    }
    return played;
  }
  for (let i = 0; i < job.runs && Date.now() < job.until; i += job.step) played.push(play(job.first + i, job.difficulty, pilot(job.habits, job.who, job.first + i), job.acts));
  return played;
}

const flag = (name: string, or: string): string => {
  const i = process.argv.indexOf(`--${name}`);
  return i < 0 ? or : (process.argv[i + 1] ?? or);
};

export async function many(o: { readonly habits: Habits; readonly who: Fighter; readonly acts: number; readonly runs: number; readonly seed: number; readonly difficulty: Difficulty; readonly workers: number; readonly seconds: number; readonly tried: string; readonly genre?: boolean }): Promise<Played[]> {
  const until = Date.now() + o.seconds * 1000;
  const jobs = Array.from({ length: Math.min(o.workers, o.runs) }, (_, i): Job => ({ habits: o.habits, who: o.who, acts: o.acts, difficulty: o.difficulty, first: o.seed + i, runs: o.runs - i, step: o.workers, until, tried: o.tried, genre: o.genre === true }));
  const done = await Promise.all(jobs.map((job) => new Promise<Played[]>((good, bad) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: job });
    w.once("message", good);
    w.once("error", bad);
  })));
  return done.flat().sort((a, b) => a.seed - b.seed);
}

if (!isMainThread && workerData && "habits" in (workerData as object)) parentPort?.postMessage(work(workerData as Job));
else if (import.meta.main) {
  const began = Date.now();
  const difficulty = flag("difficulty", "hard") as Difficulty;
  const only = flag("only", ""), want = flag("want", ""), habits: Habits = { ...HABITS, ...(want === "" ? {} : { wants: want.split(",") }), ...(only === "" ? {} : { only: only as NonNullable<Habits["only"]> }), day: Number(flag("day", String(HABITS.day))), container: Number(flag("container", String(HABITS.container))), part: Number(flag("part", String(HABITS.part))), crate: Number(flag("crate", String(HABITS.crate))), taste: flag("taste", HABITS.taste) as Habits["taste"] };
  const o = { habits, runs: Number(flag("runs", "200")), seed: Number(flag("seed", "1")), difficulty, workers: Number(flag("workers", "2")), seconds: Number(flag("seconds", "55")), tried: flag("try", ""), genre: flag("taste", "") === "genre" };
  const side = flag("act1", "").split(",").filter(Boolean) as Fighter[];
  if (side.length > 0) {
    const by: [string, Played[]][] = [];
    for (const who of side) by.push([who, await many({ ...o, who, acts: 1 })]);
    console.log(`The first act, ${difficulty}, a day worth ${habits.day} blood, in ${Math.round((Date.now() - began) / 1000)} s\n\n${firstAct(by)}\n\nEACH GROUP, met by ${by[0]?.[0]}\n${byGroup(by[0]?.[1] ?? [])}`);
  } else {
    const played = await many({ ...o, who: flag("who", "TWO") as Fighter, acts: 3 });
    const table = tableOf(played);
    console.log(`${played.length} runs, ${difficulty}, a day worth ${habits.day} blood, in ${Math.round((Date.now() - began) / 1000)} s\n`);
    console.log(flag("brief", "") === "" ? table.text : table.brief);
    if (o.genre) console.log(`\n${inMind(played)}`);
    if (flag("learn", "") !== "") writeFileSync(LEARNT, `${JSON.stringify(learnt(played), null, 1)}\n`);
    if (flag("json", "") !== "") writeFileSync(flag("json", ""), JSON.stringify({ ...table.data, minds: played.map((p) => ({ seed: p.seed, won: p.won, act: p.act, lostTo: p.end.tally.lostTo, mind: p.mind, deck: p.end.deck.map(named), blood: p.stops.at(-1)?.blood })), fights: played.flatMap((p, run) => p.fights.map((f) => ({ run, ...f }))) }, null, 1));
  }
}
