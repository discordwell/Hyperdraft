// What a route brings. She lays one out, stop by stop; this says for every part and every person the chance to have seen
// it, and to have been able to take it, after each stop. Twice: worked out exactly from the lists the rules roll from
// (`reckon`), and rolled a few thousand times (`roll`), which also answers what sums cannot: all of these, any of these.

import type { Book, Range } from "../rules/book.ts";
import type { Die } from "../rules/dice.ts";
import { loose } from "../rules/dice.ts";
import { besideOdds, costless, mayCome, metIn, ownOdds, unlike } from "../rules/stock.ts";
import type { Rank, Shown, StopKind } from "../rules/types.ts";

type Lists = Omit<Book, "door">;

/** A stop she may choose to make; the boss ends every act by itself. */
export type Made = Exclude<StopKind, "gate" | "boss">;
export type Step = {
  readonly kind: Made;
  /** Which fight, by its group; absent, whichever stands there. */
  readonly group?: string;
  /** How many times she grows something new, in quiet water. */
  readonly grow?: number;
};
/** The stops of each act, in the order she makes them. */
export type Route = readonly (readonly Step[])[];

/** What the route takes for granted. */
export type Means = {
  /** The share of a fight's wrecks she holds when it ends. */
  readonly held: number;
  /** Containers she can pay with when she comes to a port. */
  readonly containers: number;
};

export type Turn = { readonly act: number; readonly kind: Made | "boss"; readonly group: string | null; readonly grow: number };
/** Every stop of the route in one line, each act closed by its boss. The last boss ends the run, and pays nothing. */
export const turnsOf = (route: Route): Turn[] =>
  route.flatMap((steps, i) => [...steps.map((s): Turn => ({ act: i + 1, kind: s.kind, group: s.group ?? null, grow: s.kind === "quiet" ? (s.grow ?? 1) : 0 })), { act: i + 1, kind: "boss" as const, group: null, grow: 0 }]);

// ---------------------------------------------------------------------------
// The lists the rules roll from.

const isShown = (r: string): r is Shown => r === "common" || r === "uncommon" || r === "rare";
const rarityOf = (b: Lists, id: string): Shown | null => {
  const r = b.cards[id]?.rarity;
  return r !== undefined && isShown(r) ? r : null;
};
/** Parts that can be shown at all, of one family or of both. */
export const partsOf = (b: Lists, family?: "taken" | "grown"): string[] => Object.keys(b.cards).filter((id) => rarityOf(b, id) !== null && b.cards[id]?.family !== "start" && (family === undefined || b.cards[id]?.family === family));
export const peopleOf = (b: Lists): string[] => Object.keys(b.people).filter((id) => b.people[id]?.tier === "plain");
export const groupsOf = (b: Lists, act: number, rank: Rank): string[] => Object.keys(b.groups).filter((id) => b.groups[id]?.act === act && b.groups[id]?.rank === rank);
/**
 * By act, how often none, one, two ... of its fights stand where only some groups may (`soft`; `gentle` in rules/chart.ts). Counted on 10,000 charts of the rules an act, 2026-12-25.
 * Count again when a chart changes, from yard/: node games/viviston/players/odds.ts 10000. test/wiki.test.ts goes red when it was forgotten.
 */
export const BESIDE: readonly (readonly number[])[] = [[0, 0, 0, 0.986, 0.014], [0.364, 0.426, 0.204, 0.006], [0.348, 0.502, 0.143, 0.007]];
/** How often a group that stands late (`late`) is dealt to a fight, against one that may stand anywhere but beside the way in. Counted with the numbers above. */
export const LATE = 0.29;
const oftenOf = (b: Lists, group: string): number => (b.groups[group]?.late === undefined || b.groups[group]?.soft === true ? 1 : LATE);
/** Whether it may be the very first fight of an act: a soft one that asks for none before it. */
const opens = (b: Lists, group: string): boolean => b.groups[group]?.soft === true && b.groups[group]?.late === undefined;
const besideIn = (act: number): readonly number[] => BESIDE[act - 1] ?? [];
/** How many fights an act has, and how often. */
const fightsIn = (b: Lists): readonly (readonly [n: number, p: number])[] => {
  const { stops, extra, more } = b.numbers, p = extra.includes("fight") ? more / extra.length : 0;
  return [[stops.fight, 1 - p], [stops.fight + 1, p]];
};
/** Those a stop of that act may hold: not what comes of a choice at another, nor the later pages of one. */
const signalsOf = (b: Lists, act: number): string[] => Object.keys(b.signals).filter((id) => b.signals[id]?.after === undefined && b.signals[id]?.inside === undefined && (b.signals[id]?.acts?.includes(act) ?? true));
const poolAt = { port: undefined, graveyard: "taken", quiet: "grown" } as const;
/** The list such a stop shows parts from in an act: some parts have one place of their own, and a port sells common ones only up to an act. */
export const poolOf = (b: Lists, at: keyof typeof poolAt, act = 1): string[] => [...partsOf(b, poolAt[at]).filter((id) => b.mayShow(id, at) && (at !== "port" || act <= b.numbers.port.commons || rarityOf(b, id) !== "common")), ...(at === "graveyard" ? b.lies(act) : [])];
/** Her own new parts: one of those a port sells is always of these, in every act. */
const hersAtPort = (b: Lists): string[] => partsOf(b, "grown").filter((id) => b.mayShow(id, "port"));
/** Who is locked up in a group's ships. */
export const lockedIn = (b: Lists, group: string): string | null => b.groups[group]?.foes.map((f) => b.foes[f]?.frees).find((p) => p !== undefined) ?? null;
export const showsOf = (b: Lists, rank: Rank): number => b.numbers.shows[rank] + b.numbers.rules.shown;
const pays = (b: Lists, t: Turn): boolean => t.kind !== "boss" || t.act < b.numbers.acts;

