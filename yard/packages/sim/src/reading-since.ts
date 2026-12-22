// Two builds of one game beside each other: run by run on the seeds both were played on, and fight by fight. A build's
// runs are kept with its page in as few numbers as that takes, so the next build is set beside them with no run played
// again (reading.ts makes the facts of a page, these among them).

import type { Count } from "./how-sure.ts";
import { beyond, fisher, groupBy, signFlip } from "./how-sure.ts";
import type { KitFight, KitRow } from "./kit-row.ts";
import { mixString } from "./model.ts";
import type { Came, Played, Who } from "./reading.ts";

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

/** The runs of one player, in one form (`quick`), by one kit. Only runs alike in all three can be set side by side. */
export type BySeed = { readonly who: Who; readonly quick: boolean; readonly kit: string; readonly runs: readonly SeedRun[] };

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

/** The runs that ended, by the player that played them. */
export function bySeed(played: readonly Played[]): BySeed[] {
  const its = played.filter((p) => ended(p.row));
  return [...groupBy(its, (p) => `${p.arm.who} ${p.arm.quick} ${p.row.kit}`).values()].map((ps) => ({
    ...{ who: ps[0]!.arm.who, quick: ps[0]!.arm.quick, kit: ps[0]!.row.kit },
    runs: [...new Map(ps.map(({ row: r }): [number, SeedRun] => [r.seed, [r.seed, won(r) ? 1 : 0, fightsWon(r), r.act, r.day, didOf(r)]])).values()].sort((a, b) => a[0] - b[0]),
  }));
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

/** Two builds' runs, those of the same seed by the same player side by side. `quick`, `was`: the form of the players whose wins this page and that build's own tell of; either may have a few runs in the other form too. Null: no run has another to stand beside. */
export function sinceOf(now: readonly BySeed[], then: readonly BySeed[], quick: boolean, was: boolean): Since | null {
  const same = (a: BySeed, b: BySeed): boolean => a.who === b.who && a.quick === b.quick && a.kit === b.kit;
  const all = now.flatMap((a) => then.filter((b) => same(a, b)).flatMap((b) => pairs(a, b)));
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
 * step of a run hangs on all before it. Null: not known yet. The kit may be another: runs that are alike show that it
 * makes no difference. `over`: no more runs will come, so what there is must do. `runs`: how many were alike.
 */
export function alike(now: readonly BySeed[], then: readonly BySeed[], over = false): { readonly same: boolean | null; readonly runs: number } {
  const ps = now.flatMap((a) => then.filter((b) => a.who === b.who && a.quick === b.quick).flatMap((b) => pairs(a, b)));
  const runs = ps.length;
  if (ps.some((p) => p.now[5] !== p.then[5])) return { same: false, runs };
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
  return [...groupBy(sets, (s) => `${s.who} ${s.quick} ${s.kit}`).values()].map((ss) => ({ ...ss[0]!, runs: [...new Map(ss.flatMap((s) => s.runs).map((r) => [r[0], r])).values()] }));
}

// ---- fight by fight ------------------------------------------------------------------------------------------------

/** What some fights took, over the runs that met them. */
export type Took = {
  /** Runs that met one, and how many of those it ended. */
  readonly runs: number;
  readonly ended: number;
  readonly fights: number;
  /** Health one took, on average, and how sure that is: its standard error, a run's fights counted together. */
  readonly takes: number;
  readonly se: number;
  readonly turns: number;
  /** The share of them that took no health, and the share over in two turns. */
  readonly free: number;
  readonly short: number;
};

export type Foe = Took & { readonly act: number; readonly case: string; readonly name: string; readonly tier: string };

/** All the fights of an act of one tier; of the whole act where `tier` is "". */
export type Toll = Took & { readonly act: number; readonly tier: string };

/** What one player's runs met and held, kept with the page for the next build to be set beside. */
export type Met = {
  readonly who: Who;
  readonly quick: boolean;
  readonly kit: string;
  readonly runs: number;
  /** Runs that got to each act, the first act first. */
  readonly reached: readonly number[];
  readonly tolls: readonly Toll[];
  readonly foes: readonly Foe[];
  /** Runs that held each part (a relic, by id) as they ended. */
  readonly parts: Readonly<Record<string, number>>;
  /** Cards the player chose, and by card id how many of those were gone from the deck as the run ended. */
  readonly chose: number;
  readonly gone: Readonly<Record<string, number>>;
};

/** As kept in the facts: fine enough that rounding it again for a line gives what rounding once would. */
const kept = (x: number): number => Math.round(1e5 * x) / 1e5;

/** `byRun`: for each run that met any, its fights. */
function tookOf(byRun: readonly (readonly KitFight[])[]): Took {
  const all = byRun.flat();
  const cost = (f: KitFight): number => f.hpIn - f.hpOut;
  const mean = (of: (f: KitFight) => number): number => all.reduce((s, f) => s + of(f), 0) / all.length;
  const takes = mean(cost);
  const se = Math.sqrt(byRun.reduce((s, fs) => s + fs.reduce((x, f) => x + cost(f) - takes, 0) ** 2, 0)) / all.length;
  return {
    ...{ runs: byRun.length, ended: byRun.filter((fs) => fs.some((f) => !f.won)).length, fights: all.length },
    ...{ takes: kept(takes), se: kept(se), turns: kept(mean((f) => f.turns)) },
    ...{ free: kept(mean((f) => (f.won && f.hpOut >= f.hpIn ? 1 : 0))), short: kept(mean((f) => (f.won && f.turns <= 2 ? 1 : 0))) },
  };
}

/** Several as one, each counting for its share of `weights` (its own fights, if not given). */
function pooled(ts: readonly Took[], weights: readonly number[] = ts.map((t) => t.fights)): Took {
  const all = weights.reduce((s, w) => s + w, 0);
  const sum = (of: (t: Took) => number): number => ts.reduce((s, t) => s + of(t), 0);
  const mean = (of: (t: Took) => number): number => kept(ts.reduce((s, t, i) => s + (of(t) * weights[i]!) / all, 0));
  return {
    ...{ runs: sum((t) => t.runs), ended: sum((t) => t.ended), fights: sum((t) => t.fights) },
    ...{ takes: mean((t) => t.takes), se: kept(Math.hypot(...ts.map((t, i) => (t.se * weights[i]!) / all))), turns: mean((t) => t.turns), free: mean((t) => t.free), short: mean((t) => t.short) },
  };
}

/** What the runs that ended met, by the player that played them. */
export function metOf(played: readonly Played[]): Met[] {
  const its = played.filter((p) => ended(p.row));
  return [...groupBy(its, (p) => `${p.arm.who} ${p.arm.quick} ${p.row.kit}`).values()].map((ps): Met => {
    const rows = ps.map((p) => p.row);
    /** The fights of each kind the key names, run by run. */
    const sorted = (key: (f: KitFight) => string): KitFight[][][] => [...groupBy(rows.flatMap((r) => [...groupBy(r.fights, key)]), ([k]) => k).values()].map((xs) => xs.map(([, fs]) => fs));
    const tolls = [...sorted((f) => `${f.act} ${f.tier}`).map((fs) => ({ act: fs[0]![0]!.act, tier: fs[0]![0]!.tier, ...tookOf(fs) })), ...sorted((f) => `${f.act}`).map((fs) => ({ act: fs[0]![0]!.act, tier: "", ...tookOf(fs) }))];
    const foes = sorted((f) => `${f.act} ${f.case}`).map((fs) => ({ act: fs[0]![0]!.act, case: fs[0]![0]!.case, name: fs[0]![0]!.name, tier: fs[0]![0]!.tier, ...tookOf(fs) }));
    const last = Math.max(1, ...rows.map((r) => r.act));
    const [chose, gone] = [rows.map(chosen), rows.map(lostCards)];
    return {
      ...{ who: ps[0]!.arm.who, quick: ps[0]!.arm.quick, kit: rows[0]!.kit, runs: rows.length },
      reached: Array.from({ length: last }, (_, i) => rows.filter((r) => r.act > i).length),
      tolls: tolls.sort((a, b) => a.act - b.act || a.tier.localeCompare(b.tier)),
      foes: foes.sort((a, b) => a.act - b.act || a.tier.localeCompare(b.tier) || b.takes - a.takes),
      parts: counted(rows.flatMap((r) => [...new Set(r.relics)])),
      chose: chose.reduce((s, c) => s + c.length, 0),
      gone: counted(gone.flat()),
    };
  });
}

/** How often each stands in the list, the most first. */
const counted = (ids: readonly string[]): Record<string, number> => Object.fromEntries([...groupBy(ids, (x) => x)].map(([id, xs]) => [id, xs.length] as const).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])));

