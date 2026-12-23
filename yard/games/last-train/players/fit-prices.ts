// Fits a price for each card, in health a fight, to the fights card-prices.ts played: the ridge regression of the health a
// fight took on what the deck held, beside the fight, the carriages, the fittings and the starters left.
//
//   node games/last-train/players/fit-prices.ts rows.jsonl [more.jsonl ...] [--write] [--before old.jsonl:ram,ash_pan ...]
//
// - Fights played before some cards, fittings or foes changed still tell of the cards and fittings that did not: those of
//   --before, named with what changed since. Such a card or fitting counts as another one there, and a fight as another fight.
// - A fight lost took all her health, and up to `LOST` more by the share of the foes' health still standing.
// - A card's first copy is one price; the copies after it are one price more for every card (`again`), and two cards whose
//   carriages both hit, or both block, are worth less together (`crowd`). What one card makes
//   and another uses (mechanics/train/feeds.ts) is worth more in one deck: a price for each such pair.
// - A starter has a price as well, and a deck short of a full one pays for each card it is short.
// - A fitting that wants something of the deck counts by how much of it the deck has (mechanics/train/worth.ts `fedBy`).
// - What few fights say is pulled to the middling card's price, by how many held it (`PULL`).
// - Half the fights are held out in turn, and what is printed first is how well the prices from the one half order the other.

import { readFileSync, writeFileSync } from "node:fs";
import { parseArgs } from "node:util";
import { FITTINGS } from "../content/fittings.ts";
import type { CardKey, FittingKey } from "../content/keys.ts";
import { CARD_KEYS, FITTING_KEYS, card, fitting } from "../content/keys.ts";
import { game } from "../content/index.ts";
import { KINDS } from "../mechanics/train/cards.ts";
import { fedBy } from "../mechanics/train/worth.ts";
import { CROWDS, FULL_DECK, STUFFS, crowded, crowdsOf, pairsOf } from "../mechanics/train/feeds.ts";

type Row = { readonly act: number; readonly nth: number; readonly deck: readonly string[]; readonly cars: number; readonly fittings: readonly string[]; readonly fight: string; readonly won: boolean; readonly left: number; readonly share: number; readonly turns: number; /** The cards and fittings changed since it was played; null for a fight of the game as it stands. */ readonly since: ReadonlySet<string> | null };
const HP = 72;
const LOST = 40;
/** The noise of a fight against how far apart the prices of two cards are, squared. */
const PULL = { card: 30, fitting: 30, pair: 5, fight: 1, whole: 0.01 } as const;

const { values: o, positionals } = parseArgs({ allowPositionals: true, options: { write: { type: "boolean", default: false }, before: { type: "string", multiple: true, default: [] } } });
const read = (f: string, since: Row["since"]): Row[] => readFileSync(f, "utf8").trim().split("\n").flatMap((l) => { try { return [{ ...(JSON.parse(l) as Row), since }]; } catch { return []; } });
const rows = [...positionals.flatMap((f) => read(f, null)), ...o.before.flatMap((b) => { const [f, cards] = b.split(":"); return read(f!, new Set((cards ?? "").split(","))); })];
const changed = new Set(rows.flatMap((r) => [...(r.since ?? [])]));
const cardIn = (r: Row, c: string): string => (r.since?.has(c) === true ? `was ${c}` : `card ${c}`);
const fightIn = (r: Row): string => `fight ${r.fight}${r.since === null ? "" : " before"}`;
const PICKED = CARD_KEYS.filter((k) => KINDS[k].rarity !== "starter");
/** The columns, by name, each with how hard it is pulled to nothing. */
const pulls = new Map<string, number>();
const col = (name: string, pull: number): string => (pulls.has(name) ? name : (pulls.set(name, pull), name));
col("whole", PULL.whole); col("cars", PULL.whole); col("picks", PULL.whole); col("again", PULL.whole); col("better", PULL.whole); col("headbutt", PULL.whole); col("brace", PULL.whole); col("fittings", PULL.whole); col("bosses", PULL.whole); col("short", PULL.whole);
for (const k of PICKED) { col(`card ${k}`, PULL.card); if (changed.has(k)) col(`was ${k}`, PULL.card); }
for (const k of FITTING_KEYS) { col(`fitting ${k}`, PULL.fitting); if (changed.has(k)) col(`was ${k}`, PULL.fitting); }
for (const k of STUFFS) col(`pair ${k}`, PULL.pair);
for (const c of CROWDS) { col(`does ${c}`, PULL.whole); col(`crowd ${c}`, PULL.whole); }
for (const r of rows) col(fightIn(r), PULL.fight);
const names = [...pulls.keys()];
const at = new Map(names.map((n, i) => [n, i]));