/** The share of whole numbers in a range that are `n` or less. */
export const within = ([lo, hi]: Range, n: number): number => Math.max(0, Math.min(1, (Math.floor(n) - lo + 1) / (hi - lo + 1)));
/** The chance that a part a port has can be paid for. */
export function paid(b: Lists, id: string, act: number, containers: number): number {
  const r = rarityOf(b, id);
  if (r === null) return 0;
  const f = b.cards[id]?.ways === null ? 0 : (b.numbers.port.grown[act - 1] ?? 0), { part, furthered } = b.numbers.port;
  return (1 - f) * within(part[r], containers) + f * within(part[r], containers - furthered);
}

export const SHOWN = ["common", "uncommon", "rare"] as const satisfies readonly Shown[];
/**
 * How many of each rarity are among `n` different ones shown of a list, on average, each weighed by its rarity. Those of one
 * rarity are alike, so it is enough to follow how many of each are out.
 */
function drawnOf(b: Lists, list: readonly string[], n: number, /** What a rare weighs there. */ rare = b.numbers.weight.rare): { readonly of: readonly (readonly string[])[]; readonly mean: readonly number[] } {
  const kinds = SHOWN;
  const of = kinds.map((k) => list.filter((id) => rarityOf(b, id) === k));
  const w = kinds.map((k) => (k === "rare" ? rare : b.numbers.weight[k]));
  let at = new Map<string, { out: number[]; p: number }>([["0,0,0", { out: [0, 0, 0], p: 1 }]]);
  for (let i = 0; i < Math.min(n, list.length); i++) {
    const next: typeof at = new Map();
    for (const { out, p } of at.values()) {
      const left = of.map((l, k) => (l.length - (out[k] as number)) * (w[k] as number));
      const all = left.reduce((x, y) => x + y, 0);
      left.forEach((x, k) => {
        if (x <= 0) return;
        const o = out.map((v, j) => (j === k ? v + 1 : v));
        const key = o.join();
        next.set(key, { out: o, p: (next.get(key)?.p ?? 0) + (p * x) / all });
      });
    }
    at = next;
  }
  return { of, mean: kinds.map((_, k) => [...at.values()].reduce((x, { out, p }) => x + p * (out[k] as number), 0)) };
}
/** The chance of each of a list to be among `n` different ones shown of it. */
export function among(b: Lists, list: readonly string[], n: number, rare?: number): Map<string, number> {
  const { of, mean } = drawnOf(b, list, n, rare);
  return new Map(of.flatMap((l, k) => l.map((id) => [id, (mean[k] as number) / l.length] as const)));
}

/** The chance of each part to lie at a port of an act: one of her own first, and then others of all that is sold there. */
export function atPort(b: Lists, act: number): Map<string, number> {
  const all = poolOf(b, "port", act), first = among(b, hersAtPort(b), 1), out = new Map(first);
  for (const [one, p] of first) for (const [id, q] of beside(b, b.sure("port", act), all.filter((x) => x !== one), b.numbers.port.deals.part - 1)) out.set(id, (out.get(id) ?? 0) + p * q);
  return out;
}
/** The chance of each to be among `n` shown, the first of which is one of `sure`, where there are any. */
function beside(b: Lists, sure: readonly string[], all: readonly string[], n: number): Map<string, number> {
  if (sure.length === 0) return among(b, all, n);
  const first = among(b, sure, 1), out = new Map(first);
  for (const [one, p] of first) for (const [id, q] of among(b, all.filter((x) => x !== one), n - 1)) out.set(id, (out.get(id) ?? 0) + p * q);
  return out;
}
/** The chance of each part to lie in a wreck field of an act. */
export const inField = (b: Lists, act: number): Map<string, number> => beside(b, b.sure("graveyard", act), poolOf(b, "graveyard", act), b.numbers.graveyard.parts);
/** How many common, uncommon and rare ones such a port has, on average. */
const raritiesOf = (b: Lists, of: ReadonlyMap<string, number>): readonly number[] => SHOWN.map((k) => [...of].reduce((n, [id, p]) => n + (rarityOf(b, id) === k ? p : 0), 0));
export const raritiesAtPort = (b: Lists, act: number): readonly number[] => raritiesOf(b, atPort(b, act));
export const raritiesInField = (b: Lists, act: number): readonly number[] => raritiesOf(b, inField(b, act));