const chosen = (r: KitRow): string[] => r.cards.flatMap((c) => (c.took === null ? [] : [c.took]));

/** The cards the player chose that its deck no longer held as the run ended, a bettered copy being the same card. */
function lostCards(r: KitRow): string[] {
  const left = new Map(Object.entries(counted(r.deck.map((c) => c.replace(/\+$/, "")))));
  return chosen(r).filter((id) => {
    const n = left.get(id) ?? 0;
    left.set(id, n - 1);
    return n <= 0;
  });
}

/** Sets of runs of one player, in one form, by one kit, as one set each. No run may be in two of them. */
export function metJoined(sets: readonly Met[]): Met[] {
  const together = <T extends Took>(ts: readonly T[], key: (t: T) => string): T[] => [...groupBy(ts, key).values()].map((same) => ({ ...same[0]!, ...pooled(same) }));
  const added = (xs: readonly Readonly<Record<string, number>>[]): Record<string, number> => Object.fromEntries([...groupBy(xs.flatMap((x) => Object.entries(x)), ([id]) => id)].map(([id, ns]) => [id, ns.reduce((s, [, n]) => s + n, 0)] as const).sort((a, b) => b[1] - a[1]));
  return [...groupBy(sets, (s) => `${s.who} ${s.quick} ${s.kit}`).values()].map((ss) =>
    ss.length === 1
      ? ss[0]!
      : {
          ...ss[0]!,
          runs: ss.reduce((s, x) => s + x.runs, 0),
          reached: Array.from({ length: Math.max(...ss.map((s) => s.reached.length)) }, (_, i) => ss.reduce((s, x) => s + (x.reached[i] ?? 0), 0)),
          tolls: together(ss.flatMap((s) => s.tolls), (t) => `${t.act} ${t.tier}`),
          foes: together(ss.flatMap((s) => s.foes), (f) => `${f.act} ${f.case}`),
          ...{ parts: added(ss.map((s) => s.parts)), chose: ss.reduce((s, x) => s + x.chose, 0), gone: added(ss.map((s) => s.gone)) },
        },
  );
}

