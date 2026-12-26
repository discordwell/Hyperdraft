// When a beat is true of an act, and what is set into its words and its picture then. The words are in
// story/comic/beats.ts and the pictures in scenes.ts; world's page of them says why each is there.

import { book, tongue } from "../../../content/game.ts";
import type { BeatId } from "../../../story/comic/beats.ts";
import type { Choice } from "./ledger.ts";
import type { Facts, FightTold } from "./facts.ts";

/** What is set in: `day` puts the panel in its place among the others, all else is asked for by the words or the picture. */
export type Slots = Readonly<Record<string, string | number>> & { readonly day: number };
type When = (f: Facts) => Slots | null;

const name = (id: string): string => tongue.name(id);
const count = (all: readonly string[]): ReadonlyMap<string, number> => { const n = new Map<string, number>(); for (const x of all) n.set(x, (n.get(x) ?? 0) + 1); return n; };
const most = <K,>(all: Iterable<readonly [K, number]>): readonly [K, number] | null => { let best: readonly [K, number] | null = null; for (const x of all) if (best === null || x[1] > best[1]) best = x; return best; };
const bossOf = (f: Facts): FightTold | null => f.fights.findLast((x) => x.rank === "boss") ?? null;
/** Kinds of ships that stand alone for an act's end: they have a panel of their own. */
const isBoss = (kind: string): boolean => Object.values(book.groups).some((g) => g.rank === "boss" && g.foes.includes(kind));
/** What a boss hauls or ties her with: it has a hull in the rules, but it is no ship, and no picture shows it alone. */
const LINES: ReadonlySet<string> = new Set(["chain", "cable"]);
const RARE: Readonly<Record<string, number>> = { rare: 2, uncommon: 1 };
const rarity = (id: string): number => RARE[book.cards[id]?.rarity ?? ""] ?? 0;
const lines = (f: Facts, what: string) => f.end.story.filter((x) => x.act === f.act && x.what === what) as readonly { readonly day: number; readonly id: string; readonly from?: string; readonly what: string }[];
/** What the act has cost by kind of ship. */
const cost = (f: Facts): readonly (readonly [string, number])[] => (f.began === null ? [] : Object.entries(f.end.cost).map(([kind, n]): readonly [string, number] => [kind, n - (f.began!.cost[kind] ?? 0)]).filter(([kind, n]) => n > 0 && !isBoss(kind)));
/** So many times as long as this player usually takes, and long enough to be noticed. */
const LONG = 4, NOTICED = 20_000;
const slow = (f: Facts, c: Choice): number => { const usual = f.usual(c.asks); return usual === null || c.ms === undefined || c.ms < NOTICED ? 0 : c.ms / Math.max(1500, usual); };
const people = (id: string): 0 | 1 => (Object.hasOwn(book.people, id) ? 1 : 0);
/** The two things a choice was between: the one taken and the best of the others. */
function torn(c: Choice): readonly [string, string] | null {
  const others = c.of.filter((x) => x !== c.took).sort((a, b) => rarity(b) - rarity(a)), a = c.took ?? others.shift(), b = others[0];
  return a === undefined || a === null || b === undefined || name(a) === name(b) ? null : [a, b];
}
const THINGS: ReadonlySet<string> = new Set(["wreck", "part", "goods", "lift", "person"]);

/** Whose coming aboard is told by a beat of their own, and after which act. */
const OWN: Readonly<Record<string, number>> = { pim: 1, obuya: 2 };
const met = (f: Facts, signal: string, ...choices: readonly string[]): boolean => f.end.chosen.some((c) => c.signal === signal && (choices.length === 0 || choices.includes(c.choice ?? "")));

