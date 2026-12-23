// Two builds of one game beside each other: run by run on the seeds both were played on, and fight by fight. A build's
// runs are kept with its page in as few numbers as that takes, so the next build is set beside them with no run played
// again (reading.ts makes the facts of a page, these among them).

import type { Count, InLot } from "./how-sure.ts";
import { apartInLots, fisher, groupBy, signFlip } from "./how-sure.ts";
import type { KitRow } from "./kit-row.ts";
import { mixString } from "./model.ts";
import type { Came, Failed, Played, Who } from "./reading.ts";

export const won = (r: KitRow): boolean => r.result === "won";
export const ended = (r: KitRow): boolean => r.result !== "capped";
export const fightsWon = (r: KitRow): number => r.fights.filter((f) => f.won).length;
export const tenth = (x: number): number => Math.round(10 * x) / 10;

// ---- run by run ----------------------------------------------------------------------------------------

/**
 * What one run came to, kept so that a later build can be set beside this one run by run: its seed, 1 where it was won, the
 * fights it won, the act and day it ended, and a mark of all it did. Two runs with one mark did the same from first to last.
 */
export type SeedRun = readonly [seed: number, won: 0 | 1, fights: number, act: number, day: number, did: string];

/**
 * The runs of one player, in one form (`quick`), by one kit. Only runs alike in all three can be set side by side.
 * `broke`: the seeds whose run never ended, or failed. Those given up for their time alone are in neither.
 */
export type BySeed = { readonly who: Who; readonly quick: boolean; readonly kit: string; readonly runs: readonly SeedRun[]; readonly broke?: readonly number[] };

/** Runs of two builds on the same seeds. `onlyNow`, `onlyThen`: the pairs won in one of the two alone. */
export type Pairs = {
  /** Null: both players' together. */
  readonly who: Who | null;
  readonly now: Came;
  readonly then: Came;
  readonly onlyNow: number;
  readonly onlyThen: number;
  /** The pairs that did the same from first to last. */
  readonly alike: number;
  /** The chance that luck alone sets the runs won, and the fights won in a run, this far apart. */
  readonly pWon: number;
  readonly pFights: number;
};

/** This build beside the one before it, on the same seeds. */
export type Since = {
  /** Each run beside one by the same player in the same form: all of them together, then each player's. */
  readonly like: readonly Pairs[];
  /**
   * For a player that played this reading in another form than the page before had it in, or by another kit: that page's
   * runs beside this one's. The player changed there as well as the build, so nothing is claimed from it.
   */
  readonly unlike: readonly (Pairs & { /** The form it had then. */ readonly quick: boolean })[];
  /** The acts of a whole run in each build, by the runs that were won. Null: none was won in one of them. */
  readonly acts: { readonly now: number; readonly then: number } | null;
};

/** All a run did, as a short mark: what it met, what each fight cost, what it chose and what it ended with. What the kit only notes beside that is left out, so a newer kit's rows of the same run have the same mark. */
export function didOf(r: KitRow): string {
  const said = [
    [r.result, r.act, r.day],
    r.fights.map((f) => [f.act, f.day, f.case, f.hpIn, f.hpOut, f.maxHp, f.turns, f.won]),
    r.cards.map((c) => [c.act, c.from, c.offered, c.took]),
    r.rests.map((x) => [x.act, x.hp, x.maxHp, x.chose]),
    r.forks.map((x) => [x.act, x.hp, x.took]),
    r.deck,
    r.relics,
  ];
  return mixString(JSON.stringify(said)).toString(36);
}

/** Given up for the time it took (kit-runner.ts, or the reading's own clock), or killed from outside, as a full machine does: not stopped by a fault. */
export const gaveUp = (f: Failed): boolean => /^(no end |its process ended \(SIG(KILL|TERM)\))/.test(f.why);

/** What a reading asks of a player beside its name; what stands before the first of these was laid on it by the runner. */
const ASKED: readonly string[] = ["--prefer", "--omit", "--max-steps", "--draft", "--habits", "--route"];

/**
 * The kit a run counts as: the one that played it, with the flags the strongest player had taken up by then (strongest.ts),
 * which make it another player and are no part of the kit's own mark. Its quick form takes none.
 */
