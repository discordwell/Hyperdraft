// pairs.ts: what every two relics, and every relic with every card, are worth together beyond the two alone. Run in yard/:
//
//   node tools/pairs/pairs.ts built FROM N BOARDS... > rows      N fights in decks built for the pairs (built.ts)
//   node tools/pairs/pairs.ts all FROM N BOARDS...  > rows       N fights in decks as runs had them, twelve relics and six cards by lot
//   node tools/pairs/pairs.ts these LIST FROM N BOARDS... > rows the same, each with eight pairs of LIST in them, one half, both or none by lot
//   node tools/pairs/pairs.ts read ROWS...                       the best pairs of `all`, best first
//   node tools/pairs/pairs.ts weigh LIST ROWS...                 the pairs of LIST, best first, with what each half is worth
//   node tools/pairs/pairs.ts weigh built ROWS...                every pair of `built` by what the two do a turn beyond either
//                                                               without the other, best first (TOP=30 of them)
//
//   AT=3,17,41  plays those fights alone: the same ones, dealt alike, before a change and after it.
//
// LIST has a pair a line, "relic relic" or "relic card", by their ids. A fight is a hard case or a boss as a real run met it
// (runs.ts), with that run's deck, its relics changed for those of the lot and health enough to see how much it would have
// cost. Since the halves are dealt by lot, a pair's extra is what is left of a fight once the case and each half are taken off.
//
// Worth is in health: what was kept, and FOUR for each turn sooner, which is about what a turn of these fights costs.

import { readFileSync } from "node:fs";
import { BUILT } from "./built.ts";
import { begun, boardsIn, fight, noir, player } from "./fight.ts";

export const TURN = 4;
const { relics, cards } = noir.content;
/** What works in a fight, or gives a run its fights: all that is dealt or sold. */
const RELICS = Object.values(relics).filter((r) => (r.place === undefined || (r.place.at === "case" && r.place.too === true)) && !["wanted_poster", "pullman_ticket", "forged_library_card", "pawnbrokers_loupe", "shoeshine_kit"].includes(r.id)).map((r) => r.id as string);
const POOL = Object.values(cards).filter((c) => c.type !== "junk" && ["common", "uncommon", "rare"].includes(c.rarity)).map((c) => c.id as string);
const inPool = new Set(POOL);
export const isRelic = (id: string): boolean => relics[id as never] !== undefined;
const isHabit = (id: string): boolean => cards[id as never]?.type === "habit";
export const nameOf = (id: string): string => (relics[id as never] ?? cards[id as never])!.name;

/** `d`: the sort of deck it was built for. */
type Row = { readonly c: string; readonly act: number; readonly d?: string; readonly r: readonly string[]; readonly k: readonly string[]; readonly put: readonly string[]; readonly cost: number; readonly turns: number; readonly did?: Readonly<Record<string, number>> };
const worth = (x: Row): number => -x.cost - TURN * x.turns;

/** A stream of its own for each fight, so any slice of them can be played by itself. */
function lot(seed: number): (n: number) => number {
  let x = (Math.imul(seed + 1, 2654435761) ^ 0x5bd1e995) >>> 0;
  return (n) => { x = (x + 0x6d2b79f5) >>> 0; let t = Math.imul(x ^ (x >>> 15), 1 | x); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) % n; };
}
const some = (from: readonly string[], n: number, rnd: (n: number) => number): string[] => { const out = new Set<string>(); while (out.size < n) out.add(from[rnd(from.length)]!); return [...out]; };
export const listIn = (file: string): (readonly [string, string])[] => readFileSync(file, "utf8").split("\n").map((l) => l.trim().split(/\s+/)).filter((p) => p.length >= 2 && !p[0]!.startsWith("#")).map(([a, b]) => { nameOf(a!); nameOf(b!); return [a!, b!] as const; });
const rowsIn = (files: readonly string[]): Row[] => files.flatMap((f) => readFileSync(f, "utf8").split("\n").filter((l) => l.startsWith("{")).map((l) => JSON.parse(l) as Row));
const mean = (v: readonly number[]): number => v.reduce((a, b) => a + b, 0) / Math.max(1, v.length);

type Lot = { readonly relics: readonly string[]; readonly cards: readonly string[]; readonly habits?: readonly string[]; readonly d?: string };
function play(from: number, n: number, files: readonly string[], acts: readonly number[], put: (rnd: (n: number) => number, i: number) => Lot): void {
  const boards = files.flatMap(boardsIn).filter((b) => acts.includes(b.act) && (b.kind === "hard" || b.kind === "boss" || (b.act > 1 && b.kind === "midpoint")));
  const bot = player();
  const at = process.env["AT"]?.split(",").map(Number) ?? Array.from({ length: n }, (_, j) => from + j);
  for (const i of at) {
    const rnd = lot(i); const b = boards[rnd(boards.length)]!; const p = put(rnd, i);
    const f = fight(begun(b, { relics: p.relics, cards: p.cards, habits: p.habits ?? [], only: true, hp: 150, maxHp: 150 }, i), bot);
    const own = p.d === undefined ? Object.values(b.run.deck).filter((c) => c.lifetime === "run" && inPool.has(c.card)).map((c) => c.card as string) : [];
    console.log(JSON.stringify({ c: b.c.startsWith("the_ashworth_house") ? "the_ashworth_house" : b.c, act: b.act, ...(p.d === undefined ? {} : { d: p.d }), r: p.relics, k: [...new Set([...own, ...p.cards, ...(p.habits ?? [])])], put: p.cards, cost: f.cost, turns: f.turns, ...(p.d === undefined ? {} : { did: Object.fromEntries(Object.entries(f.did).map(([k, v]) => [k, Math.round(v * 10) / 10])) }) } satisfies Row));
  }
}