/** How many common, uncommon and rare ones are shown, on average, by every one of these lists together. */
export const rarities = (b: Lists, lists: readonly (readonly string[])[], n: number): readonly number[] => lists.map((l) => drawnOf(b, l, n).mean).reduce<readonly number[]>((x, m) => x.map((v, i) => v + (m[i] as number)), SHOWN.map(() => 0));

/** The kinds of ship in a group, and how many of each there are. */
const kindsIn = (b: Lists, group: string): readonly { readonly foe: string; readonly ships: number }[] => { const foes = b.groups[group]?.foes ?? []; return [...new Set(foes)].map((foe) => ({ foe, ships: foes.filter((f) => f === foe).length })); };
const ownOf = (b: Lists, foe: string): readonly string[] => b.foes[foe]?.parts ?? [];
const binomial = (n: number, k: number): number => Array.from({ length: k }, (_, i) => (n - i) / (i + 1)).reduce((x, y) => x * y, 1);
/** The chance of each part to be among those that a wreck of this ship shows beside its own one, of whose kind each is as likely (`layWrecks` in rules/stock.ts). */
export function othersOn(b: Lists, foe: string, rank: Rank): Map<string, number> {
  const own = ownOf(b, foe), { made, stolen } = b.beside(foe), n = showsOf(b, rank) - (own.length === 0 ? 0 : 1), out = new Map<string, number>();
  for (const [one, first] of own.length === 0 ? [["", 1] as const] : ownOdds(b, own, rank)) for (let k = 0; k <= n; k++) {
    // So many of them are stolen.
    const p = (binomial(n, k) * b.numbers.stolen ** k * (1 - b.numbers.stolen) ** (n - k)) * first;
    for (const [ids, many] of [[made, n - k], [stolen, k]] as const) for (const [id, q] of among(b, ids.filter((x) => x !== one), many, b.numbers.rareAt.beside)) out.set(id, (out.get(id) ?? 0) + p * q);
  }
  return out;
}
/** The chance of each part to be on one wreck of this ship. */
export function onWreck(b: Lists, foe: string, rank: Rank): Map<string, number> { const out = othersOn(b, foe, rank); for (const [id, p] of ownOdds(b, ownOf(b, foe), rank)) out.set(id, (out.get(id) ?? 0) + p); return out; }
/** How many common, uncommon and rare parts the wrecks of a group show on average, when she holds them all. */
export const onWrecks = (b: Lists, group: string): readonly number[] => (b.groups[group]?.foes ?? []).map((foe) => raritiesOf(b, onWreck(b, foe, b.groups[group]?.rank ?? "fight"))).reduce<readonly number[]>((x, m) => x.map((v, i) => v + (m[i] as number)), SHOWN.map(() => 0));

/** The chance of each part to be on a wreck she holds of each fight. Kept: only another share of wrecks held changes it. */
let fromFights: { readonly b: Lists; readonly held: number; readonly of: ReadonlyMap<string, ReadonlyMap<string, number>> } | null = null;
const fightsOf = (b: Lists, held: number): ReadonlyMap<string, ReadonlyMap<string, number>> => (fromFights?.b === b && fromFights.held === held ? fromFights : (fromFights = { b, held, of: new Map(Object.keys(b.groups).map((g) => [g, fromFight(b, g, held)])) })).of;
/** That two wrecks never show the same is reckoned with for the own parts of ships of one kind; for the others it changes a hundredth. */
function fromFight(b: Lists, group: string, held: number): Map<string, number> {
  const rank = b.groups[group]?.rank ?? "fight", miss = new Map<string, number>(), shows = (id: string, p: number): void => void miss.set(id, (miss.get(id) ?? 1) * (1 - p));
  for (const { foe, ships } of kindsIn(b, group)) {
    const own = ownOdds(b, ownOf(b, foe), rank);
    for (const [id, p] of own) shows(id, Array.from({ length: ships + 1 }, (_, n) => binomial(ships, n) * held ** n * (1 - held) ** (ships - n) * (n >= own.size ? 1 : 1 - (1 - p) ** n)).reduce((x, y) => x + y, 0));
    for (const [id, p] of othersOn(b, foe, rank)) for (let i = 0; i < ships; i++) shows(id, held * p);
  }
  return new Map([...miss].map(([id, m]) => [id, 1 - m]));
}