export function kitIn({ arm, row }: Played): string {
  const words = arm.quick ? [] : row.player.split(" ").slice(1);
  const asked = words.findIndex((w) => ASKED.includes(w));
  return [row.kit, ...(asked === -1 ? words : words.slice(0, asked))].join(" ");
}

/** The kits of a set of runs, by what `kitIn` says of each: their own marks, without the flags. */
export const kitsIn = (kits: string): string => [...new Set(kits.split("+").map((k) => k.split(" ")[0]!))].sort().join("+");

/** The runs by the player that played them. A run that failed does not say by which kit: it is with those of its player's that did, or by itself. */
export function bySeed(played: readonly Played[], failed: readonly Failed[]): BySeed[] {
  const player = (x: Played | Failed): string => `${x.arm.who} ${x.arm.quick}`;
  const fell = groupBy(failed.filter((f) => !gaveUp(f)), player);
  const sets = [...groupBy(played, (p) => `${player(p)} ${kitIn(p)}`).values()].map((ps): BySeed => {
    const its = ps.filter((p) => ended(p.row)).map(({ row: r }): [number, SeedRun] => [r.seed, [r.seed, won(r) ? 1 : 0, fightsWon(r), r.act, r.day, didOf(r)]]);
    const broke = [...ps.filter((p) => !ended(p.row)).map((p) => p.row.seed), ...(fell.get(player(ps[0]!)) ?? []).map((f) => f.seed)];
    return { who: ps[0]!.arm.who, quick: ps[0]!.arm.quick, kit: kitIn(ps[0]!), runs: [...new Map(its).values()].sort((a, b) => a[0] - b[0]), ...(broke.length === 0 ? {} : { broke }) };
  });
  const alone = [...fell].filter(([who]) => !played.some((p) => player(p) === who));
  return [...sets, ...alone.map(([, fs]): BySeed => ({ who: fs[0]!.arm.who, quick: fs[0]!.arm.quick, kit: "", runs: [], broke: fs.map((f) => f.seed) }))];
}

type Pair = { readonly who: Who; readonly now: SeedRun; readonly then: SeedRun };

function pairs(now: BySeed, then: BySeed): Pair[] {
  const its = new Map(then.runs.map((r) => [r[0], r]));
  return now.runs.flatMap((r) => (its.has(r[0]) ? [{ who: now.who, now: r, then: its.get(r[0])! }] : []));
}

export const cameOf = (runs: readonly SeedRun[]): Came => ({ won: runs.filter((r) => r[1] === 1).length, runs: runs.length, fights: tenth(runs.reduce((s, r) => s + r[2], 0) / Math.max(1, runs.length)) });

function pairFacts(who: Who | null, ps: readonly Pair[]): Pairs {
  /** Runs on one seed have its luck in common, whoever played them, so they are one toss and not two. */
  const flip = (field: 1 | 2): number => signFlip([...groupBy(ps, (p) => p.now[0]).values()].map((same) => same.reduce((s, p) => s + p.now[field] - p.then[field], 0)));
  return {
    who,
    ...{ now: cameOf(ps.map((p) => p.now)), then: cameOf(ps.map((p) => p.then)) },
    ...{ onlyNow: ps.filter((p) => p.now[1] > p.then[1]).length, onlyThen: ps.filter((p) => p.then[1] > p.now[1]).length },
    alike: ps.filter((p) => p.now[5] === p.then[5]).length,
    ...{ pWon: flip(1), pFights: flip(2) },
  };
}

/** Pairs of a player's runs that are enough by themselves. */
const ENOUGH = 20;

