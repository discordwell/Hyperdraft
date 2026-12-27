// Whole runs for the comic between the acts: the game's own players play, the log is written as the page writes it, and at
// each act's end stands what is told of it.
//
//   node players/sagas.ts [--runs 20] [--seed 1] [--who QUICK,TWO] [--difficulty hard,regular] [--day 14] [--json FILE]
//
// With --json the stories go into a file for the viewer (client/comic/alone/saga.html?of=FILE).

import { writeFileSync } from "node:fs";
import { EMPTY, type Fought, type Log, foughtIn, noted, tells, turned } from "../client/comic/saga/log.ts";
import { drama } from "../client/comic/saga/reckon.ts";
import { type Told, storyOf, waitsFor } from "../client/comic/saga/story.ts";
import { engine } from "../client/engine.ts";
import { book, tongue } from "../content/game.ts";
import type { ActionKey } from "../../../packages/shell/src/engine.ts";
import type { Observation } from "../rules/observe.ts";
import type { Difficulty, RunState } from "../rules/types.ts";
import { HABITS } from "./captain.ts";
import type { Fighter } from "./fighter.ts";
import { pilot } from "./run.ts";

/** What the page would show after a step, as far as the log reads it. In a fight all that a hand could do now is not worked out: that alone takes ten times as long as the step. */
function seenAfter(s: RunState, was: Observation): Observation {
  if (s.place.at !== "fight" || s.place.fight === null || s.asks.length > 0 || !("at" in was.page) || was.page.at !== "fight" || was.page.fight === null) return engine.observe(s);
  return { ...was, day: s.day, lights: s.lights, blood: s.blood, bloodMax: s.bloodMax, containers: s.containers, tally: s.tally, legal: [], page: { ...was.page, fight: s.place.fight } };
}
export type Run = { readonly seed: number; readonly who: string; readonly difficulty: Difficulty; readonly won: boolean; readonly acts: readonly { readonly told: Told; readonly fights: readonly Fought[] }[]; readonly end: Observation; readonly log: Log; /** What she carried when each day was first seen, and as each fight began: read off the run itself, for whoever checks what is told. */ readonly carried: ReadonlyMap<number, readonly number[]> };
export function sagaOf(seed: number, difficulty: Difficulty, who: Fighter, day: number): Run {
  const go = pilot({ ...HABITS, day }, who, seed), acts: Run["acts"][number][] = [], starter = new Set<string>(book.starter);
  let s = engine.newRun({ seed, difficulty, variant: null }, engine.profiles.fresh), obs = engine.observe(s), l: Log = EMPTY, turns = 0; const carried = new Map<number, number[]>([[obs.day, [obs.containers]]]);
  const ends = (at: Observation, next: Observation | null): void => { acts.push({ told: storyOf(l, at, starter, next === null ? null : waitsFor(at)), fights: foughtIn(l.steps, l.act) }); l = tells(l, acts.at(-1)!.told); };
  for (let steps = 0; steps < 20_000 && !("at" in obs.page && obs.page.at === "end"); steps++) {
    const key = go(s); turns = key === "f:end" ? turns + 1 : key.startsWith("f:") ? turns : 0; if (turns > 60) break;
    const r = engine.step(s, key as ActionKey); if (!r.ok) throw new Error(`seed ${seed}: ${r.reason}`);
    const now = seenAfter(r.state, obs); l = noted(l, { key, before: obs, after: now, events: r.log.filter((x) => "e" in x) as never });
    if (now.day !== obs.day || r.log.some((x) => "e" in x && x.e === "fightBegun")) carried.set(now.day, [...(carried.get(now.day) ?? []), now.containers]);
    if (now.act !== obs.act) { ends(obs, now); l = turned(l, now); }
    s = r.state; obs = now;
  }
  if (foughtIn(l.steps, l.act).length > 0) ends(obs, null);
  return { seed, who, difficulty, won: "at" in obs.page && obs.page.at === "end" && obs.page.won, acts, end: obs, log: l, carried };
}

if (import.meta.main) {
  const flag = (name: string, or: string): string => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? or : (process.argv[i + 1] ?? or); }, whos = flag("who", "QUICK,TWO").split(",") as Fighter[], hard = flag("difficulty", "hard,regular").split(",") as Difficulty[], days = flag("day", "14").split(",").map(Number);
  const seeds = flag("seeds", "") === "" ? Array.from({ length: Number(flag("runs", "20")) }, (_, i) => Number(flag("seed", "1")) + i) : flag("seeds", "").split(",").map(Number), runs = seeds.map((seed, i) => sagaOf(seed, hard[i % hard.length]!, whos[Math.floor(i / hard.length) % whos.length]!, days[i % days.length]!));
  for (const r of runs) for (const { told, fights } of r.acts) console.log(`${r.seed} ${r.who} ${r.difficulty}, act ${told.act}${r.won ? ", won in the end" : ""}: ${told.shape.toUpperCase()}\n${fights.map((f) => `    day ${f.day} ${tongue.name(f.group)}, ${f.long} turns, blood ${f.blood} to ${f.low} to ${f.left} of ${f.max}, ${f.end}: ${drama(f).toFixed(1)}`).join("\n")}\n  told: ${told.scenes.map((s) => s.s).join(" ")}`);
  if (flag("json", "") !== "") writeFileSync(flag("json", ""), JSON.stringify({ title: "Pages between the acts", all: runs.map((r) => ({ name: `Run ${r.seed}, ${r.who}, ${r.difficulty}${r.won ? ", won" : ""}`, told: r.acts.map((a) => a.told), ...("at" in r.end.page && r.end.page.at === "end" ? { last: { how: r.won ? "won" : r.end.lights <= -r.end.lightsMax ? "taken" : "lost", lights: r.end.lights, form: r.end.city + r.end.day, aboard: r.end.people.map((p) => ({ id: p.id, name: tongue.name(p.id) })), flagship: r.end.last, ...((k) => (k === undefined ? {} : { by: { kind: k, name: tongue.name(k) } }))(r.log.steps.length === 0 ? undefined : r.end.tally.lostTo === null ? undefined : (book.groups[r.end.tally.lostTo]?.foes[0])) } } : {}) })) }));
}