/** Least squares over what each row has: a value and its error for each name. */
function solve(names: readonly string[], has: readonly (readonly number[])[], y: readonly number[]): { readonly beta: readonly number[]; readonly se: readonly number[] } {
  const N = names.length; const A = Array.from({ length: N }, () => new Float64Array(N + 1));
  has.forEach((h, i) => { for (const a of h) { for (const b of h) A[a]![b]! += 1; A[a]![N]! += y[i]!; } });
  for (let i = 0; i < N; i++) A[i]![i]! += names[i]!.startsWith("case ") ? 0.01 : 1;
  const inv = Array.from({ length: N }, (_, i) => { const e = new Float64Array(N); e[i] = 1; return e; });
  for (let i = 0; i < N; i++) { const p = A[i]![i]!; for (let j = 0; j <= N; j++) A[i]![j]! /= p; for (let j = 0; j < N; j++) inv[i]![j]! /= p; for (let r = 0; r < N; r++) if (r !== i) { const f = A[r]![i]!; if (f !== 0) { for (let j = 0; j <= N; j++) A[r]![j]! -= f * A[i]![j]!; for (let j = 0; j < N; j++) inv[r]![j]! -= f * inv[i]![j]!; } } }
  const beta = A.map((row) => row[N]!); const res = y.map((v, i) => v - has[i]!.reduce((s, k) => s + beta[k]!, 0)); const s2 = res.reduce((s, x) => s + x * x, 0) / Math.max(1, y.length - N);
  return { beta, se: inv.map((row, i) => Math.sqrt(s2 * row[i]!)) };
}
/** The pairs of `pairs` best first, over rows of one sort. */
function weighed(rows: readonly Row[], pairs: readonly (readonly [string, string])[]) {
  const halves = new Set(pairs.flat());
  const names = [...new Set(rows.map((x) => `case ${x.c}`)), ...halves, ...pairs.map((p) => p.join(" "))]; const at = new Map(names.map((n, i) => [n, i]));
  const has = rows.map((x) => { const got = new Set([...x.r, ...x.k].filter((h) => halves.has(h))); return [at.get(`case ${x.c}`)!, ...[...got].map((h) => at.get(h)!), ...pairs.filter(([a, b]) => got.has(a) && got.has(b)).map((p) => at.get(p.join(" "))!)]; });
  const { beta, se } = solve(names, has, rows.map(worth));
  return pairs.map(([a, b]) => { const k = at.get(`${a} ${b}`)!; return { a, b, extra: beta[k]!, se: se[k]!, wa: beta[at.get(a)!]!, wb: beta[at.get(b)!]!, n: has.filter((h) => h.includes(k)).length }; }).sort((x, y) => y.extra - x.extra);
}
/**
 * What two halves do a turn, in health, beyond what each does without the other: the rest of the sort's halves are there or
 * not by lot either way, so the four parts of the fights differ in these two alone.
 */
function fed(rows: readonly Row[], a: string, b: string): { readonly more: number; readonly se: number; readonly both: number; readonly n: number } {
  const part = (x: boolean, y: boolean) => rows.filter((r) => (r.r.includes(a) || r.k.includes(a)) === x && (r.r.includes(b) || r.k.includes(b)) === y);
  const did = (r: Row, id: string): number => (r.did?.[id] ?? 0) / Math.max(1, r.turns);
  const both = part(true, true); let more = 0, v = 0;
  for (const [id, without] of [[a, part(true, false)], [b, part(false, true)]] as const) {
    const x = both.map((r) => did(r, id)), y = without.map((r) => did(r, id)); const mx = mean(x), my = mean(y);
    more += mx - my; v += mean(x.map((t) => (t - mx) ** 2)) / Math.max(1, x.length) + mean(y.map((t) => (t - my) ** 2)) / Math.max(1, y.length);
  }
  return { more, se: Math.sqrt(v), both: mean(both.map((r) => did(r, a) + did(r, b))), n: both.length };
}
const line = (p: ReturnType<typeof weighed>[number]): string => `${p.a} ${p.b}  # ${nameOf(p.a)} + ${nameOf(p.b)}  extra ${p.extra.toFixed(1)} +-${p.se.toFixed(1)}  alone ${p.wa.toFixed(1)}, ${p.wb.toFixed(1)}  both ${(p.extra + p.wa + p.wb).toFixed(1)}  n ${p.n}`;

