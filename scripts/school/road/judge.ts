// The judge: how often a run that stands so between two fights is won from there on, played by the quick player.
//
//   node scripts/school/road/judge.ts fit [--from FILE]        fits it on the runs of gather.ts, says how well it foretells runs it has not seen, and writes judge.json
//
// A logistic sum over what the run has. What the game's own players have measured a card to be worth (health a fight) goes
// in as one number for the whole deck; what a single card or relic does beyond that is held near nothing until the runs say otherwise.

import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import { cardWorth, has, over, relicWorth, won } from "./yard.ts";
import type { Has, State } from "./yard.ts";
import { OUT } from "./gather.ts";
import type { Gathered } from "./gather.ts";

type Sum = Record<string, number>;
const FILE = join(import.meta.dirname, "judge.json");
const STOPS = 15;

/** What the judge adds up, by name. A name with a "~" is one card, relic or boss by itself. */
function parts(a: Has): Sum {
  const out: Sum = {}, p = a.day / STOPS, h = a.hp / a.most, count = (which: (c: string) => boolean) => a.cards.filter(which).length;
  const worths = a.cards.map((_, i) => cardWorth(a.cards, i)), sum = (xs: number[]) => xs.reduce((n, x) => n + x, 0);
  const [rest1 = 0, , rest4 = 0] = a.ahead, least = a.ahead[18] ?? 0, rests = a.ahead[19] ?? 0;
  const block: Sum = {
    one: 1, p, h, hh: h * h, hp: h * p, low: h < 0.35 ? 0.35 - h : 0, lowRest: (1 - h) * rest1, lowRest4: (1 - h) * rest4, most: a.most / 70 - 1, deck: sum(worths) / 10, deckP: (p * sum(worths)) / 10,
    good: sum(worths.sort((x, y) => y - x).slice(0, 8)) / 10, n: a.cards.length / 10 - 1.5, starters: count((c) => c === "cut" || c === "plate") / 5, better: count((c) => c.endsWith("+")) / 5,
    relics: sum(a.relics.map(relicWorth)) / 10, relicsP: (p * sum(a.relics.map(relicWorth))) / 10, jars: a.jars / 2, gold: a.gold / 40, goldP: (p * a.gold) / 40, least: least / 8, rests: rests / 2,
  };
  for (const [k, v] of Object.entries(block)) out[`${a.act}.${k}`] = v;
  a.ahead.slice(0, 18).forEach((v, i) => { if (v !== 0) out[`ahead${i}`] = v * 0.5; });
  out[`~boss ${a.boss}`] = 1;
  for (const c of a.cards) out[`~${c}`] = (out[`~${c}`] ?? 0) + 1;
  for (const r of a.relics) out[`~relic ${r}`] = 1;
  return out;
}

const chance = (x: number): number => 1 / (1 + Math.exp(-x));
let two: readonly Sum[] | null = null;
/**
 * The share of runs won from here on, as each of two judges says it. They were fitted on different runs, so what the one likes
 * too well the other does not: the best choice is looked for by the one and counted by the other (measure.ts).
 */
export function judge(s: State): readonly [number, number] {
  if (over(s)) return won(s) ? [1, 1] : [0, 0];
  two ??= JSON.parse(readFileSync(FILE, "utf8")) as Sum[];
  const x = Object.entries(parts(has(s))), by = (w: Sum) => chance(x.reduce((n, [k, v]) => n + (w[k] ?? 0) * v, 0));
  return [by(two[0]!), by(two[1]!)];
}

/** A state to learn from: what it adds up, by number and value, and whether its run was won. */
type Seen = { n: number; at: Uint16Array; of: Float64Array; won: number };