export const WHEN: Readonly<Record<BeatId, When>> = {
  foeHurt(f) {
    const it = most(cost(f)); if (it === null || it[1] < 10) return null;
    const [kind, n] = it, where = f.fights.filter((x) => x.broke.includes(kind)), all = where.flatMap((x) => x.broke.filter((b) => b === kind)).length;
    return { day: where.at(-1)?.day ?? f.day, foe: name(kind), kind, n, ...(all === 1 ? { one: 1 } : {}), ...(where.length > 1 ? { again: 1 } : {}) };
  },
  foeEasy(f) {
    if (f.began === null) return null;
    const paid = new Map(cost(f)), it = most([...count(f.fights.flatMap((x) => x.broke))].filter(([kind, n]) => n >= 3 && !paid.has(kind) && !isBoss(kind)));
    return it === null ? null : { day: f.fights.findLast((x) => x.broke.includes(it[0]))?.day ?? f.day, foe: name(it[0]), kind: it[0], n: it[1], many: `${it[1]} of them` };
  },
  noScratch(f) { const it = f.fights.findLast((x) => x.lost === 0 && x.broke.length >= 3 && x.rank !== "boss"); return it === undefined ? null : { day: it.day, kind: it.broke[0]!, other: it.broke[1]! }; },
  longFight(f) { const it = most(f.fights.filter((x) => x.turns >= 9 && x.rank !== "boss").map((x) => [x, x.turns] as const)); if (it === null) return null; const kind = it[0].broke.at(-1); return kind === undefined ? null : { day: it[0].day, foe: name(kind), kind, n: it[1] }; },
  close(f) { const it = most(f.fights.filter((x) => x.low <= 0.12 * x.max).map((x) => [x, -x.low] as const)); return it === null ? null : { day: it[0].day, n: it[0].low }; },
  theyMet(f) { const it = f.fights.flatMap((x) => x.met.map(([a, b]) => ({ a, b, day: x.day }))).findLast(({ a, b }) => !LINES.has(a) && !LINES.has(b)); return it === undefined ? null : { day: it.day, foe: name(it.a), kind: it.a, second: name(it.b), other: it.b }; },
  cargoThrown(f) { const n = f.fights.reduce((sum, x) => sum + x.boxes, 0), hit = most([...count(f.fights.flatMap((x) => x.hit))]); return n < 4 || hit === null ? null : { day: f.fights.findLast((x) => x.boxes > 0)?.day ?? f.day, n, foes: plural(name(hit[0])) }; },
  robbed(f) { const it = f.fights.findLast((x) => x.robbed.length > 0), kind = it?.robbed[0]; return it === undefined || kind === undefined ? null : { day: it.day, foe: name(kind), kind }; },
  wentRound(f) { const it = f.end.chart.stops.find((s) => s.kind === "hard" && !s.been && s.group !== null); return it === undefined ? null : { day: f.day, foe: name(it.group!), kind: it.foes[0]?.id ?? it.group! }; },
  freed(f) { const it = lines(f, "aboard").findLast((x) => (x.from === "hard" || x.from === "boss") && OWN[x.id] !== f.act); return it === undefined ? null : { day: it.day, who: name(it.id), id: it.id }; },
  bossCrushed(f) { const b = bossOf(f); return b !== null && b.lost <= 0.06 * b.max ? { day: f.day + 0.5, foe: name(b.group), kind: b.group } : null; },
  bossHard(f) { const b = bossOf(f); return b !== null && b.lost >= 0.5 * b.max ? { day: f.day + 0.5, foe: name(b.group), kind: b.group } : null; },
  bossFair(f) { const b = lines(f, "won").findLast((x) => book.groups[x.id]?.rank === "boss"); return b === undefined ? null : { day: f.day + 0.5, foe: name(b.id), kind: b.id, down: f.act === 1 ? "One" : "Two" }; },

  longChoice(f) {
    const it = most(f.choices.filter((c) => THINGS.has(c.asks)).map((c) => [c, slow(f, c)] as const)); if (it === null || it[1] < LONG) return null;
    const two = torn(it[0]); return two === null ? null : { day: it[0].day, a: name(two[0]), b: name(two[1]), idA: two[0], idB: two[1], people: people(two[0]) };
  },
  tookBack(f) { const it = f.back.findLast((b) => THINGS.has(b.was.asks) && b.was.took !== null && b.now.took !== null && name(b.was.took) !== name(b.now.took)); return it === undefined ? null : { day: it.day, a: name(it.was.took!), b: name(it.now.took!), idA: it.was.took!, idB: it.now.took!, people: people(it.was.took!) || people(it.now.took!) }; },
  justLooking(f) { const it = f.docks.find((d) => !d.took && d.paid === 0); return it === undefined ? null : { day: it.day }; },
  oneThing(f) { const it = most(f.docks.map((d) => [d, d.paid] as const)); return it === null || it[1] < 4 ? null : { day: it[0].day, n: it[1] }; },
  ateIt(f) { const it = most(f.choices.filter((c) => c.asks === "wreck" && c.how?.startsWith("eat ") === true && c.of.some((x) => rarity(x) > 0)).map((c) => [c, Math.max(...c.of.map(rarity))] as const)), id = it?.[0].of.toSorted((a, b) => rarity(b) - rarity(a))[0]; return it === null || it === undefined || id === undefined ? null : { day: it[0].day, a: name(id), an: /^[AEIOU]/.test(name(id)) ? "an" : "a", idA: id }; },
  overTheMap(f) { const it = most(f.choices.filter((c) => c.asks === "map").map((c) => [c, slow(f, c)] as const)); return it === null || it[1] < LONG ? null : { day: it[0].day }; },

  tookIn(f) { const it = lines(f, "aboard").findLast((x) => x.from === "lifeboat" || x.from === "port"); return it === undefined ? null : { day: it.day, who: name(it.id), id: it.id }; },
  turnedAway(f) { const it = f.choices.findLast((c) => c.asks === "person" && c.took === null && c.how === "lifeboat"); return it === undefined ? null : { day: it.day, n: it.of.length }; },
  wentHome(f) { const it = lines(f, "off").at(-1); return it === undefined ? null : { day: it.day, who: name(it.id), id: it.id }; },
  fullHouse(f) { return f.end.people.length < 6 ? null : { day: f.day, n: f.end.people.length, ...Object.fromEntries(f.end.people.slice(0, 6).map((p, i) => [`id${i}`, p.id])) }; },
  justUs(f) { return f.act === 2 && f.end.people.length === 0 ? { day: f.day } : null; },
  claireFound(f) { const it = f.choices.find((c) => c.asks === "signal" && c.how === "knocking" && c.took === "open"); return it === undefined ? null : { day: it.day, who: name("claire") }; },
  // Where she was only said not to be here, neither is true: she did not speak, and she did not go.
  claireAsked(f) { const it = f.choices.find((c) => c.asks === "signal" && c.how === "claireAsked" && (c.took === "over" || c.took === "speak")); return it === undefined ? null : { day: it.day, who: name("claire"), stayed: it.took === "speak" ? 1 : 0 }; },
  dhan(f) { const it = f.choices.find((c) => c.asks === "signal" && c.how === "onYourBack"); return it === undefined ? null : { day: it.day, n: it.day }; },
  janeFreed(f) { const it = lines(f, "aboard").find((x) => x.id === "pim"); return it === undefined ? null : { day: it.day, who: name(it.id) }; },
  weightBack(f) { const it = lines(f, "aboard").find((x) => x.id === "obuya"); return it === undefined ? null : { day: it.day, who: name(it.id) }; },

  firstGraft(f) { const all = f.end.story.filter((x) => x.what === "joined" && x.from in book.foes) as readonly { readonly act: number; readonly day: number; readonly id: string; readonly from: string }[], it = all[0]; return it === undefined || it.act !== f.act ? null : { day: it.day, a: name(it.id), idA: it.id, foe: name(it.from) }; },
  isThatUs(f) { const n = f.end.deck.filter((c) => c.from in book.foes).length; return n < 7 ? null : { day: f.day, n }; },
  allAboard(f) { return f.end.containers < 9 ? null : { day: f.day, n: f.end.containers }; },
  nothingLeft(f) { return f.end.containers > 0 ? null : { day: f.day }; },

  stillLit(f) { return f.end.lights < [0, 31, 25][f.act]! ? null : { day: f.day, n: f.end.lights }; },
  slept(f) { const n = f.began === null ? 0 : f.end.tally.days.quiet - f.began.tally.days.quiet; return n < 3 ? null : { day: f.choices.findLast((c) => c.asks === "map")?.day ?? f.day, n }; },
  goneDark(f) { return f.end.lights > 0 ? null : { day: f.day }; },
  lightsBack(f) { const it = f.lit.findLast((x) => x.by >= 5); return it === undefined ? null : { day: it.day, n: it.by }; },

  bait(f) { const it = f.choices.findLast((c) => c.asks === "signal" && (c.how === "baitAll" || c.how === "baitBlast")); return it === undefined ? null : { day: it.day, blown: it.how === "baitBlast" ? 1 : 0 }; },
  whoseHand(f) { const it = f.choices.findLast((c) => c.asks === "signal" && c.how === "thief"); return it === undefined ? null : { day: it.day }; },
  nest(f) { const it = f.choices.findLast((c) => c.asks === "signal" && c.how === "nest" && c.took === "hold"); return it === undefined ? null : { day: it.day }; },
};

/** "Leeches", "Raiders". */
/** More than one of a kind of ship; one with a name of its own there is only once. */
export const plural = (x: string): string => (x.startsWith("The ") ? x : /(s|x|ch|sh)$/.test(x) ? `${x}es` : /[^aeiou]y$/.test(x) ? `${x.slice(0, -1)}ies` : `${x}s`);
