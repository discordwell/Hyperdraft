// The battle over the city, from runs that came that far: who wins it, by the lights or by breaking the ship, and in how many turns.
//
//   node players/last.ts --gather runs.json [--runs 40] [--seed 1] [--difficulty hard] [--taste looks|known] [--way QUICK] [--day 14]
//   node players/last.ts --with runs.json [--boss everythingInItsPlace,appeal] [--who TWO] [--lights 25,8,-10] [--times 1] [--turns] [--keep rows.jsonl] [--try '{"KINDS.appeal.shades":3}'] [--set '{"appeal.n.armour":150}']
//
// Both take [--workers 4] [--seconds 900]. The first plays runs up to the last stop and keeps them there; `--day` is what a day is worth to that player: a high one races for the city with a thin
// build, a low one comes late with a strong one. The second lets each of them fight every boss named. `--lights` lays the lights she lands with, the containers' among them; left out, they are the
// run's own. `--turns` prints the lights after each turn.

import { appendFileSync, existsSync, readFileSync, writeFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { isMainThread, parentPort, Worker, workerData } from "node:worker_threads";
import { book, run } from "../content/index.ts";
import type { State } from "../fight/types.ts";
import { broughtUp } from "../rules/older.ts";
import { harderAt, STORMS, stormedAt } from "../rules/siege.ts";
import type { Difficulty, RunState } from "../rules/types.ts";
import { HABITS } from "./captain.ts";
import { type Fighter, fighter } from "./fighter.ts";
import { grafted } from "../rules/reckon.ts";
import { pilot } from "./run.ts";
import { setShips, tryOut } from "./try.ts";

const flag = (name: string, or: string): string => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? or : (process.argv[i + 1] ?? or); };
type Kept = { readonly seed: number; readonly state: RunState };
/** `how`: all lights lit, the ship broken, the city fallen, or she lost her blood; `long`: nobody won. */
export type Row = { readonly seed: number; readonly boss: string; readonly difficulty: Difficulty; readonly lights: number; readonly containers: number; readonly blood: number; readonly parts: number; readonly how: "lit" | "broke" | "fell" | "died" | "long"; readonly turns: number; /** How often the city struck. */ readonly struck: number; readonly left: number; readonly went: readonly number[] };

function gather(seed: number, difficulty: Difficulty, taste: "looks" | "known", way: Fighter, day: number): RunState | null {
  const go = pilot({ ...HABITS, taste, day }, way, seed);
  let s = run.newRun({ seed, difficulty });
  for (let i = 0; i < 9000 && s.place.at !== "end"; i++) {
    const key = go(s), boss = s.act === book.numbers.acts ? s.chart.stops.find((x) => x.kind === "boss")?.id : undefined;
    if (s.place.at === "chart" && s.asks.length === 0 && boss !== undefined && key === `go:${boss}`) return s;
    const r = run.step(s, key);
    if (!r.ok) return null;
    s = r.state;
  }
  return null;
}
const press = (s: RunState, key: string): RunState => { const r = run.step(s, key); if (!r.ok) throw new Error(`${key}: ${r.why}`); return r.state; };
function battle({ seed, state }: Kept, boss: string, who: Fighter, lights: number | null, time: number): Row {
  const stop = state.chart.stops.find((x) => x.kind === "boss")!, fight = fighter(who, seed * 31 + time);
  let s: RunState = { ...state, bosses: [...state.bosses.slice(0, -1), boss], dice: { ...state.dice, seed: state.dice.seed + time * 7919 }, chart: { stops: state.chart.stops.map((x) => (x.kind === "boss" ? { ...x, group: boss } : x)) } };
  s = press(s, `go:${stop.id}`);
  if (lights !== null) s = { ...s, lights };
  if (s.place.at === "arrival") s = press(s, "on");
  const from = { lights: s.lights, containers: s.containers, blood: s.blood, parts: grafted(s) }, went: number[] = [];
  let turns = 0, struck = 0;
  const lay = stormedAt(from.lights);
  while (s.place.at === "fight" && turns < 60) {
    struck = Math.max(struck, STORMS.filter((at) => at > lay && at <= ((s.place.at === "fight" ? (s.place.fight as State).battle?.stormed : 0) ?? 0)).length);
    const now = s.place.fight as State, key = `f:${fight(now)}`;
    if (key === "f:end") { turns++; went.push(now.lights); }
    s = press(s, key);
  }
  const won = s.place.at === "end" && s.place.won;
  return { seed, boss, difficulty: s.difficulty, ...from, how: s.place.at === "fight" ? "long" : won ? (s.lights >= 40 ? "lit" : "broke") : s.lights <= -40 ? "fell" : "died", turns, struck, left: s.blood, went: [...went, s.lights] };
}