/** Two builds' runs, those of the same seed by the same player side by side. `quick`, `was`: the form of the players whose wins this page and that build's own tell of; either may have a few runs in the other form too. Null: no run has another to stand beside. */
export function sinceOf(now: readonly BySeed[], then: readonly BySeed[], quick: boolean, was: boolean): Since | null {
  const same = (a: BySeed, b: BySeed): boolean => a.who === b.who && a.quick === b.quick && a.kit === b.kit;
  const pairsOf = (sets: readonly BySeed[]): Pair[] => sets.flatMap((a) => then.filter((b) => same(a, b)).flatMap((b) => pairs(a, b)));
  // The runs whose wins the page tells of, that it says one number of a player and not two; the few in the other form help out where those are few.
  const told = [...groupBy(pairsOf(now.filter((a) => a.quick === quick)), (p) => p.who).values()];
  const all = told.length > 0 && told.every((ps) => ps.length >= ENOUGH) ? told.flat() : pairsOf(now);
  const whos = [...groupBy(all, (p) => p.who)].map(([who, ps]) => pairFacts(who, ps));
  const main = now.filter((a) => a.quick === quick);
  const unlike = main.flatMap((a) => {
    const [most] = then.filter((b) => b.who === a.who && b.quick === was).sort((x, y) => y.runs.length - x.runs.length);
    if (most === undefined || same(a, most)) return [];
    const ps = pairs(a, most);
    return ps.length === 0 ? [] : [{ ...pairFacts(a.who, ps), quick: most.quick }];
  });
  const whole = (sets: readonly BySeed[]): number => Math.max(0, ...sets.flatMap((s) => s.runs.filter((r) => r[1] === 1).map((r) => r[3])));
  const acts = { now: whole(now), then: whole(then) };
  return all.length + unlike.length === 0 ? null : { like: all.length === 0 ? [] : whos.length === 1 ? whos : [pairFacts(null, all), ...whos], unlike, acts: Math.min(acts.now, acts.then) === 0 ? null : acts };
}

/** How many runs of two builds, on the same seeds, are set side by side to see whether they are the same game; fewer are enough where one of them got as far as any run of the build before. */
export const ALIKE = { runs: 10, deep: 5, least: 3 } as const;

/**
 * Whether two builds play the same, by runs of the same player in the same form that did the same from first to last: every
 * step of a run hangs on all before it. A run that ends on one of them and breaks on the other tells them apart; one that
 * breaks on both says nothing. Null: not known yet. The kit may be another: runs that are alike show that it makes no
 * difference. `over`: no more runs will come, so what there is must do. `runs`: how many were alike.
 */
export function alike(now: readonly BySeed[], then: readonly BySeed[], over = false): { readonly same: boolean | null; readonly runs: number } {
  const sets = now.flatMap((a) => then.filter((b) => a.who === b.who && a.quick === b.quick).map((b) => [a, b] as const));
  const ps = sets.flatMap(([a, b]) => pairs(a, b));
  const runs = ps.length;
  const brokeOnly = (a: BySeed, b: BySeed): boolean => (a.broke ?? []).some((seed) => b.runs.some((r) => r[0] === seed));
  if (ps.some((p) => p.now[5] !== p.then[5]) || sets.some(([a, b]) => brokeOnly(a, b) || brokeOnly(b, a))) return { same: false, runs };
  const furthest = Math.max(0, ...then.flatMap((b) => b.runs.map((r) => r[3])));
  const deep = ps.some((p) => p.now[3] >= furthest);
  return { same: runs >= ALIKE.runs || (runs >= ALIKE.deep && deep) || (over && runs >= ALIKE.least) ? true : null, runs };
}

/**
 * What an earlier page kept of its runs (`kept`, or what they met), by the kit it counts as. A newer kit mends what an
 * older one did wrong, and that touches few runs or none: where the first runs of a player are played again on that
 * page's build by this reading's kit (`replayed`) and are alike, by the rule for two builds that play the same, the rest
 * of its runs there count as this kit's.
 */
export function asThisKit<T extends Pick<BySeed, "who" | "quick" | "kit">>(xs: readonly T[], kept: readonly BySeed[], replayed: readonly BySeed[]): T[] {
  return xs.map((x) => {
    const its = (sets: readonly BySeed[]): BySeed[] => sets.filter((s) => s.who === x.who && s.quick === x.quick);
    const [own] = its(replayed);
    return own !== undefined && own.kit !== x.kit && alike([own], its(kept).filter((s) => s.kit === x.kit)).same === true ? { ...x, kit: own.kit } : x;
  });
}

/** Sets of runs of one player as one set each, a later run of a seed in place of an earlier. */
export function joined(sets: readonly BySeed[]): BySeed[] {
  return [...groupBy(sets, (s) => `${s.who} ${s.quick} ${s.kit}`).values()].map((ss) => {
    const broke = [...new Set(ss.flatMap((s) => s.broke ?? []))];
    return { ...ss[0]!, runs: [...new Map(ss.flatMap((s) => s.runs).map((r) => [r[0], r])).values()], ...(broke.length === 0 ? {} : { broke }) };
  });
}