// ---------------------------------------------------------------------------
// Worked out.

export type Chance = { /** After each stop. */ readonly seen: readonly number[]; readonly able: readonly number[] };

/** The mean, over every choice of `j` of them, of their product: what `j` fights miss when nobody knows which they will be. */
function meanProduct(q: readonly number[], j: number): number {
  const n = Math.min(j, q.length);
  // e[k] / (n over k), built up so that no number grows large.
  const e = Array.from({ length: n + 1 }, (_, k): number => (k === 0 ? 1 : 0));
  q.forEach((x, i) => {
    for (let k = Math.min(n, i + 1); k > 0; k--) e[k] = ((e[k] as number) * (i + 1 - k) + (e[k - 1] as number) * x * k) / (i + 1);
  });
  return e[n] as number;
}

/** The same where each is drawn as often as its weight says. */
function meanWeighed(q: readonly number[], w: readonly number[], j: number): number {
  const n = Math.min(j, q.length), all = (of: readonly number[]): number => of.reduce((e, x) => e.map((y, k) => y + (k > 0 ? (e[k - 1] as number) * x : 0)), Array.from({ length: n + 1 }, (_, k): number => (k === 0 ? 1 : 0)))[n] as number;
  return all(q.map((x, i) => x * (w[i] as number))) / all(w);
}

/** How likely it is that `k` of `draws` are good ones, out of `all` that hold `good`. */
function hyper(all: number, good: number, draws: number): number[] {
  const of = (n: number, k: number): number => { let x = k < 0 || k > n ? 0 : 1; for (let i = 0; i < k && x > 0; i++) x = (x * (n - i)) / (i + 1); return x; };
  const n = Math.min(draws, all), ways = of(all, n);
  return Array.from({ length: draws + 1 }, (_, k) => (k > n ? 0 : (of(good, k) * of(all - good, n - k)) / ways));
}
/** How likely it is that `n` of the fights she makes later in an act are soft: those near the way in all are, the others are dealt from whoever is left. */
function softLater(b: Lists, act: number, soft: number, hard: number, first: boolean, later: number): number[] {
  const out = new Array<number>(later + 1).fill(0), one = first ? 1 : 0;
  const may = besideIn(act).map((p, n) => (n >= one ? p : 0)), sum = may.reduce((x, p) => x + p, 0);
  for (const [fights, pf] of fightsIn(b)) may.forEach((pn, n) => {
    if (pn === 0) return;
    const near = Math.min(n, soft);
    hyper(Math.max(later, fights - one), Math.max(0, near - one), later).forEach((pm, m) => {
      if (pm > 0) hyper(soft + hard - near, soft - near, later - m).forEach((pi, i) => void (out[m + i] = (out[m + i] as number) + (pf * pn * pm * pi) / sum));
    });
  });
  return out;
}

/** The signals that hand something over by name, a part or a person. Those that only follow from a choice at another are not counted anywhere here. */
const namedBy = (b: Lists, id: string): string[] => Object.keys(b.signals).filter((s) => b.signals[s]?.after === undefined && b.signals[s]?.choices.some((c) => c.gain.some((g) => handsOver(g.v) && g["id"] === id)));
const handsOver = (verb: string): boolean => verb === "card" || verb === "gain";
/** The chance, after each stop, that none of these signals has come yet. None comes twice, and all that are left for an act are alike. */
function unheard(b: Lists, turns: readonly Turn[], of: readonly string[]): number[] {
  if (of.length === 0) return turns.map(() => 1);
  // The others that come in the same acts are alike as well, so it is enough to follow how many of each kind were heard.
  const acts = Array.from({ length: b.numbers.acts }, (_, i) => i + 1), kinds = new Map<string, number>();
  for (const s of Object.keys(b.signals).filter((x) => b.signals[x]?.after === undefined && !of.includes(x))) {
    const when = acts.filter((a) => signalsOf(b, a).includes(s)).join();
    kinds.set(when, (kinds.get(when) ?? 0) + 1);
  }
  let at = new Map([["", { heard: [...kinds].map(() => 0), p: 1 }]]);
  return turns.map((t) => {
    if (t.kind === "signal") {
      const next: typeof at = new Map(), good = signalsOf(b, t.act).filter((s) => of.includes(s)).length;
      const add = (heard: number[], p: number): void => void next.set(heard.join(), { heard, p: (next.get(heard.join())?.p ?? 0) + p });
      for (const { heard, p } of at.values()) {
        const left = [...kinds].map(([when, n], k) => (when.split(",").includes(String(t.act)) ? n - (heard[k] as number) : 0)), all = left.reduce((x, n) => x + n, good);
        if (all === 0) add(heard, p);
        left.forEach((n, k) => { if (n > 0) add(heard.map((h, j) => (j === k ? h + 1 : h)), (p * n) / all); });
      }
      at = next;
    }
    return [...at.values()].reduce((x, { p }) => x + p, 0);
  });
}

