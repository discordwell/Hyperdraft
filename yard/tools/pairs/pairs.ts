// pairs.ts: what every two relics, and every relic with every card, are worth together beyond the two alone. Run in yard/:
//
//   node tools/pairs/pairs.ts all FROM N BOARDS...  > rows       N fights, each with twelve relics and six cards by lot
//   node tools/pairs/pairs.ts these LIST FROM N BOARDS... > rows N fights, each with five pairs of LIST in them, one half, both or none by lot
//   node tools/pairs/pairs.ts read ROWS...                       the best pairs of `all`, best first
//   node tools/pairs/pairs.ts weigh LIST ROWS...                 the pairs of LIST, best first, with what each half is worth
//
// LIST has a pair a line, "relic relic" or "relic card", by their ids. A fight is a hard case or a boss as a real run met it
// (runs.ts), with that run's deck, its relics changed for those of the lot and health enough to see how much it would have
// cost. Since the relics are dealt by lot, a pair's extra is what is left of a fight once the case and each half are taken off.
//
// Worth is in health: what was kept, and FOUR for each turn sooner, which is about what a turn of these fights costs.

import { readFileSync } from "node:fs";
import { begun, boardsIn, fight, noir, player } from "./fight.ts";

export const TURN = 4;
const { relics, cards } = noir.content;
/** What works in a fight, or gives a run its fights: all that is dealt or sold. */
const RELICS = Object.values(relics).filter((r) => r.place === undefined && !["wanted_poster", "pullman_ticket", "forged_library_card", "pawnbrokers_loupe", "shoeshine_kit"].includes(r.id)).map((r) => r.id as string);
const POOL = Object.values(cards).filter((c) => c.type !== "junk" && ["common", "uncommon", "rare"].includes(c.rarity)).map((c) => c.id as string);
const inPool = new Set(POOL);
export const isRelic = (id: string): boolean => relics[id as never] !== undefined;
export const nameOf = (id: string): string => (relics[id as never] ?? cards[id as never])!.name;

type Row = { readonly c: string; readonly act: number; readonly r: readonly string[]; readonly k: readonly string[]; readonly put: readonly string[]; readonly cost: number; readonly turns: number };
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

function play(from: number, n: number, files: readonly string[], put: (rnd: (n: number) => number) => { relics: string[]; cards: string[] }): void {
  const boards = files.flatMap(boardsIn).filter((b) => b.kind === "hard" || b.kind === "boss" || (b.act > 1 && b.kind === "midpoint"));
  const bot = player();
  for (let i = from; i < from + n; i++) {
    const rnd = lot(i); const b = boards[rnd(boards.length)]!; const p = put(rnd);
    const f = fight(begun(b, { relics: p.relics, cards: p.cards, only: true, hp: 150, maxHp: 150 }, i), bot);
    const own = Object.values(b.run.deck).filter((c) => c.lifetime === "run" && inPool.has(c.card)).map((c) => c.card as string);
    console.log(JSON.stringify({ c: b.c.startsWith("the_ashworth_house") ? "the_ashworth_house" : b.c, act: b.act, r: p.relics, k: [...new Set([...own, ...p.cards])], put: p.cards, cost: f.cost, turns: f.turns } satisfies Row));
  }
}

const [mode, ...rest] = process.argv.slice(2);
if (import.meta.main && mode === "all") {
  const [from, n, ...files] = rest as [string, string, ...string[]];
  play(Number(from), Number(n), files, (rnd) => ({ relics: some(RELICS, 12, rnd), cards: some(POOL, 6, rnd) }));
} else if (import.meta.main && mode === "these") {
  const [list, from, n, ...files] = rest as [string, string, string, ...string[]];
  const pairs = listIn(list);
  play(Number(from), Number(n), files, (rnd) => {
    const r = new Set<string>(), k = new Set<string>();
    for (let j = 0; j < 5; j++) {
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
  console.log("# alone"); for (const r of RELICS.map((id) => ({ id, e: eff.get(id) ?? 0, n: on.get(id)?.length ?? 0 })).sort((a, b) => b.e - a.e)) console.log(`# ${r.id} ${r.e.toFixed(1)} (${r.n})`);
} else if (import.meta.main && mode === "weigh") {
  const [list, ...files] = rest as [string, ...string[]];
  const rows = rowsIn(files); const pairs = listIn(list);
  // Least squares over the cases, the halves and the pairs together; cards of the run's own count as there.
  const names = [...new Set(rows.map((x) => `case ${x.c}`)), ...new Set(pairs.flat()), ...pairs.map((p) => p.join(" "))]; const at = new Map(names.map((n, i) => [n, i]));
  const halves = new Set(pairs.flat());
  const N = names.length; const A = Array.from({ length: N }, () => new Float64Array(N + 1));
  const has = rows.map((x) => { const got = new Set([...x.r, ...x.k].filter((h) => halves.has(h))); return [at.get(`case ${x.c}`)!, ...[...got].map((h) => at.get(h)!), ...pairs.filter(([a, b]) => got.has(a) && got.has(b)).map((p) => at.get(p.join(" "))!)]; });
  rows.forEach((x, i) => { const y = worth(x); for (const a of has[i]!) { for (const b of has[i]!) A[a]![b]! += 1; A[a]![N]! += y; } });
  for (let i = 0; i < N; i++) A[i]![i]! += names[i]!.startsWith("case ") ? 0.01 : 1;
  const inv = Array.from({ length: N }, (_, i) => { const e = new Float64Array(N); e[i] = 1; return e; });
  for (let i = 0; i < N; i++) { const p = A[i]![i]!; for (let j = 0; j <= N; j++) A[i]![j]! /= p; for (let j = 0; j < N; j++) inv[i]![j]! /= p; for (let r = 0; r < N; r++) if (r !== i) { const f = A[r]![i]!; if (f !== 0) { for (let j = 0; j <= N; j++) A[r]![j]! -= f * A[i]![j]!; for (let j = 0; j < N; j++) inv[r]![j]! -= f * inv[i]![j]!; } } }
  const beta = A.map((row) => row[N]!); const res = rows.map((x, i) => worth(x) - has[i]!.reduce((s, k) => s + beta[k]!, 0)); const s2 = res.reduce((s, x) => s + x * x, 0) / Math.max(1, rows.length - N);
  const n = (k: number): number => has.filter((h) => h.includes(k)).length;
  const out = pairs.map(([a, b]) => { const k = at.get(`${a} ${b}`)!; return { a, b, extra: beta[k]!, se: Math.sqrt(s2 * inv[k]![k]!), wa: beta[at.get(a)!]!, wb: beta[at.get(b)!]!, n: n(k) }; }).sort((x, y) => y.extra - x.extra);
  console.log(`# ${rows.length} fights`);
  for (const p of out) console.log(`${p.a} ${p.b}  # ${nameOf(p.a)} + ${nameOf(p.b)}  extra ${p.extra.toFixed(1)} +-${p.se.toFixed(1)}  alone ${p.wa.toFixed(1)}, ${p.wb.toFixed(1)}  both ${(p.extra + p.wa + p.wb).toFixed(1)}  n ${p.n}`);
}