// ---- fight by fight ------------------------------------------------------------------------------------------------

/** A fight of the game, in the act it was met in. */
export type Fight = { readonly act: number; readonly case: string; readonly name: string; readonly tier: string };

/** What some fights took, over the runs that met them. */
export type Took = {
  /** Runs that met one, and how many of those it ended. */
  readonly runs: number;
  readonly ended: number;
  readonly fights: number;
  /** Health one took, on average, and how sure that is: its standard error, the fights on one seed counted together. */
  readonly takes: number;
  readonly se: number;
  readonly turns: number;
  /** The share of them that took no health, and the share over in two turns. */
  readonly free: number;
  readonly short: number;
};

/** `fresh`: the build before has no such fight, by its own list of them. */
export type Foe = Took & Fight & { readonly fresh: boolean };

/** All the fights of an act of one tier; of the whole act where `tier` is "". */
export type Toll = Took & { readonly act: number; readonly tier: string };

/**
 * What one run met, in plain numbers: its seed; 1 where its last fight ended it, else 0; and for each fight three more: its
 * place in the set's `foes`, the health it took and the turns it lasted. No fight but the last can have been lost.
 */
export type MetRun = readonly number[];

/** What one player's runs met and held, kept with the page for the next build to be set beside. */
export type Met = {
  readonly who: Who;
  readonly quick: boolean;
  readonly kit: string;
  readonly foes: readonly Fight[];
  readonly runs: readonly MetRun[];
  /** Runs that held each part (a relic, by id) as they ended. */
  readonly parts: Readonly<Record<string, number>>;
  /** Cards the player chose, and by card id how many of those were gone from the deck as the run ended. */
  readonly chose: number;
  readonly gone: Readonly<Record<string, number>>;
};

const foeKey = (f: Fight): string => `${f.act} ${f.case}`;
/** Each fight once, and the place of each. */
function placesOf(all: readonly Fight[]): { readonly foes: readonly Fight[]; readonly at: (f: Fight) => number } {
  const foes = [...groupBy(all, foeKey).values()].map(([f]): Fight => ({ act: f!.act, case: f!.case, name: f!.name, tier: f!.tier }));
  const places = new Map(foes.map((f, i) => [foeKey(f), i]));
  return { foes, at: (f) => places.get(foeKey(f))! };
}

/** What the runs that ended met, by the player that played them. */
export function metOf(played: readonly Played[]): Met[] {
  const its = played.filter((p) => ended(p.row));
  return [...groupBy(its, (p) => `${p.arm.who} ${p.arm.quick} ${kitIn(p)}`).values()].map((ps): Met => {
    const rows = ps.map((p) => p.row);
    const { foes, at } = placesOf(rows.flatMap((r) => r.fights));
    return {
      ...{ who: ps[0]!.arm.who, quick: ps[0]!.arm.quick, kit: kitIn(ps[0]!), foes },
      runs: rows.map((r) => [r.seed, r.fights.at(-1)?.won === false ? 1 : 0, ...r.fights.flatMap((f) => [at(f), f.hpIn - f.hpOut, f.turns])]),
      parts: counted(rows.flatMap((r) => [...new Set(r.relics)])),
      chose: rows.reduce((s, r) => s + chosen(r).length, 0),
      gone: counted(rows.flatMap(lostCards)),
    };
  });
}

/** How often each stands in the list, the most first. */
const counted = (ids: readonly string[]): Record<string, number> => Object.fromEntries([...groupBy(ids, (x) => x)].map(([id, xs]) => [id, xs.length] as const).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])));

const chosen = (r: KitRow): string[] => r.cards.flatMap((c) => (c.took === null ? [] : [c.took]));

/** The cards the player chose that its deck no longer held as the run ended, a bettered copy being the same card. */
function lostCards(r: KitRow): string[] {
  const left = new Map(Object.entries(counted(r.deck.map((c) => c.replace(/\++$/, "")))));
  return chosen(r).filter((id) => {
    const n = left.get(id) ?? 0;
    left.set(id, n - 1);
    return n <= 0;
  });
}

