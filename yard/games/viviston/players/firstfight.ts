// The first fights of whole runs, for each head the same starts: who loses them, what they take, and every turn of them kept, so that one can ask why.
//
//   node players/firstfight.ts [--runs 96] [--seed 1] [--fights 1] [--difficulty hard] [--who FAIR,PLAIN,TWO] [--beside TWO] [--workers 3] [--seconds 280] [--keep file.jsonl] [--try '{"KINDS.picket.n.hit":18}']
//
// Each head plays its runs as run.ts plays them, and stops once so many fights lie behind it. Beside what a fight takes stands what she goes on with: her containers, the parts
// she gained and the wrecks she held. Only the blood was counted at first, and a first fight that took less of it left her without containers before a prison ship (found 2026-12-25). `--beside`: this head fights each ship of the others too, with what they came with.
// `--keep` writes a line for each fight: for each turn the board as it began, the keys pressed, the board before the turn was ended and what happened then.

import { appendFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import { book } from "../content/index.ts";
import { WORTH } from "../fight/players.ts";
import type { State } from "../fight/types.ts";
import type { FightSetup } from "../rules/fight-door.ts";
import type { Difficulty, RunState } from "../rules/types.ts";
import { HABITS } from "./captain.ts";
import { type Fighter, fighter } from "./fighter.ts";
import { pilot, play } from "./run.ts";
import { columns } from "./table.ts";
import { tryOut } from "./try.ts";

export type Turned = { readonly from: State; readonly keys: readonly string[]; readonly to: State; readonly events: readonly unknown[] };
export type Fight1 = { /** Whose run it is, and the how manieth fight of it. */ readonly run: Fighter; readonly nth: number; readonly who: Fighter; readonly seed: number; readonly group: string; readonly from: number; readonly blood: number; readonly won: boolean; readonly turns: number; readonly log: readonly Turned[]; /** What she goes on with; null: she lost, or the fight was not of a run. */ readonly leaves: Leaves | null };
export type Leaves = { readonly containers: number; /** What she gained in it, or lost. */ readonly parts: number; readonly wrecks: number };

/** A run is left here: no more of it is asked for. */
class Enough extends Error {}
const LONG = 60;
/** What is done at the door while `go` runs: each fight that is over there, with its turns. */
function watched(go: () => void, over: (x: FightSetup, end: State, log: readonly Turned[]) => void): void {
  const door = book.door as { start: typeof book.door.start; step: typeof book.door.step }, { start, step } = door;
  let x: FightSetup | null = null, from: State | null = null, keys: string[] = [], log: Turned[] = [];
  door.start = (y) => { const f = start(y); x = structuredClone(y); from = f as State; keys = []; log = []; return f; };
  door.step = (s, act) => {
    const r = step(s, act), to = s as State, f = r.state as State, ends = act.key === "end" || f.over !== null;
    if (act.key !== "end") keys.push(act.key);
    if (ends && from !== null) { log.push({ from, keys, to, events: r.events }); from = f; keys = []; }
    if (f.over !== null && x !== null) { const y = x; x = null; over(y, f, log); }
    return r;
  };
  try { go(); } catch (e) { if (!(e instanceof Enough)) throw e; } finally { [door.start, door.step] = [start, step]; }
}
const told = (x: FightSetup, end: State, log: readonly Turned[]) => ({ group: x.group, from: x.blood, blood: Math.max(0, end.blood), won: end.over === "won", turns: end.turn, log, leaves: null });
/** The first fights of one run, with what each was begun with. */
export function firstOf(who: Fighter, seed: number, difficulty: Difficulty, fights: number): readonly { readonly x: FightSetup; readonly f: Fight1 }[] {
  const out: { x: FightSetup; f: Fight1 }[] = [], next = pilot(HABITS, who, seed);
  // What she goes on with is there once nothing of the fight is asked any more: its wrecks are pulled apart by then.
  let deck = 0, wrecks = 0;
  const choice = (s: RunState): string => {
    const last = out.at(-1);
    if (s.asks[0]?.ask === "wrecks" && s.asks[0].wrecks.length > wrecks) wrecks = s.asks[0].wrecks.length;
    if (last !== undefined && last.f.won && last.f.leaves === null && s.asks.length === 0 && s.place.at !== "fight") {
      last.f = { ...last.f, leaves: { containers: s.containers, parts: s.deck.length - deck, wrecks } };
      if (out.length >= fights) throw new Enough();
    }
    if (s.place.at === "fight" && s.asks.length === 0 && (last === undefined || last.f.leaves !== null)) [deck, wrecks] = [s.deck.length, 0];
    return next(s);
  };
  watched(() => void play(seed, difficulty, choice, 1), (x, end, log) => { out.push({ x, f: { run: who, nth: out.length + 1, who, seed, ...told(x, end, log) } }); });
  return out;
}
/** The same ship, met by somebody else with the same things. */
export function fightOut(x: FightSetup, who: Fighter, seed: number): Omit<Fight1, "run" | "nth"> {
  const { door } = book, price = WORTH as { crate: number }, was = price.crate;
  let out: Omit<Fight1, "run" | "nth"> | null = null;
  price.crate = HABITS.crate;
  try {
    watched(() => {
      const next = fighter(who, seed);
      for (let f = book.door.start(x) as State; f.over === null && f.turn <= LONG;) { const act = door.read(f, next(f)) ?? door.read(f, "end"); if (!act) throw new Error(`a fight that does not go on: ${x.group}, seed ${seed}`); f = book.door.step(f, act).state as State; }
    }, (y, end, log) => { out = { who, seed, ...told(y, end, log) }; });
  } finally { price.crate = was; }
  return out ?? { who, seed, group: x.group, from: x.blood, blood: 0, won: false, turns: LONG, log: [], leaves: null };
}

type Job = { readonly first: true; readonly fights: number; readonly beside: Fighter | null; readonly seeds: readonly number[]; readonly who: readonly Fighter[]; readonly difficulty: Difficulty; readonly tried: string; readonly until: number; readonly keep: boolean };
function work(job: Job): void {
  tryOut(job.tried);
  const tell = (f: Fight1): void => parentPort?.postMessage(job.keep ? f : { ...f, log: [] });
  for (const seed of job.seeds) for (const who of job.who) {
    if (Date.now() > job.until) return;
    for (const { x, f } of firstOf(who, seed, job.difficulty, job.fights)) { tell(f); if (job.beside !== null && job.beside !== who) tell({ run: who, nth: f.nth, ...fightOut(x, job.beside, seed) }); }
  }
}
const flag = (name: string, or: string): string => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? or : (process.argv[i + 1] ?? or); };
const mean = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0) / Math.max(1, xs.length);