type Job = { readonly last: true; readonly step: number; readonly of: number; readonly argv: readonly string[] };
function work({ step, of }: Job): readonly unknown[] {
  tryOut(flag("try", ""));
  setShips(flag("set", "{}"), flag("difficulty", "hard") as Difficulty);
  const until = Date.now() + 1000 * Number(flag("seconds", "900")), out: unknown[] = [];
  if (process.argv.includes("--gather")) {
    const runs = Number(flag("runs", "40")), first = Number(flag("seed", "1"));
    for (let i = step; i < 6 * runs && out.length < Math.ceil(runs / of) && Date.now() < until; i += of) {
      const state = gather(first + i, flag("difficulty", "hard") as Difficulty, flag("taste", "looks") as "looks", flag("way", "QUICK") as Fighter, Number(flag("day", String(HABITS.day))));
      if (state !== null) out.push({ seed: first + i, state } satisfies Kept);
    }
    return out;
  }
  const kept = (JSON.parse(readFileSync(flag("with", ""), "utf8")) as Kept[]).map((k) => ({ ...k, state: broughtUp(book, k.state) }));
  const lights = flag("lights", "") === "" ? [null] : flag("lights", "").split(",").map(Number), times = Number(flag("times", "1"));
  const all = kept.flatMap((k) => flag("boss", "everythingInItsPlace,appeal").split(",").flatMap((boss) => lights.flatMap((l) => Array.from({ length: times }, (_, t) => [k, boss, l, t] as const))));
  // Each round one worker further: with three workers and three bosses each had one boss, and the slow one was counted least (2026-12-27).
  for (let i = 0; i < all.length && Date.now() < until; i++) { if ((i + Math.floor(i / of)) % of !== step) continue; const [k, boss, l, t] = all[i]!; out.push(battle(k, boss, flag("who", "TWO") as Fighter, l, t)); }
  return out;
}

const mean = (xs: readonly number[]): string => (xs.length === 0 ? "-" : (xs.reduce((a, b) => a + b, 0) / xs.length).toFixed(1));
const mid = (xs: readonly number[]): number => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)] ?? Number.NaN;
/** A line for each boss, and under it one for each band of lights she landed with. */
function told(rows: readonly Row[]): string {
  const line = (name: string, of: readonly Row[]): string => { const is = (how: Row["how"]): readonly Row[] => of.filter((r) => r.how === how), won = [...is("lit"), ...is("broke")]; return `${name.padEnd(34)}${String(of.length).padStart(5)}  won ${String(Math.round((100 * won.length) / of.length)).padStart(3)}%   lit ${String(is("lit").length).padStart(3)} in ${mean(is("lit").map((r) => r.turns)).padStart(4)}   broke ${String(is("broke").length).padStart(3)} in ${mean(is("broke").map((r) => r.turns)).padStart(4)}   died ${String(is("died").length).padStart(3)} in ${mean(is("died").map((r) => r.turns)).padStart(4)}   fell ${is("fell").length}  long ${is("long").length}   turns ${mean(of.map((r) => r.turns))}   blood ${mean(of.map((r) => r.blood))} to ${mean(won.map((r) => r.left))}   parts ${mid(of.map((r) => r.parts))}`; };
  const bands = [[21, 40, "over 20 lit"], [10, 20, "10 to 20"], [2, 9, "2 to 9"], [-1, 1, "none"], [-9, -2, "2 to 9 black"], [-40, -10, "10 black and more"]] as const, bosses = [...new Set(rows.map((r) => r.boss))];
  return [...bosses.flatMap((boss) => { const of = rows.filter((r) => r.boss === boss); return [line(boss, of), ...bands.flatMap(([from, to, name]) => { const at = of.filter((r) => r.lights >= from && r.lights <= to); return at.length === 0 ? [] : [line(`   ${name}`, at)]; })]; }), line("all", rows)].join("\n");
}

if (!isMainThread && workerData && "last" in (workerData as object)) parentPort?.postMessage(work(workerData as Job));
else if (import.meta.main) {
  const of = Number(flag("workers", "4")), began = Date.now();
  const all = (await Promise.all(Array.from({ length: of }, (_, step) => new Promise<readonly unknown[]>((good, bad) => { const w = new Worker(fileURLToPath(import.meta.url), { argv: process.argv.slice(2), workerData: { last: true, step, of, argv: [] } satisfies Job }); w.once("message", good); w.once("error", bad); })))).flat();
  const secs = Math.round((Date.now() - began) / 1000);
  if (process.argv.includes("--gather")) {
    const kept = (all as Kept[]).sort((a, b) => a.seed - b.seed), states = kept.map((k) => k.state);
    writeFileSync(flag("gather", ""), JSON.stringify(kept));
    console.log(`${kept.length} runs kept in ${secs} s: lights ${mean(states.map((s) => s.lights))}, containers ${mean(states.map((s) => s.containers))}, day ${mean(states.map((s) => s.day))}, blood ${mean(states.map((s) => s.blood))}, parts ${mean(states.map(grafted))}, blows ${mean(states.map((s) => harderAt(s.lights)))} harder`);
  } else {
    const rows = (all as Row[]).sort((a, b) => a.seed - b.seed);
    if (flag("keep", "") !== "") { if (!existsSync(flag("keep", ""))) writeFileSync(flag("keep", ""), ""); appendFileSync(flag("keep", ""), rows.map((r) => `${JSON.stringify(r)}\n`).join("")); }
    if (process.argv.includes("--turns")) for (const r of rows) console.log(r.seed, r.boss, r.how, `blood ${r.blood} to ${r.left}, lights ${r.went.join(" ")}`);
    console.log(`${rows.length} battles in ${secs} s\n${told(rows)}`);
  }
}