/** Sets of runs of one player, in one form, by one kit, as one set each. No run may be in two of them. */
export function metJoined(sets: readonly Met[]): Met[] {
  const added = (xs: readonly Readonly<Record<string, number>>[]): Record<string, number> => Object.fromEntries([...groupBy(xs.flatMap((x) => Object.entries(x)), ([id]) => id)].map(([id, ns]) => [id, ns.reduce((s, [, n]) => s + n, 0)] as const).sort((a, b) => b[1] - a[1]));
  return [...groupBy(sets, (s) => `${s.who} ${s.quick} ${s.kit}`).values()].map((ss) => {
    const { foes, at } = placesOf(ss.flatMap((s) => s.foes));
    const runs = ss.flatMap((s) => s.runs.map(([seed, fell, ...fights]) => [seed!, fell!, ...fights.map((x, i) => (i % 3 === 0 ? at(s.foes[x]!) : x))]));
    return { ...ss[0]!, foes, runs, parts: added(ss.map((s) => s.parts)), chose: ss.reduce((s, x) => s + x.chose, 0), gone: added(ss.map((s) => s.gone)) };
  });
}

/** One fight of one run. */
type Fought = Fight & { readonly who: Who; readonly seed: number; readonly took: number; readonly turns: number; readonly won: boolean };

const foughtIn = (m: Met): Fought[] =>
  m.runs.flatMap(([seed, fell, ...its]) => Array.from({ length: its.length / 3 }, (_, i) => ({ ...m.foes[its[3 * i]!]!, who: m.who, seed: seed!, took: its[3 * i + 1]!, turns: its[3 * i + 2]!, won: fell === 0 || 3 * i + 3 < its.length })));

const runsOf = (fs: readonly Fought[]): Fought[][] => [...groupBy(fs, (f) => `${f.who} ${f.seed}`).values()];

/** As kept in the facts: fine enough that rounding it again for a line gives what rounding once would. */
const kept = (x: number): number => Math.round(1e5 * x) / 1e5;

/** `weight`: what a fight of each player counts for. */
function tookOf(fs: readonly Fought[], weight: (who: Who) => number = () => 1): Took {
  const all = fs.reduce((s, f) => s + weight(f.who), 0);
  const mean = (of: (f: Fought) => number): number => fs.reduce((s, f) => s + weight(f.who) * of(f), 0) / all;
  const takes = mean((f) => f.took);
  const seeds = [...groupBy(fs, (f) => f.seed).values()].map((its) => its.reduce((s, f) => s + weight(f.who) * (f.took - takes), 0));
  const runs = runsOf(fs);
  return {
    ...{ runs: runs.length, ended: runs.filter((its) => its.some((f) => !f.won)).length, fights: fs.length },
    ...{ takes: kept(takes), se: kept((Math.hypot(...seeds) * Math.sqrt(seeds.length / Math.max(1, seeds.length - 1))) / all), turns: kept(mean((f) => f.turns)) },
    ...{ free: kept(mean((f) => (f.won && f.took <= 0 ? 1 : 0))), short: kept(mean((f) => (f.won && f.turns <= 2 ? 1 : 0))) },
  };
}

/** One thing of this build beside the same of the build before. */
export type Beside<T extends Took> = T & {
  /** Null: no run met it there. */
  readonly then: Took | null;
  /** The chance that luck alone sets what it takes this far apart, and how many of those that met it it ended. */
  readonly pTakes: number;
  readonly pEnds: number;
};

/** What the fights take, both players' together, and what the same took on the build before. */
export type Fights = { readonly tolls: readonly Beside<Toll>[]; readonly foes: readonly Beside<Foe>[]; /** There was a build before to set them beside. */ readonly beside: boolean };

/** The fewest runs a side for what a fight takes to be compared. */
const COMPARED = 8;