const [mode, ...rest] = process.argv.slice(2);
if (import.meta.main && mode === "all") {
  const [from, n, ...files] = rest as [string, string, ...string[]];
  play(Number(from), Number(n), files, [1, 2, 3], (rnd) => ({ relics: some(RELICS, 12, rnd), cards: some(POOL, 6, rnd) }));
} else if (import.meta.main && mode === "built") {
  const [from, n, ...files] = rest as [string, string, ...string[]];
  play(Number(from), Number(n), files, [1, 2], (rnd, i) => {
    const d = BUILT[i % BUILT.length]!; const in_ = d.halves.filter(() => rnd(2) === 0);
    return { d: d.name, relics: in_.filter(isRelic), habits: in_.filter(isHabit), cards: [...d.feeds, ...in_.filter((x) => !isRelic(x) && !isHabit(x))] };
  });
} else if (import.meta.main && mode === "these") {
  const [list, from, n, ...files] = rest as [string, string, string, ...string[]];
  const pairs = listIn(list);
  play(Number(from), Number(n), files, [1, 2, 3], (rnd) => {
    const r = new Set<string>(), k = new Set<string>();
    for (let j = 0; j < 8; j++) {
      const [a, b] = pairs[rnd(pairs.length)]!; const d = rnd(10);
      for (const x of [...(d < 7 ? [a] : []), ...(d < 4 || (d >= 7 && d < 10) ? [b] : [])]) (isRelic(x) ? r : k).add(x);
    }
    return { relics: [...r], cards: [...k] };
  });
} else if (import.meta.main && mode === "read") {
  const rows = rowsIn(rest);
  // Main effects by turns: the case, each relic, each card, until they settle.
  const eff = new Map<string, number>(); const keys = (x: Row): string[] => [`case ${x.c}`, ...x.r, ...x.k];
  const on = new Map<string, number[]>(); rows.forEach((x, i) => { for (const k of keys(x)) { const at = on.get(k); if (at === undefined) on.set(k, [i]); else at.push(i); } });
  const all = mean(rows.map(worth)); const left = rows.map((x) => worth(x) - all);
  for (let round = 0; round < 30; round++) for (const [k, at] of on) { let s = 0; for (const i of at) s += left[i]!; const d = s / (at.length + 6); eff.set(k, (eff.get(k) ?? 0) + d); for (const i of at) left[i]! -= d; }
  const sd = Math.sqrt(mean(left.map((x) => x * x)));
  const pair = new Map<string, { n: number; s: number }>();
  rows.forEach((x, i) => { for (let a = 0; a < x.r.length; a++) { for (let b = a + 1; b < x.r.length; b++) { const k = [x.r[a]!, x.r[b]!].sort().join(" "); const p = pair.get(k) ?? { n: 0, s: 0 }; p.n++; p.s += left[i]!; pair.set(k, p); } for (const c of x.k) { const k = `${x.r[a]!} ${c}`; const p = pair.get(k) ?? { n: 0, s: 0 }; p.n++; p.s += left[i]!; pair.set(k, p); } } });
  console.log(`# ${rows.length} fights, cost ${mean(rows.map((x) => x.cost)).toFixed(1)}, turns ${mean(rows.map((x) => x.turns)).toFixed(1)}, what is left of a fight ${sd.toFixed(1)}`);
  const top = Number(process.env["TOP"] ?? 150);
  const out = [...pair].map(([k, { n, s }]) => ({ k, n, extra: s / (n + 10), z: s / Math.sqrt(n) / sd })).filter((p) => p.n >= 12).sort((a, b) => b.z - a.z);
  for (const p of out.slice(0, top)) console.log(`${p.k}  # ${p.k.split(" ").map(nameOf).join(" + ")}  n ${p.n}  extra ${p.extra.toFixed(1)}  z ${p.z.toFixed(1)}`);
} else if (import.meta.main && mode === "weigh") {
  const [list, ...files] = rest as [string, ...string[]];
  const rows = rowsIn(files); console.log(`# ${rows.length} fights`);
  if (list !== "built") for (const p of weighed(rows, listIn(list))) console.log(line(p));
  else {
    const all = BUILT.flatMap((d) => {
      const here = rows.filter((x) => x.d === d.name);
      return weighed(here, d.halves.flatMap((a, i) => d.halves.slice(i + 1).map((b) => [a, b] as const))).map((p) => ({ ...p, off: p.se, d: d.name, ...fed(here, p.a, p.b) }));
    });
    for (const p of all.sort((x, y) => y.more - x.more).slice(0, Number(process.env["TOP"] ?? 60))) console.log(`${p.a} ${p.b}  # ${nameOf(p.a)} + ${nameOf(p.b)}  a turn ${p.both.toFixed(1)}, of it ${p.more.toFixed(1)} +-${p.se.toFixed(1)} from the other  kept in the fight ${p.extra.toFixed(0)} +-${p.off.toFixed(0)}  n ${p.n}  ${p.d}`);
  }
}