/** Newton's steps for a logistic sum, each weight held to nothing by `held`. */
function fitted(rows: readonly Seen[], held: readonly number[]): Float64Array {
  const N = held.length, w = new Float64Array(N);
  for (let round = 0; round < 12; round++) {
    const H = Array.from({ length: N }, () => new Float64Array(N)), g = new Float64Array(N);
    for (let i = 0; i < N; i++) { H[i]![i] = held[i]!; g[i] = -held[i]! * w[i]!; }
    for (const { at, of, won } of rows) {
      const p = said(w, { at, of }), k = p * (1 - p), d = won - p;
      for (let a = 0; a < at.length; a++) {
        const i = at[a]!, row = H[i]!, kv = k * of[a]!;
        g[i]! += d * of[a]!;
        for (let b = 0; b < at.length; b++) if (at[b]! <= i) row[at[b]!]! += kv * of[b]!;
      }
    }
    // Cholesky, then the two sweeps.
    for (let i = 0; i < N; i++) for (let j = 0; j <= i; j++) {
      let sum = H[i]![j]!;
      for (let k = 0; k < j; k++) sum -= H[i]![k]! * H[j]![k]!;
      H[i]![j] = i === j ? Math.sqrt(sum) : sum / H[j]![j]!;
    }
    for (let i = 0; i < N; i++) { for (let k = 0; k < i; k++) g[i]! -= H[i]![k]! * g[k]!; g[i]! /= H[i]![i]!; }
    for (let i = N - 1; i >= 0; i--) { for (let k = i + 1; k < N; k++) g[i]! -= H[k]![i]! * g[k]!; g[i]! /= H[i]![i]!; }
    for (let i = 0; i < N; i++) w[i]! += g[i]!;
    if (g.every((x) => Math.abs(x) < 1e-3)) break;
  }
  return w;
}
function said(w: Float64Array, { at, of }: Pick<Seen, "at" | "of">): number {
  let sum = 0;
  for (let a = 0; a < at.length; a++) sum += w[at[a]!]! * of[a]!;
  return chance(sum);
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const i = process.argv.indexOf("--from"), file = i < 0 ? OUT : process.argv[i + 1]!;
  if (!existsSync(file)) throw new Error(`no runs at ${file}: gather.ts plays them`);
  const names: string[] = [], number = new Map<string, number>();
  const numberOf = (name: string): number => { if (!number.has(name)) { number.set(name, names.length); names.push(name); } return number.get(name)!; };
  let runs = 0, wins = 0;
  const all = readFileSync(file, "utf8").split("\n").filter(Boolean).flatMap((l): Seen[] => {
    const r = JSON.parse(l) as Gathered;
    runs++;
    wins += Number(r.won);
    return r.stood.map((a) => { const x = Object.entries(parts(a)); return { n: r.n, at: Uint16Array.from(x, ([k]) => numberOf(k)), of: Float64Array.from(x, ([, v]) => v), won: Number(r.won) }; });
  });
  const by = (held: number) => names.map((n) => (n.startsWith("~") ? held : 1)), seen = all.filter((r) => r.n % 5 !== 0), unseen = all.filter((r) => r.n % 5 === 0);
  const miss = (w: Float64Array) => unseen.reduce((n, r) => { const p = said(w, r); return n - Math.log(r.won === 1 ? p : 1 - p); }, 0) / unseen.length;
  const base = seen.reduce((n, r) => n + r.won, 0) / seen.length;
  console.log(`${runs} runs, ${wins} won; ${seen.length} states to learn from, ${unseen.length} to try it on`);
  console.log(`missed by, a state (0 is a prophet): always the same number ${(unseen.reduce((n, r) => n - Math.log(r.won === 1 ? base : 1 - base), 0) / unseen.length).toFixed(4)}`);
  const NEVER = 1e9;
  console.log(`  place and health alone: ${miss(fitted(seen, names.map((n) => (/^\d\.(one|p|h|hh|hp|low)$/.test(n) ? 1 : NEVER)))).toFixed(4)}`);
  let best = { off: Infinity, held: 0, w: new Float64Array() };
  for (const held of [NEVER, 5000, 1500, 500]) {
    const w = fitted(seen, by(held)), off = miss(w);
    console.log(held === NEVER ? `  and the deck, relics, road: ${off.toFixed(4)}` : `  and each card by itself, held by ${held}: ${off.toFixed(4)}`);
    if (off < best.off) best = { off, held, w };
  }
  console.log("said, and came (runs it had not seen):");
  for (let k = 0; k < 10; k++) {
    const these = unseen.map((r) => ({ p: said(best.w, r), won: r.won })).filter((r) => Math.min(9, Math.floor(10 * r.p)) === k), share = (f: (r: { p: number; won: number }) => number) => (100 * these.reduce((n, r) => n + f(r), 0) / these.length).toFixed(0);
    if (these.length > 0) console.log(`  ${10 * k}-${10 * k + 10}: ${share((r) => r.p)} -> ${share((r) => r.won)} (${these.length})`);
  }
  // The two judges: each on every second run.
  const judges = [0, 1].map((half) => fitted(all.filter((r) => (r.n >> 1) % 2 === half), by(best.held)));
  writeFileSync(FILE, `${JSON.stringify(judges.map((w) => Object.fromEntries(names.map((n, i) => [n, Number(w[i]!.toFixed(4))]))))}\n`);
}