/** The lifeboats still to come after each stop of the route: for each the run keeps back somebody who costs nothing. */
const boatsAhead = (b: Lists, turns: readonly Turn[]): number[] => turns.map((t, i) => {
  const { acts, stops } = b.numbers, made = turns.slice(0, i + 1).filter((x) => x.act === t.act && x.kind === "lifeboat").length;
  return (acts - t.act) * stops.lifeboat + Math.max(0, stops.lifeboat - made);
});

/**
 * The strangers of a route. Any two who both cost nothing, or both do, and are met in the same acts are as likely as each other, so it
 * is enough to count how many of each such kind are left. `strange`: the chance that a hard ship frees one.
 */
export function strangersOn(b: Lists, turns: readonly Turn[], means: Means, strange: (t: Turn) => number): ReadonlyMap<string, Chance> {
  const kinds = new Map<string, string[]>();
  for (const id of peopleOf(b)) { const key = `${costless(b, id)} ${b.people[id]?.acts ?? ""}`; kinds.set(key, [...(kinds.get(key) ?? []), id]); }
  const alike = [...kinds.values()], ahead = boatsAhead(b, turns), can = within(b.numbers.port.person, means.containers), sum = (n: readonly number[]): number => n.reduce((x, y) => x + y, 0);
  const lines = alike.map((ids) => ({ ids, free: costless(b, ids[0] as string), met: 0, could: 0, seen: [] as number[], able: [] as number[] }));
  /** How likely it is that so many of each kind are still to be met. */
  let left = new Map<string, { readonly n: readonly number[]; readonly p: number }>([["", { n: alike.map((ids) => ids.length), p: 1 }]]);
  for (const [i, t] of turns.entries()) {
    const comes = (chance: number, share: number, kept: boolean): void => {
      const next = new Map<string, { readonly n: readonly number[]; readonly p: number }>();
      const add = (n: readonly number[], p: number): void => { if (p > 0) next.set(n.join(" "), { n, p: p + (next.get(n.join(" "))?.p ?? 0) }); };
      for (const { n, p } of left.values()) {
        const here = n.map((x, k) => (metIn(b, alike[k]?.[0] as string, t.act) ? x : 0)), free = here.map((x, k) => (lines[k]?.free ? x : 0));
        const pool = kept && sum(free) > 0 ? free : sum(free) > (ahead[i] as number) ? here : here.map((x, k) => x - (free[k] as number)), all = sum(pool);
        for (const [k, line] of lines.entries()) {
          const of = all > 0 ? (p * chance * (pool[k] as number)) / all : 0;
          line.met += of; line.could += of * share;
          add(n.map((x, m) => (m === k ? x - 1 : x)), of);
        }
        add(n, all > 0 ? p * (1 - chance) : p);
      }
      left = next;
    };
    if (t.kind === "hard") comes(strange(t), 1, false);
    if (t.kind === "lifeboat") for (let j = 0; j < b.numbers.lifeboat; j++) comes(1, 1, j === 0);
    if (t.kind === "port") for (let j = 0; j < b.numbers.port.deals.person; j++) comes(1, can, false);
    for (const line of lines) { line.seen.push(line.met / line.ids.length); line.able.push(line.could / line.ids.length); }
  }
  return new Map(lines.flatMap(({ ids, seen, able }) => ids.map((id) => [id, { seen, able }] as const)));
}