/** The fights of this build, those with one `key` together, each beside those of the build before with the same. */
function besides(now: readonly Fought[], then: readonly Fought[], key: (f: Fight) => string): (Beside<Took> & { readonly of: Fight })[] {
  const was = groupBy(then, key);
  return [...groupBy(now, key)].map(([k, its]) => {
    const by = (fs: readonly Fought[], who: Who): Fought[] => fs.filter((f) => f.who === who);
    const both = [...groupBy(was.get(k) ?? [], (f) => f.who)].flatMap(([who, old]) => (by(its, who).length === 0 ? [] : [{ who, now: by(its, who), then: old }]));
    // The build before as this one's mix of players would have found it: one of them takes more hard fights than the other.
    const share = new Map(both.map((b) => [b.who, b.now.length / b.then.length]));
    const before = both.length === 0 ? null : tookOf(both.flatMap((b) => b.then), (who) => share.get(who)!);
    const same = tookOf(both.length === 0 ? its : both.flatMap((b) => b.now));
    // The two players on one seed meet much the same, and so do the two builds: a seed is one toss, as it is for the wins.
    const lots = (fs: readonly Fought[]): InLot[] => fs.map((f) => ({ lot: f.seed, x: f.took }));
    return {
      ...tookOf(its),
      of: its[0]!,
      then: before,
      pTakes: before === null || Math.min(same.runs, before.runs) < COMPARED ? 1 : apartInLots(both.map((b) => ({ weight: b.now.length / same.fights, a: lots(b.now), b: lots(b.then) }))),
      pEnds: before === null ? 1 : fisher({ won: same.ended, runs: same.runs }, { won: before.ended, runs: before.runs }),
    };
  });
}

/**
 * `now` and `then` by the same players in the same form. A player that has no runs of the build before is left out of
 * both, if the other has. `cases`: the ids of all the fights the build before has. Null: not known, and then none is new.
 */
export function fightsOf(all: readonly Met[], then: readonly Met[], cases: ReadonlySet<string> | null): Fights {
  const [now, was] = [(then.length === 0 ? all : all.filter((m) => then.some((t) => t.who === m.who))).flatMap(foughtIn), then.flatMap(foughtIn)];
  const tolls = [...besides(now, was, (f) => `${f.act} ${f.tier}`), ...besides(now, was, (f) => `${f.act}`).map((b) => ({ ...b, of: { ...b.of, tier: "" } }))];
  const foes = besides(now, was, foeKey);
  return {
    tolls: tolls.map(({ of, ...took }) => ({ act: of.act, tier: of.tier, ...took })).sort((a, b) => a.act - b.act || a.tier.localeCompare(b.tier)),
    foes: foes
      .map(({ of, ...took }) => ({ act: of.act, case: of.case, name: of.name, tier: of.tier, fresh: then.length > 0 && cases !== null && !cases.has(of.case), ...took }))
      .sort((a, b) => a.act - b.act || a.tier.localeCompare(b.tier) || b.takes - a.takes),
    beside: then.length > 0,
  };
}

// ---- when it may be the player -------------------------------------------------------------------------------------

/**
 * Signs that a player plays this build foolishly, which its wins cannot tell from a harder game: cards it chose that it
 * then lost, and parts nearly every run holds now and hardly any did before.
 */
export type Signs = {
  readonly who: Who;
  readonly runs: number;
  /** Cards chosen in a run and gone by its end, on average; and those lost the most, by id. */
  readonly chose: number;
  readonly gone: number;
  readonly most: readonly string[];
  readonly parts: readonly { readonly id: string; readonly now: Count; readonly then: Count }[];
};

/** A quarter of what it chose, and one card a run, by a player that wins less than half its runs. One in trouble lost six of fourteen; where a game lets it trade cards away another gave up two of sixteen, and one that kept its deck small on purpose ten of nineteen, and won 17 runs of 20. */
const LOST = { share: 0.25, cards: 1 } as const;
const HELD = { now: 0.8, then: 0.2, runs: 10 } as const;

/** Null: no sign. */
export function signsOf(now: Met, then: Met | null): Signs | null {
  const gone = Object.values(now.gone).reduce((s, n) => s + n, 0);
  const runs = now.runs.length;
  const wins = now.runs.filter(([, fell]) => fell === 0).length;
  const lost = 2 * wins < runs && gone >= LOST.share * now.chose && gone >= LOST.cards * runs;
  const parts =
    then === null || Math.min(runs, then.runs.length) < HELD.runs
      ? []
      : Object.entries(now.parts).flatMap(([id, n]) => {
          const [here, there] = [{ won: n, runs }, { won: then.parts[id] ?? 0, runs: then.runs.length }];
          return n >= HELD.now * runs && there.won <= HELD.then * there.runs ? [{ id, now: here, then: there }] : [];
        });
  if (!lost && parts.length === 0) return null;
  return { who: now.who, runs, chose: tenth(now.chose / runs), gone: lost ? tenth(gone / runs) : 0, most: lost ? Object.keys(now.gone).slice(0, 3) : [], parts };
}