/** One thing of this build beside the same of the build before. */
export type Beside<T extends Took> = T & {
  /** Null: no run met it there. */
  readonly then: Took | null;
  /** It was not met there though it would have been, had it been there and as common as here. */
  readonly fresh: boolean;
  /** The chance that luck alone sets what it takes this far apart, and how many of those that met it it ended. */
  readonly pTakes: number;
  readonly pEnds: number;
};

/** What the fights take, both players' together, and what the same took on the build before. */
export type Fights = { readonly tolls: readonly Beside<Toll>[]; readonly foes: readonly Beside<Foe>[]; /** There was a build before to set them beside. */ readonly beside: boolean };

/** The fewest runs a side for what a fight takes to be compared. */
const COMPARED = 8;
/** A foe that was not met before is called new where luck alone would hide it less than once in a hundred builds. */
const HIDDEN = 0.01;

function besides<T extends Took>(now: readonly Met[], then: readonly Met[], of: (m: Met) => readonly (T & { readonly act: number })[], key: (t: T) => string): Beside<T>[] {
  const all = groupBy(now.flatMap((m) => of(m).map((t) => ({ m, t }))), (x) => key(x.t));
  return [...all.values()].map((xs): Beside<T> => {
    const its = { ...xs[0]!.t, ...pooled(xs.map((x) => x.t)) };
    const was = (m: Met): { readonly m: Met; readonly t: Took | undefined } | undefined => {
      const o = then.find((b) => b.who === m.who);
      return o === undefined ? undefined : { m: o, t: of(o).find((t) => key(t) === key(xs[0]!.t)) };
    };
    // The build before as this one's mix of players would have found it: one of them takes more hard fights than the other.
    const both = xs.flatMap((x) => {
      const o = was(x.m)?.t;
      return o === undefined ? [] : [{ now: x.t, then: o }];
    });
    const before = both.length === 0 ? null : pooled(both.map((b) => b.then), both.map((b) => b.now.fights));
    const same = pooled(both.length === 0 ? xs.map((x) => x.t) : both.map((b) => b.now));
    const act = xs[0]!.t.act;
    const missed = xs.reduce((p, { m, t }) => p * (1 - t.runs / Math.max(1, m.reached[act - 1] ?? 0)) ** (was(m)?.m.reached[act - 1] ?? 0), 1);
    const wide = before === null || Math.min(same.runs, before.runs) < COMPARED ? 0 : Math.hypot(same.se, before.se);
    return {
      ...its,
      then: before,
      fresh: then.length > 0 && before === null && missed < HIDDEN,
      pTakes: wide === 0 ? 1 : beyond((same.takes - before!.takes) / wide),
      pEnds: before === null ? 1 : fisher({ won: same.ended, runs: same.runs }, { won: before.ended, runs: before.runs }),
    };
  });
}

/** `now` and `then` by the same players in the same form. A player that has no runs of the build before is left out of both, if the other has. */
export function fightsOf(all: readonly Met[], then: readonly Met[]): Fights {
  const now = then.length === 0 ? all : all.filter((m) => then.some((t) => t.who === m.who));
  return { tolls: besides(now, then, (m) => m.tolls, (t) => `${t.act} ${t.tier}`), foes: besides(now, then, (m) => m.foes, (f) => `${f.act} ${f.case}`), beside: then.length > 0 };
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

/** A tenth of what it chose, and one card a run: in all the games there were, a player lost none, but for one it lost six of fourteen on. */
const LOST = { share: 0.1, cards: 1 } as const;
const HELD = { now: 0.8, then: 0.2, runs: 10 } as const;

/** Null: no sign. */
export function signsOf(now: Met, then: Met | null): Signs | null {
  const gone = Object.values(now.gone).reduce((s, n) => s + n, 0);
  const lost = gone >= LOST.share * now.chose && gone >= LOST.cards * now.runs;
  const parts =
    then === null || Math.min(now.runs, then.runs) < HELD.runs
      ? []
      : Object.entries(now.parts).flatMap(([id, n]) => {
          const [here, there] = [{ won: n, runs: now.runs }, { won: then.parts[id] ?? 0, runs: then.runs }];
          return n >= HELD.now * now.runs && there.won <= HELD.then * then.runs ? [{ id, now: here, then: there }] : [];
        });
  if (!lost && parts.length === 0) return null;
  return { who: now.who, runs: now.runs, chose: tenth(now.chose / now.runs), gone: lost ? tenth(gone / now.runs) : 0, most: lost ? Object.keys(now.gone).slice(0, 3) : [], parts };
}