function columns(r: Row): Float64Array {
  const x = new Float64Array(names.length);
  const add = (n: string, v: number): void => { x[at.get(n)!]! += v; };
  add("whole", 1); add("cars", r.cars - 5); add(fightIn(r), 1);
  const plain = r.deck.map((c) => c.replace("+", ""));
  const seen = new Set<string>();
  for (const [i, c] of plain.entries()) {
    if (KINDS[c as CardKey].rarity === "starter") { add(c, 1); continue; }
    add("picks", 1);
    if (r.deck[i]!.endsWith("+")) add("better", 1);
    for (const does of crowdsOf(c as CardKey)) add(`does ${does}`, 1);
    if (seen.has(c)) add("again", 1); else add(cardIn(r, c), 1);
    seen.add(c);
  }
  const held = r.deck.map((c) => ({ key: c.replace("+", "") as CardKey, tier: c.endsWith("+") ? 1 : 0 }));
  const [pairs, crowds] = [pairsOf(held), crowded(held)];
  for (const c of CROWDS) add(`crowd ${c}`, crowds[c]);
  for (const k of STUFFS) add(`pair ${k}`, pairs[k]);
  add("short", Math.max(0, FULL_DECK - r.deck.length));
  const cards = held.map((c) => ({ card: card(c.key), upgraded: c.tier > 0 }));
  for (const f of r.fittings) { add(FITTINGS[f as FittingKey].rarity === "boss" ? "bosses" : "fittings", 1); add(r.since?.has(f) === true ? `was ${f}` : `fitting ${f}`, fedBy(game, fitting(f as FittingKey), cards)); }
  return x;
}
const took = (r: Row): number => -(r.won ? HP - r.left : HP + LOST * r.share);

/** The least squares of y on x with each column's pull, by Cholesky. */
function fit(xs: readonly Float64Array[], ys: readonly number[]): { b: Float64Array; se: Float64Array } {
  const n = names.length;
  const a = Array.from({ length: n }, (_, i) => { const row = new Float64Array(n); row[i] = pulls.get(names[i]!)!; return row; });
  const g = new Float64Array(n);
  for (const [k, x] of xs.entries()) for (let i = 0; i < n; i++) { const v = x[i]!; if (v === 0) continue; g[i]! += v * ys[k]!; const row = a[i]!; for (let j = 0; j <= i; j++) row[j]! += v * x[j]!; }
  const l = a.map(() => new Float64Array(n));
  for (let i = 0; i < n; i++) for (let j = 0; j <= i; j++) { let s = a[i]![j]!; for (let k = 0; k < j; k++) s -= l[i]![k]! * l[j]![k]!; l[i]![j] = i === j ? Math.sqrt(Math.max(s, 1e-9)) : s / l[j]![j]!; }
  const solve = (v: Float64Array): Float64Array => {
    const z = new Float64Array(n);
    for (let i = 0; i < n; i++) { let s = v[i]!; for (let k = 0; k < i; k++) s -= l[i]![k]! * z[k]!; z[i] = s / l[i]![i]!; }
    const b = new Float64Array(n);
    for (let i = n - 1; i >= 0; i--) { let s = z[i]!; for (let k = i + 1; k < n; k++) s -= l[k]![i]! * b[k]!; b[i] = s / l[i]![i]!; }
    return b;
  };
  const b = solve(g);
  const err = xs.reduce((s, x, k) => s + (ys[k]! - dot(b, x)) ** 2, 0) / Math.max(1, xs.length);
  const se = new Float64Array(n);
  for (let i = 0; i < n; i++) { const e = new Float64Array(n); e[i] = 1; se[i] = Math.sqrt(err * solve(e)[i]!); }
  return { b, se };
}
const dot = (b: Float64Array, x: Float64Array): number => { let s = 0; for (let i = 0; i < b.length; i++) s += b[i]! * x[i]!; return s; };

