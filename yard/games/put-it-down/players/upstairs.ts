// The second act by itself, from the doors of whole runs. `node games/put-it-down/players/upstairs.ts keep FILE [runs] [player] [difficulty] [first seed]` plays the first act and
// keeps each run that comes past the lift, as it stands there; `… play FILE [player] [how many times each] [from floor]` plays on from all of them and says of each group what it cost,
// how long it was and how many it stopped. The first act takes three quarters of a run's time, and does not change with what stands above it.

import { readFileSync, writeFileSync } from "node:fs";
import { Worker, isMainThread, parentPort, workerData } from "node:worker_threads";
import type { Difficulty, RunState } from "../../../packages/run/src/index.ts";
import { type Mine, floorsUp, game } from "../content/index.ts";
import { TO_AN_ACT } from "../content/says.ts";
import type { Fight } from "../fight/beam.ts";
import { door } from "../fight/door.ts";
import { crew } from "./run.ts";

type S = RunState<Mine>;
type Met = { readonly group: string; readonly floor: number; readonly had: number; readonly lost: number; readonly turns: number; readonly won: boolean };
type Told = { readonly kept?: S; readonly begun?: true; readonly end?: { readonly floor: number; readonly won: boolean; readonly minutes: number; readonly rungs: number }; readonly met?: readonly Met[] };
const [does, file, ...rest] = process.argv.slice(2) as [string, string, ...string[]];
const HANDS = 4;
const { rules } = game;

/** Plays on until the run is over, or `till` says so. */
function on(from: S, who: string, seed: number, till: (s: S) => boolean): { readonly s: S; readonly met: readonly Met[] } {
  const next = crew[who as keyof typeof crew](seed), met: Met[] = [];
  let s = from, now: { group: string; floor: number; had: number } | null = null, turn = 0;
  for (let n = 0; rules.ended(s) === null && !till(s) && n < 20_000; n++) {
    const fight = (x: S): Fight | null => (x.place.at === "fight" ? (x.place.fight as Fight | null) : null), was = fight(s);
    if (was !== null && now === null && s.place.at === "fight") now = { group: s.place.group, floor: floorsUp(s), had: door.health(was).you };
    if (was !== null) turn = was.turn;
    const r = rules.step(s, next(s));
    if (!r.ok) throw new Error(`seed ${seed}: ${r.why}`);
    s = r.state;
    if (now !== null && fight(s) === null) met.push({ ...now, lost: now.had - s.health, turns: turn, won: rules.ended(s) !== "lost" }), (now = null);
  }
  return { s, met };
}

if (!isMainThread) {
  const from = workerData as number;
  if (does === "keep") {
    const [runs, who, hard, first] = [Number(rest[0] ?? 100), rest[1] ?? "genre", (rest[2] ?? "regular") as Difficulty, Number(rest[3] ?? 1)];
    for (let i = from; i < runs; i += HANDS) {
      const { s } = on(rules.newRun({ seed: first + i, difficulty: hard }), who, first + i, (x) => x.place.at === "seam");
      parentPort!.postMessage({ begun: true, ...(s.place.at === "seam" ? { kept: s } : {}) } satisfies Told);
    }
  } else {
    const all = (JSON.parse(readFileSync(file, "utf8")) as { readonly runs: readonly S[] }).runs, [who, times, floor] = [rest[0] ?? "genre", Number(rest[1] ?? 1), Number(rest[2] ?? 0)];
    for (let i = from; i < all.length * times; i += HANDS) {
      // The same run again finds other people behind the same doors: only its dice are others.
      const state = structuredClone(all[i % all.length]!) as S & { dice: { seed: number } }, again = Math.floor(i / all.length);
      state.dice = { ...state.dice, seed: state.dice.seed + 7919 * again };
      const { s, met } = on(state, who, 1000 * again + i, () => false);
      parentPort!.postMessage({ met: met.filter((m) => m.floor >= floor), end: { floor: floorsUp(s), won: rules.ended(s) === "won", minutes: s.gold, rungs: s.health } } satisfies Told);
    }
  }
} else {
  const told: Told[] = [];
  await Promise.all(Array.from({ length: HANDS }, (_, i) => new Promise<void>((done, fail) => {
    new Worker(new URL(import.meta.url), { workerData: i, argv: process.argv.slice(2) }).on("message", (t: Told) => void told.push(t)).on("error", fail).on("exit", () => done());
  })));
  const mean = (all: readonly number[]): string => (all.reduce((n, x) => n + x, 0) / Math.max(1, all.length)).toFixed(1), share = (n: number, of: number): string => `${Math.round((100 * n) / Math.max(1, of))}%`;
  if (does === "keep") {
    const runs = told.flatMap((t) => t.kept ?? []), begun = told.length;
    writeFileSync(file, JSON.stringify({ begun, runs }));
    console.log(`${runs.length} of ${begun} runs came past the lift (${share(runs.length, begun)}), with ${mean(runs.map((s) => s.health))} rungs, ${mean(runs.map((s) => s.deck.length))} keys, ${mean(runs.map((s) => s.artifacts.length))} things and ${mean(runs.map((s) => s.gold))} minutes`);
  } else {
    const ends = told.flatMap((t) => t.end ?? []), won = ends.filter((e) => e.won), top = 2 * TO_AN_ACT, met = told.flatMap((t) => t.met ?? []);
    console.log(`${rest[0] ?? "genre"}: of ${ends.length} runs past the lift ${share(ends.filter((e) => e.floor >= top).length, ends.length)} came to floor ${top} and ${share(won.length, ends.length)} past it, with ${mean(won.map((e) => e.rungs))} rungs and ${mean(won.map((e) => e.minutes))} minutes`);
    console.log(`  lost on floor: ${[...new Set(ends.filter((e) => !e.won).map((e) => e.floor))].sort((a, b) => a - b).map((f) => `${f}: ${ends.filter((e) => !e.won && e.floor === f).length}`).join(", ")}`);
    console.log("  group      met  stopped  rungs lost   nothing lost   turns (one alone)");
    for (const group of [...new Set(met.map((m) => m.group))].sort((a, b) => met.find((m) => m.group === a)!.floor - met.find((m) => m.group === b)!.floor)) {
      const of = met.filter((m) => m.group === group), through = of.filter((m) => m.won);
      console.log(`  ${group.padEnd(9)} ${String(of.length).padStart(4)}  ${share(of.length - through.length, of.length).padStart(6)}  ${mean(of.map((m) => m.lost)).padStart(9)}  ${share(of.filter((m) => m.lost <= 0).length, of.length).padStart(12)}   ${mean(of.map((m) => m.turns)).padStart(5)} (${share(of.filter((m) => m.turns <= 1).length, of.length)})`);
    }
  }
}