export function reckon(b: Lists, route: Route, means: Means): Map<string, Chance> {
  const turns = turnsOf(route);
  const out = new Map<string, Chance>();
  const { numbers } = b;
  const fights = fightsOf(b, means.held);
  const named = turns.flatMap((t) => (t.group === null ? [] : [t.group]));
  /** What may stand at a fight nobody named. */
  const open = (act: number, rank: Rank): string[] => groupsOf(b, act, rank).filter((g) => !named.includes(g));
  const isSoft = (g: string): boolean => b.groups[g]?.soft === true;
  /** What the unnamed fights of an act miss, when nobody is met twice: the one she makes first lies beside the way in. */
  const missing = (act: number, first: boolean, later: number, q: (g: string) => number): number => {
    const all = open(act, "fight"), soft = all.filter(isSoft).map(q), others = all.filter((g) => !isSoft(g)), hard = others.map(q), often = others.map((g) => oftenOf(b, g)), one = first ? 1 : 0;
    const begins = first ? all.filter((g) => opens(b, g)) : [], ofSoft = (n: number): number => (begins.length === 0 ? meanProduct(soft, one + n) : begins.reduce((sum, g) => sum + q(g) * meanProduct(all.filter((x) => isSoft(x) && x !== g).map(q), n), 0) / begins.length);
    return softLater(b, act, soft.length, often.reduce((x, y) => x + y, 0), first, later).reduce((sum, p, n) => sum + (p === 0 ? 0 : p * ofSoft(n) * meanWeighed(hard, often, later - n)), 0);
  };
  const ports = Array.from({ length: numbers.acts }, (_, i) => atPort(b, i + 1));
  const graves = Array.from({ length: numbers.acts }, (_, i) => inField(b, i + 1));
  const grown = among(b, poolOf(b, "quiet"), numbers.rules.grown);
  const hands = numbers.start.arms;

  for (const id of partsOf(b)) {
    const seen: number[] = [], able: number[] = [];
    const silent = unheard(b, turns, namedBy(b, id));
    let missed = 1, passed = 1;
    const unnamed = new Map<string, number>(), opens = new Set<number>();
    for (const [i, t] of turns.entries()) {
      let p = 0, a: number | null = null;
      const rank = (t.kind === "fight" || t.kind === "hard" || t.kind === "boss") && pays(b, t) ? t.kind : null;
      if (rank !== null && t.group !== null) p = fights.get(t.group)?.get(id) ?? 0;
      else if (rank === "fight" && turns[i - 1]?.act !== t.act) opens.add(t.act);
      else if (rank !== null) unnamed.set(`${t.act} ${rank}`, (unnamed.get(`${t.act} ${rank}`) ?? 0) + 1);
      else if (t.kind === "port") { p = ports[t.act - 1]?.get(id) ?? 0; a = p * paid(b, id, t.act, means.containers); }
      else if (t.kind === "graveyard") { p = graves[t.act - 1]?.get(id) ?? 0; a = numbers.graveyard.hands[rarityOf(b, id) as Shown] <= hands ? p : 0; }
      else if (t.kind === "quiet") p = 1 - (1 - (grown.get(id) ?? 0)) ** t.grow;
      missed *= 1 - p;
      passed *= 1 - (a ?? p);
      let some = silent[i] as number;
      const miss = (g: string): number => 1 - (fights.get(g)?.get(id) ?? 0);
      for (const [k, n] of unnamed) {
        const [act, r] = k.split(" ") as [string, Rank];
        if (r !== "fight") some *= meanProduct(open(Number(act), r).map(miss), n);
      }
      for (let act = 1; act <= t.act; act++) some *= missing(act, opens.has(act), unnamed.get(`${act} fight`) ?? 0, miss);
      seen.push(1 - missed * some);
      able.push(1 - passed * some);
    }
    out.set(id, { seen, able });
  }

  // Whoever is locked up is met where their ship is.
  for (const id of new Set(Object.keys(b.groups).flatMap((g) => lockedIn(b, g) ?? []))) {
    const seen: number[] = [], unnamed = new Map<string, number>();
    let missed = 1;
    for (const t of turns) {
      if ((t.kind === "hard" || t.kind === "boss") && pays(b, t)) {
        if (t.group !== null) missed *= lockedIn(b, t.group) === id ? 0 : 1;
        else unnamed.set(`${t.act} ${t.kind}`, (unnamed.get(`${t.act} ${t.kind}`) ?? 0) + 1);
      }
      let some = 1;
      for (const [k, n] of unnamed) { const [act, r] = k.split(" ") as [string, Rank]; some *= meanProduct(open(Number(act), r).map((g) => (lockedIn(b, g) === id ? 0 : 1)), n); }
      seen.push(1 - missed * some);
    }
    out.set(id, { seen, able: seen });
  }
  /** The share of an act's hard ships that hold nobody by name: those free a stranger. */
  const strange = (t: Turn): number => {
    const of = t.group === null ? open(t.act, "hard") : [t.group];
    return of.filter((g) => lockedIn(b, g) === null).length / Math.max(1, of.length);
  };
  // The Warden is locked up in a ship, and can be met as a stranger as well.
  const either = (a: readonly number[], had: readonly number[] | undefined): readonly number[] => a.map((p, i) => 1 - (1 - p) * (1 - (had?.[i] ?? 0)));
  for (const [id, { seen, able }] of strangersOn(b, turns, means, strange)) { const had = out.get(id); out.set(id, { seen: either(seen, had?.seen), able: either(able, had?.able) }); }

  // Somebody only a signal brings.
  for (const id of Object.keys(b.people).filter((p) => b.people[p]?.tier === "signal")) {
    const seen = unheard(b, turns, namedBy(b, id)).map((p) => 1 - p);
    out.set(id, { seen, able: seen });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Rolled.

export type Rolls = {
  readonly runs: number;
  readonly turns: number;
  /** For each run, the stop at which each thing was first seen, and first within reach; NEVER where it was not. */
  first(id: string, able: boolean): Uint8Array;
};
export const NEVER = 255;

function weighed(d: Die, ids: readonly string[], weight: (id: string) => number, n: number, each: (id: string) => void): void {
  const left = [...ids];
  let all = left.reduce((x, id) => x + weight(id), 0);
  for (let i = 0; i < n && left.length > 0; i++) {
    let at = d() * all, k = 0;
    while (k < left.length - 1 && (at -= weight(left[k] as string)) >= 0) k++;
    const id = left[k] as string;
    all -= weight(id);
    left.splice(k, 1);
    each(id);
  }
}
const shuffled = <T>(d: Die, of: readonly T[]): T[] => {
  const out = [...of];
  for (let i = out.length - 1; i > 0; i--) {
    const j = Math.floor(d() * (i + 1));
    [out[i], out[j]] = [out[j] as T, out[i] as T];
  }
  return out;
};

/** The fights of one act in the order she meets them, the first at the end: those near the way in are dealt from the soft ones, the others from whoever is left. */
function asDealt(b: Lists, d: Die, act: number, all: readonly string[], soft: (g: string) => boolean, first: boolean): string[] {
  const pick = (of: readonly (readonly [number, number])[]): number => { let at = d() * of.reduce((x, [, p]) => x + p, 0); return (of.find(([, p]) => (at -= p) < 0) ?? of.at(-1))?.[0] ?? 0; };
  const near = pick(besideIn(act).map((p, n) => [n, first && n === 0 ? 0 : p] as const)), count = pick(fightsIn(b));
  const mild = all.filter(soft), opening = first ? mild.find((g) => opens(b, g)) : undefined, beside = (opening === undefined ? mild : [opening, ...mild.filter((g) => g !== opening)]).slice(0, near), others = all.filter((g) => !beside.includes(g)).map((g) => ({ g, when: -Math.log(1 - d()) / oftenOf(b, g) })).sort((x, y) => x.when - y.when).map((x) => x.g);
  const met = [...(first ? beside.slice(1) : beside), ...others.slice(0, Math.max(0, count - beside.length))];
  return [...others.slice(Math.max(0, count - beside.length)), ...shuffled(d, met), ...(first ? beside.slice(0, 1) : [])];
}

/** Plays the route `runs` times over, rolling what the rules roll. */
export function roll(b: Lists, route: Route, means: Means, runs: number, seed = 1): Rolls {
  const d = loose(seed);
  const { numbers } = b;
  const turns = turnsOf(route);
  const ids = [...partsOf(b), ...Object.keys(b.people)];
  const at = new Map(ids.map((id, i) => [id, i]));
  const seen = ids.map(() => new Uint8Array(runs).fill(NEVER)), able = ids.map(() => new Uint8Array(runs).fill(NEVER));
  const named = turns.flatMap((t) => (t.group === null ? [] : [t.group]));
  const w = new Map(partsOf(b).map((id) => [id, numbers.weight[rarityOf(b, id) as Shown]]));
  const weight = (id: string): number => w.get(id) ?? 0;
  const pools = { hers: hersAtPort(b), port: Array.from({ length: numbers.acts }, (_, i) => poolOf(b, "port", i + 1)), graveyard: Array.from({ length: numbers.acts }, (_, i) => poolOf(b, "graveyard", i + 1)), quiet: poolOf(b, "quiet") };
  const plain = peopleOf(b), hands = numbers.start.arms, ahead = boatsAhead(b, turns);
  const cost = ([lo, hi]: Range): number => lo + Math.floor(d() * (hi - lo + 1));
  for (let r = 0; r < runs; r++) {
    const folk = [...plain];
    const foes = new Map<string, string[]>();
    const heard = new Set<string>(), freed = new Set<string>();
    turns.forEach((t, i) => {
      const note = (id: string, can: boolean): void => {
        const k = at.get(id);
        if (k === undefined) return;
        const s = seen[k] as Uint8Array, a = able[k] as Uint8Array;
        if (s[r] === NEVER) s[r] = i;
        if (can && a[r] === NEVER) a[r] = i;
      };
      const meet = (can: () => boolean, kept = false): void => {
        const here = folk.filter((id) => metIn(b, id, t.act)), first = kept ? here.filter((id) => costless(b, id)) : [], pool = first.length > 0 ? first : mayCome(b, here, ahead[i] as number);
        const who = pool[Math.floor(d() * pool.length)];
        if (who === undefined) return;
        folk.splice(folk.indexOf(who), 1);
        note(who, can());
      };
      if (t.kind === "boss" && !pays(b, t)) return;
      if (t.kind === "fight" || t.kind === "hard" || t.kind === "boss") {
        const key = `${t.act} ${t.kind}`;
        let left = foes.get(key);
        if (left === undefined) {
          left = shuffled(d, groupsOf(b, t.act, t.kind).filter((g) => !named.includes(g)));
          if (t.kind === "fight") left = asDealt(b, d, t.act, left, (g) => b.groups[g]?.soft === true, turns[i - 1]?.act !== t.act);
          foes.set(key, left);
        }
        const g = t.group ?? left.pop();
        if (g !== undefined) {
          const rank: Rank = t.kind, held = (b.groups[g]?.foes ?? []).filter(() => means.held >= 1 || d() < means.held), out = new Set<string>(), left = (ids: readonly string[]): string[] => ids.filter((id) => !out.has(id)), lays = (id: string): void => { out.add(id); note(id, true); };
          const own = held.map((foe) => { const odds = ownOdds(b, ownOf(b, foe), rank), mine: string[] = []; weighed(d, left(ownOf(b, foe)), (id) => odds.get(id) ?? 0, 1, (id) => { mine.push(id); lays(id); }); return mine; });
          held.forEach((foe, i) => { const mine = own[i]!; for (let k = ownOf(b, foe).length === 0 ? 0 : 1; k < showsOf(b, rank); k++) { const { made, stolen } = b.beside(foe), ids = d() < numbers.stolen ? stolen : made, odds = besideOdds(b, ids); weighed(d, unlike(ids, out, mine, odds), (id) => odds.get(id) ?? 0, 1, (id) => { mine.push(id); lays(id); }); } });
        }
        const who = g === undefined || !pays(b, t) ? null : lockedIn(b, g);
        if (who !== null && !freed.has(who)) { freed.add(who); note(who, true); } else if (t.kind === "hard") meet(() => true);
      } else if (t.kind === "port") {
        const had: string[] = [];
        const sells = (id: string): void => {
          had.push(id);
          const more = b.cards[id]?.ways !== null && d() < (numbers.port.grown[t.act - 1] ?? 0) ? numbers.port.furthered : 0;
          note(id, cost(numbers.port.part[rarityOf(b, id) as Shown]) + more <= means.containers);
        };
        weighed(d, pools.hers, weight, 1, sells);
        weighed(d, b.sure("port", t.act), weight, 1, sells);
        weighed(d, (pools.port[t.act - 1] ?? []).filter((id) => !had.includes(id)), weight, numbers.port.deals.part - had.length, sells);
        for (let n = 0; n < numbers.port.deals.person; n++) meet(() => cost(numbers.port.person) <= means.containers);
      } else if (t.kind === "graveyard") {
        const had: string[] = [], lies = (id: string): void => { had.push(id); note(id, numbers.graveyard.hands[rarityOf(b, id) as Shown] <= hands); };
        weighed(d, b.sure("graveyard", t.act), weight, 1, lies);
        weighed(d, (pools.graveyard[t.act - 1] ?? []).filter((id) => !had.includes(id)), weight, numbers.graveyard.parts - had.length, lies);
      } else if (t.kind === "quiet") for (let n = 0; n < t.grow; n++) weighed(d, pools.quiet, weight, numbers.rules.grown, (id) => note(id, true));
      else if (t.kind === "lifeboat") for (let n = 0; n < numbers.lifeboat; n++) meet(() => true, n === 0);
      else {
        const here = signalsOf(b, t.act).filter((s) => !heard.has(s));
        const s = here[Math.floor(d() * here.length)];
        if (s !== undefined) {
          heard.add(s);
          for (const c of b.signals[s]?.choices ?? []) for (const g of c.gain) if (handsOver(g.v)) note(String(g["id"]), true);
        }
      }
    });
  }
  return { runs, turns: turns.length, first: (id, can) => ((can ? able : seen)[at.get(id) ?? -1] ?? new Uint8Array(runs).fill(NEVER)) };
}

/** In how many of a hundred rolled runs each number of `ids` had come by stop `by`: `[none, one, two, ...]`, as shares. */
export function howMany(rolls: Rolls, ids: readonly string[], able: boolean, by: number): number[] {
  const firsts = ids.map((id) => rolls.first(id, able));
  const out = new Array<number>(ids.length + 1).fill(0);
  for (let r = 0; r < rolls.runs; r++) out[firsts.reduce((n, f) => n + ((f[r] as number) <= by ? 1 : 0), 0)]!++;
  return out.map((n) => n / rolls.runs);
}
/** The largest distance between what was worked out and what was rolled, after the last stop, in shares of one. */
export function apart(sums: ReadonlyMap<string, Chance>, rolls: Rolls): number {
  let worst = 0;
  for (const [id, c] of sums) for (const able of [false, true]) {
    const n = rolls.first(id, able).reduce((x, f) => x + (f === NEVER ? 0 : 1), 0) / rolls.runs;
    worst = Math.max(worst, Math.abs(n - ((able ? c.able : c.seen).at(-1) ?? 0)));
  }
  return worst;
}
