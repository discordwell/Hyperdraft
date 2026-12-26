// Whole runs for the comic: the game's own players play, the ledger is written as the page writes it, and at each act's
// end stands what was true of it.
//
//   node players/comics.ts [--runs 40] [--seed 1] [--difficulty regular,hard] [--who TWO,QUICK] [--day 14,8,20] [--json FILE] [--share]
//
// A player in Node takes no time and takes nothing back. So each choice gets a time as people have them (most are short,
// one in twelve is long), and one in twenty is taken back: both from the run's own number, the same each time.

import { writeFileSync } from "node:fs";
import { factsOf } from "../client/comic/chapter/facts.ts";
import { EMPTY, type Ledger, type Told, noted, turned } from "../client/comic/chapter/ledger.ts";
import { drawnFor } from "../client/comic/chapter/page.ts";
import { tell, truths } from "../client/comic/chapter/tell.ts";
import { engine } from "../client/engine.ts";
import type { ActionKey } from "../../../packages/shell/src/engine.ts";
import type { Observation } from "../rules/observe.ts";
import type { Difficulty, RunState } from "../rules/types.ts";
import { HABITS } from "./captain.ts";
import type { Fighter } from "./fighter.ts";
import { pilot } from "./run.ts";

const flag = (name: string, or: string): string => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? or : (process.argv[i + 1] ?? or); };
/** Even numbers from 0 to 1, the same for the same start. */
function dice(seed: number): () => number { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

/**
 * What the page would show after a step, as far as the ledger reads it. In a fight all that a hand could do now is not
 * worked out, for nobody presses here: that alone takes ten times as long as the step.
 */
function seenAfter(s: RunState, was: Observation): Observation {
  if (s.place.at !== "fight" || s.place.fight === null || s.asks.length > 0 || !("at" in was.page) || was.page.at !== "fight" || was.page.fight === null) return engine.observe(s);
  return { ...was, day: s.day, lights: s.lights, blood: s.blood, bloodMax: s.bloodMax, containers: s.containers, tally: s.tally, legal: [], page: { ...was.page, fight: s.place.fight } };
}

export type Page = { readonly seed: number; readonly act: number; readonly told: Told; readonly true: readonly string[]; readonly won: boolean };
/** `used`: the words this device has shown, over all its runs. */
export function comicsOf(seed: number, difficulty: Difficulty, who: Fighter, day: number, used: Record<string, number> = {}): readonly Page[] {
  const roll = dice(seed * 7919), go = pilot({ ...HABITS, day }, who, seed), pages: Page[] = [];
  let s = engine.newRun({ seed, difficulty, variant: null }, engine.profiles.fresh), obs = engine.observe(s), l: Ledger = EMPTY, turns = 0;
  const ms = (): number => (roll() < 1 / 12 ? 25_000 + 60_000 * roll() : 2500 + 6000 * roll());
  for (let steps = 0; steps < 20_000 && !("at" in obs.page && obs.page.at === "end"); steps++) {
    const key = go(s);
    turns = key === "f:end" ? turns + 1 : key.startsWith("f:") ? turns : 0;
    if (turns > 60) break;
    if (!key.startsWith("f:") && !("at" in obs.page && obs.page.at === "chart") && roll() < 1 / 20) {
      const others = obs.legal.filter((a) => a.key !== key), other = others[Math.floor(roll() * others.length)], r = other === undefined ? null : engine.step(s, other.key as ActionKey);
      if (r !== null && r.ok) l = noted(l, { key: other!.key, before: obs, after: seenAfter(r.state, obs), events: r.log.filter((x) => "e" in x) as never }, ms());
    }
    const r = engine.step(s, key as ActionKey);
    if (!r.ok) throw new Error(`seed ${seed}: ${r.reason}`);
    const now = seenAfter(r.state, obs);
    l = noted(l, { key, before: obs, after: now, events: r.log.filter((x) => "e" in x) as never }, ms());
    if (now.act !== obs.act) {
      const f = factsOf(l, obs, now), told = { ...tell(f, l.told, used, drawnFor), last: now.last };
      for (const b of told.beats) used[`${b.id}/${b.form}`] = (used[`${b.id}/${b.form}`] ?? 0) + 1;
      pages.push({ seed, act: obs.act, told, true: truths(f).map((t) => t.id), won: false });
      l = turned(l, told, now);
    }
    s = r.state; obs = now;
  }
  const won = "at" in obs.page && obs.page.at === "end" && obs.page.won;
  return pages.map((p) => ({ ...p, won }));
}

if (import.meta.main) {
  const runs = Number(flag("runs", "40")), first = Number(flag("seed", "1")), all: Page[] = [], began = Date.now();
  const used: Record<string, number> = {}, days = flag("day", "14").split(",").map(Number), hard = flag("difficulty", "regular").split(",") as Difficulty[], who = flag("who", "TWO").split(",") as Fighter[];
  // With several players, difficulties and paces they take turns.
  for (let i = 0; i < runs; i++) all.push(...comicsOf(first + i, hard[i % hard.length]!, who[i % who.length]!, days[i % days.length]!, used));
  const count = new Map<string, readonly [number, number]>();
  for (const p of all) for (const id of p.true) { const [a, b] = count.get(id) ?? [0, 0]; count.set(id, p.act === 1 ? [a + 1, b] : [a, b + 1]); }
  const of = [1, 2].map((a) => all.filter((p) => p.act === a).length);
  console.log(`${runs} runs, ${all.length} pages, ${Math.round((Date.now() - began) / 1000)} s\n\nTRUE AT AN ACT'S END   act 1  act 2   in a hundred`);
  for (const [id, [a, b]] of [...count].sort((x, y) => x[1][0] + x[1][1] - y[1][0] - y[1][1])) console.log(`${id.padEnd(22)}${String(a).padStart(5)}${String(b).padStart(7)}${String(Math.round((100 * (a + b)) / all.length)).padStart(9)}`);
  console.log(`\npages: ${of.join(" and ")}. True of a page: ${(all.reduce((n, p) => n + p.true.length, 0) / Math.max(1, all.length)).toFixed(1)}`);
  // The table is a mean of whatever players and settings were asked for: two numbers a beat, one an act, never under 1.
  if (process.argv.includes("--share")) writeFileSync(new URL("../client/comic/chapter/share.json", import.meta.url), `{\n${[...count].sort(([a], [b]) => (a < b ? -1 : 1)).map(([id, n]) => `  "${id}": [${n.map((x, i) => Math.max(1, Math.round((100 * x) / Math.max(1, of[i]!)))).join(", ")}]`).join(",\n")}\n}\n`);
  if (flag("json", "") !== "") writeFileSync(flag("json", ""), JSON.stringify(all));
}