const xs = rows.map(columns);
const ys = rows.map(took);
const mean = (v: readonly number[]): number => v.reduce((a, b) => a + b, 0) / Math.max(1, v.length);
const alike = (a: readonly number[], b: readonly number[]): number => { const ma = mean(a), mb = mean(b); let t = 0, sa = 0, sb = 0; for (let i = 0; i < a.length; i++) { t += (a[i]! - ma) * (b[i]! - mb); sa += (a[i]! - ma) ** 2; sb += (b[i]! - mb) ** 2; } return t / Math.sqrt(sa * sb); };
const isCard = names.map((n) => n.startsWith("card ") || n === "picks" || n === "again" || n === "better" || /^(pair|does|crowd) /.test(n) || n === "short" || n === "headbutt" || n === "brace");
{
  const halves = [0, 1].map((h) => rows.map((_, i) => i).filter((i) => i % 2 === h));
  for (const [h, train] of halves.entries()) {
    const test = halves[1 - h]!;
    const { b } = fit(train.map((i) => xs[i]!), train.map((i) => ys[i]!));
    const deck = (i: number): number => { let s = 0; for (let j = 0; j < b.length; j++) if (isCard[j]) s += b[j]! * xs[i]![j]!; return s; };
    const rest = test.map((i) => ys[i]! - (dot(b, xs[i]!) - deck(i)));
    console.log(`held out ${test.length}: all ${alike(test.map((i) => dot(b, xs[i]!)), test.map((i) => ys[i]!)).toFixed(3)}, the deck alone ${alike(test.map(deck), rest).toFixed(3)}`);
  }
}
const { b, se } = fit(xs, ys);
const of = (n: string): number => b[at.get(n)!]!;
console.log(`${rows.length} fights, took ${(-mean(ys)).toFixed(1)}, won ${mean(rows.map((r) => (r.won ? 1 : 0))).toFixed(2)}`);
for (const n of ["cars", "picks", "again", "better", "headbutt", "brace", "fittings", "bosses", "short", ...CROWDS.flatMap((c) => [`does ${c}`, `crowd ${c}`]), ...STUFFS.map((k) => `pair ${k}`)]) console.log(`${n.padEnd(24)} ${of(n).toFixed(2)} ±${se[at.get(n)!]!.toFixed(2)}`);
/** One of a boss's is drawn beside another in every deck of its act, so only what sets it apart from the others is read: the middling one is put at `BOSS`. */
const BOSS = 4;
const fittingPrice = (k: FittingKey): number => (FITTINGS[k].rarity === "boss" ? BOSS : of("fittings")) + of(`fitting ${k}`);
const priceOf = (k: CardKey): number => (KINDS[k].rarity === "starter" ? of(k) : of("picks") + of(`card ${k}`) + crowdsOf(k).reduce((n, c) => n + of(`does ${c}`), 0));
const priced = PICKED.map((k) => ({ k, v: priceOf(k), se: se[at.get(`card ${k}`)!]!, n: xs.filter((x) => x[at.get(`card ${k}`)!]! > 0).length })).sort((p, q) => q.v - p.v);
console.log(priced.map((p) => `${p.k} ${p.v.toFixed(1)}`).join(", "));
console.log(`fittings: ${FITTING_KEYS.map((k) => ({ k, v: fittingPrice(k) })).sort((p, q) => q.v - p.v).map((p) => `${p.k} ${p.v.toFixed(1)}`).join(", ")}`);
console.log(`se of a card ${mean(priced.map((p) => p.se)).toFixed(2)}, spread ${Math.sqrt(mean(priced.map((p) => (p.v - mean(priced.map((q) => q.v))) ** 2))).toFixed(2)}`);

/** The table the game reads (content/prices.ts), a line for each rarity's cards. */
function table(): string {
  const r = (n: number): string => String(Math.round(n * 10) / 10);
  const lines = <K extends string>(keys: readonly K[], price: (k: K) => number): string => {
    const each = [...keys].sort((x, y) => price(y) - price(x)).map((k) => `${k}: ${r(price(k))}`);
    return Array.from({ length: Math.ceil(each.length / 8) }, (_, i) => `  ${each.slice(i * 8, i * 8 + 8).join(", ")},`).join("\n");
  };
  return `// What the sim's players reckon each card, pair and fitting is worth to a run, in health a fight. Read from fights, never by
// hand: players/card-prices.ts plays decks drawn at random and players/fit-prices.ts fits these and writes this file.
// mechanics/train/deck-worth.ts reads a deck by them. No page shows one, and no rule of the game reads one.
//
// ${rows.length} fights of three acts on Hard. A card's price is off by about ${mean(priced.map((p) => p.se)).toFixed(1)}.

import type { CardKey, FittingKey } from "./keys.ts";
import type { Crowd, Stuff } from "../mechanics/train/feeds.ts";

/** A card's first copy in a deck. */
export const CARD_PRICES: Readonly<Record<CardKey, number>> = {
${lines([...PICKED, ...CARD_KEYS.filter((k) => KINDS[k].rarity === "starter")], priceOf)}
};
/** Each copy after the first, on top of its price. */
export const AGAIN = ${r(of("again"))};
/** Each pair of cards whose carriages do the same thing. */
export const CROWD_PRICES: Readonly<Record<Crowd, number>> = { ${CROWDS.map((c) => `${c}: ${Math.round(of(`crowd ${c}`) * 100) / 100}`).join(", ")} };
/** Each card a deck is short of a full one (mechanics/train/feeds.ts \`FULL_DECK\`). */
export const SHORT = ${r(of("short"))};
/** An upgrade, of a middling card. */
export const BETTER = ${r(of("better"))};
/** Each pair of cards in which one makes what the other uses. */
export const PAIR_PRICES: Readonly<Record<Stuff, number>> = { ${STUFFS.map((k) => `${k}: ${r(Math.max(0, of(`pair ${k}`)))}`).join(", ")} };
/** A fitting. */
export const FITTING_PRICES: Readonly<Record<FittingKey, number>> = {
${lines(FITTING_KEYS, (k) => fittingPrice(k))}
};
`;
}
if (o.write) writeFileSync(new URL("../content/prices.ts", import.meta.url), table());