if (!isMainThread && workerData && "first" in (workerData as object)) work(workerData as Job);
else if (import.meta.main && isMainThread) {
  const workers = Number(flag("workers", "3")), seed = Number(flag("seed", "1")), keep = flag("keep", ""), who = flag("who", "FAIR,PLAIN,TWO").split(",") as Fighter[], tried = flag("try", "");
  const seeds = Array.from({ length: Number(flag("runs", "96")) }, (_, i) => seed + i), all: Fight1[] = [], until = Date.now() + Number(flag("seconds", "280")) * 1000, fights = Number(flag("fights", "1")), beside = flag("beside", "") as Fighter | "";
  await Promise.all(Array.from({ length: workers }, (_, i) => new Promise<void>((good, bad) => {
    const w = new Worker(fileURLToPath(import.meta.url), { workerData: { first: true, fights, beside: beside === "" ? null : beside, seeds: seeds.filter((__, j) => j % workers === i), who, difficulty: flag("difficulty", "hard") as Difficulty, tried, until, keep: keep !== "" } satisfies Job });
    w.on("message", (r: Fight1) => { all.push({ ...r, log: [] }); if (keep !== "") appendFileSync(keep, `${JSON.stringify(r)}\n`); });
    w.once("error", bad);
    w.once("exit", () => good());
  })));
  const leaves = (of: readonly Fight1[]): string => { const all = of.flatMap((f) => f.leaves ?? []), by = (k: keyof Leaves): string => mean(all.map((q) => q[k])).toFixed(1); return all.length === 0 ? "" : `, leaves ${by("containers")} containers, ${by("parts")} parts, ${by("wrecks")} wrecks`; };
  const cell = (of: readonly Fight1[]): string => { const won = of.filter((f) => f.won); return of.length === 0 ? "-" : `${of.length - won.length}/${of.length} lost, ${mean(won.map((f) => f.from - f.blood)).toFixed(1)} when won, ${mean(of.map((f) => f.turns)).toFixed(1)} t${leaves(of)}`; };
  const rows = who.flatMap((run) => [run, ...(beside === "" || beside === run ? [] : [beside])].map((w) => ({ run, w })));
  for (let nth = 1; nth <= fights; nth++) {
    const here = all.filter((f) => f.nth === nth), groups = [...new Set(here.map((f) => f.group))].sort();
    console.log(`${nth === 1 ? "" : "\n"}FIGHT ${nth}: ${here.length}, ${flag("difficulty", "hard")}${tried === "" ? "" : `, ${tried}`}\n${columns([["", ...groups, "all"], ...rows.map(({ run, w }) => { const of = here.filter((f) => f.run === run && f.who === w); return [run === w ? w : `${w}, with what ${run} brought`, ...groups.map((g) => cell(of.filter((f) => f.group === g))), cell(of)]; })])}`);
  }
}
