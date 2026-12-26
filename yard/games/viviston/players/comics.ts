// Whole runs for the comic: the game's own players play, the ledger is written as the page writes it, and at each act's
// end stands what was true of it.
//
//   node players/comics.ts [--runs 40] [--seed 1] [--difficulty regular] [--who TWO] [--day 14] [--json FILE]
//
// A player in Node takes no time and takes nothing back. So each choice gets a time as people have them (most are short,
// one in twelve is long), and one in twenty is taken back: both from the run's own number, the same each time.

import { writeFileSync } from "node:fs";
import { factsOf } from "../client/comic/chapter/facts.ts";
import { EMPTY, type Ledger, type Told, noted, turned } from "../client/comic/chapter/ledger.ts";
import { tell, truths } from "../client/comic/chapter/tell.ts";
import { engine } from "../client/engine.ts";
import type { ActionKey } from "../../../packages/shell/src/engine.ts";
import type { Difficulty } from "../rules/types.ts";
import { HABITS } from "./captain.ts";
import type { Fighter } from "./fighter.ts";
import { pilot } from "./run.ts";

const flag = (name: string, or: string): string => { const i = process.argv.indexOf(`--${name}`); return i < 0 ? or : (process.argv[i + 1] ?? or); };
/** Even numbers from 0 to 1, the same for the same start. */
function dice(seed: number): () => number { let a = seed >>> 0; return () => { a = (a + 0x6d2b79f5) >>> 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; }

export type Page = { readonly seed: number; readonly act: number; readonly told: Told; readonly true: readonly string[]; readonly won: boolean };
export function comicsOf(seed: number, difficulty: Difficulty, who: Fighter, day: number): readonly Page[] {
  const roll = dice(seed * 7919), go = pilot({ ...HABITS, day }, who, seed), pages: Page[] = [], used: Record<string, number> = {};
  let s = engine.newRun({ seed, difficulty, variant: null }, engine.profiles.fresh), obs = engine.observe(s), l: Ledger = EMPTY, turns = 0;
  const ms = (): number => (roll() < 1 / 12 ? 25_000 + 60_000 * roll() : 2500 + 6000 * roll());
  for (let steps = 0; steps < 20_000 && !("at" in obs.page && obs.page.at === "end"); steps++) {
    const key = go(s);
    turns = key === "f:end" ? turns + 1 : key.startsWith("f:") ? turns : 0;
    if (turns > 60) break;
    if (!key.startsWith("f:") && !("at" in obs.page && obs.page.at === "chart") && roll() < 1 / 20) {
      const others = obs.legal.filter((a) => a.key !== key), other = others[Math.floor(roll() * others.length)], r = other === undefined ? null : engine.step(s, other.key as ActionKey);
      if (r !== null && r.ok) l = noted(l, { key: other!.key, before: obs, after: engine.observe(r.state), events: r.log.filter((x) => "e" in x) as never }, ms());
    }
    const r = engine.step(s, key as ActionKey);
    if (!r.ok) throw new Error(`seed ${seed}: ${r.reason}`);
    const now = engine.observe(r.state);
    l = noted(l, { key, before: obs, after: now, events: r.log.filter((x) => "e" in x) as never }, ms());
    if (now.act !== obs.act) {
      const f = factsOf(l, obs, now), told = tell(f, l.told, used, () => true);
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
  for (let i = 0; i < runs; i++) all.push(...comicsOf(first + i, flag("difficulty", "regular") as Difficulty, flag("who", "TWO") as Fighter, Number(flag("day", "14"))));
  const count = new Map<string, readonly [number, number]>();
  for (const p of all) for (const id of p.true) { const [a, b] = count.get(id) ?? [0, 0]; count.set(id, p.act === 1 ? [a + 1, b] : [a, b + 1]); }
  const of = [1, 2].map((a) => all.filter((p) => p.act === a).length);
  console.log(`${runs} runs, ${all.length} pages, ${Math.round((Date.now() - began) / 1000)} s\n\nTRUE AT AN ACT'S END   act 1  act 2   in a hundred`);
  for (const [id, [a, b]] of [...count].sort((x, y) => x[1][0] + x[1][1] - y[1][0] - y[1][1])) console.log(`${id.padEnd(22)}${String(a).padStart(5)}${String(b).padStart(7)}${String(Math.round((100 * (a + b)) / all.length)).padStart(9)}`);
  console.log(`\npages: ${of.join(" and ")}. True of a page: ${(all.reduce((n, p) => n + p.true.length, 0) / Math.max(1, all.length)).toFixed(1)}`);
  if (flag("json", "") !== "") writeFileSync(flag("json", ""), JSON.stringify(all));
}
