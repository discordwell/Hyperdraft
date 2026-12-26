// The chance of having met a thing by each point of a run, worked out from the plan's offers (plan.ts) and not by
// rolling: every draw a stop makes is followed through, with what is already gone from its pool and how far the luck has
// climbed. The plan page runs this file in the reader's browser, so it takes in nothing but types.
//
// What it takes for granted: he takes what each choice lets him, the one he looks for the moment it is there and
// otherwise any of those before him, each as likely; and he buys nothing.

import type { Draw, Held as HeldThing, Luck, Offer, Rarity, Route, RunPlan, Stop, StopId } from "./plan.ts";

/** Whether an offer's things are wares: seen by him, and his only once he pays, in money or with a card of his. */
export const isWare = (o: Offer): boolean => o.how === "buy" || o.how === "trade";

/** How things stand after one stop: of all runs that go this way, the share that has met the thing. */
export type Point = {
  /** The act and the stop in it, both from 0; stop -1 is what the run is given before its first. */
  readonly act: number;
  readonly stop: number;
  /** The stop as the way names it. */
  readonly at: StopId | null;
  /** Met anywhere: in a choice, given, or for sale. */
  readonly seen: number;
  /** Was his to have without paying: in a choice, or given. */
  readonly free: number;
};

/**
 * Things that no draw tells apart: of one rarity, in the same pools at the same weight in the same acts, and in the same
 * sets. Those looked for are sorts of their own, always the first (`Odds.mine` of them).
 */
type Sort = { readonly rarity: Rarity; readonly n: number; readonly stands: ReadonlyMap<string, HeldThing>; readonly sets: readonly number[] };

/**
 * Sorts that one offer does not tell apart as things stand: how many they are, what each weighs in the pools it draws from,
 * the sets a taken one would turn, and in which pools it comes to weigh something else once a thing of a set lies beside it.
 * `mine`: they are looked for. `last`: the one sort they are, where those of it he left are counted (plan.ts `Pool.leftLast`).
 */
type Lot = { readonly last: number | null; readonly apart: string | undefined; readonly rarity: Rarity; readonly n: number; readonly weighs: ReadonlyMap<string, number>; readonly sets: readonly number[]; readonly beside: ReadonlyMap<string, { readonly set: number; readonly weight: number }>; readonly mine: boolean };

/** One way the run may stand so far, and how likely. Counts are by sort; one that marks nothing stays empty. */
type Standing = {
  readonly p: number;
  /** He has seen it for sale. */
  readonly met: boolean;
  /** How far each luck has climbed. */
  readonly luck: readonly number[];
  /** How many of each sort he has, how many he has been shown, and how many he has been shown that were not for sale. */
  readonly had: readonly number[];
  readonly shown: readonly number[];
  readonly offered: readonly number[];
  /** How many of each sort he was shown in this act and left (plan.ts `Pool.rests`). */
  readonly rest: readonly number[];
  /** How many of each sort he was offered in a choice and left, where those come last (plan.ts `Pool.leftLast`). */
  readonly passed: readonly number[];
  /** Whether he has taken a thing of each set a weight leans on. */
  readonly turned: readonly boolean[];
  /** Those he has met in this act who do not stand in it twice. */
  readonly been: readonly string[];
};

/** Sorts by their number, those of a group alike. */
type Alike = readonly (readonly number[])[];

/** One place of an offer whose rarity hangs on a luck: one of `of` was rolled there by `odds` (absent, nothing is rolled), and `came` is what lay there and moves the luck. */
type Roll = { readonly luck: number; readonly odds?: Readonly<Record<Rarity, number>>; readonly of: readonly Rarity[]; readonly came: Rarity };
/** What one offer has laid before him so far: how many of each lot, and how many things that bear on those looked for in no way. `p`: how likely where `rolls` came so, which `as` tells from others. */
type Laid = { readonly p: number; readonly rolls: readonly Roll[]; readonly as: string; readonly of: readonly number[]; readonly other: number };

/** A draw as one offer makes it; `other`: its place is kept for something that is not looked for. */
type Place = Draw & { readonly other?: true };
/** The draws an offer makes where a place of it is kept for a group (null: for any group that holds nothing looked for), or `none` where none is. */
type Drawn = { readonly kept: string | null | "none"; readonly draws: readonly Place[] };
/** What comes of one offer: the chance that it made one of those looked for his, and how he stands otherwise. */
type Came = { readonly free: number; readonly ways: readonly Standing[] };
/** The same where its rolls came so. How often they do is asked last, of each luck by itself: all else is the same for every one. */
type Course = Came & { readonly rolls: readonly Roll[] };

/** Ways less likely than this are let go; a hundred thousand of them are a tenth of a point. */
const DUST = 1e-8;

const sum = (ns: readonly number[]): number => ns.reduce((a, b) => a + b, 0);
/** A chance, one where the sum of all that may happen ends a hair under it. */
const whole = (p: number): number => (p > 1 - 1e-9 ? 1 : p);
const add = (ns: readonly number[], more: readonly number[]): readonly number[] => ns.map((n, i) => n + more[i]!);
const only = (ns: readonly number[], which: readonly number[]): readonly number[] => ns.map((n, i) => n * which[i]!);
const plus = (ns: readonly number[], at: number, by = 1): readonly number[] => ns.map((n, i) => (i === at ? n + by : n));

/** Ways that stand alike, joined into one. */
class Ways<W extends { readonly p: number }> {
  private readonly by = new Map<string, W>();
  private readonly key: (w: W) => string;
  private readonly join: (a: W, b: W) => W;
  constructor(key: (w: W) => string, join: (a: W, b: W) => W = (a, b) => ({ ...a, p: a.p + b.p })) {
    this.key = key;
    this.join = join;
  }
  add(w: W): void {
    if (w.p < DUST) return;
    const key = this.key(w);
    const same = this.by.get(key);
    this.by.set(key, same === undefined ? w : this.join(same, w));
  }
  all(): W[] {
    return [...this.by.values()];
  }
}
/** More sorts than this are not followed in every way of having them. */
const MANY = 12;
/** So many of those that go before one looked for are followed even then: first those that stand alone before it. */
const FOLLOWED = 6;
const lucky = (luck: readonly number[]): string => luck.map((l) => l.toFixed(4)).join();
/**
 * Ways to stand. `mean`: what he has tells no two of them apart and is kept as their mean. Where what he left is drawn
 * last only a shop asks for it, or a pool run dry, and to follow both counts takes a page forty times as long.
 * `but`: the sorts that are told apart all the same.
 */
const standings = (mean: boolean, but: readonly number[] = []): Ways<Standing> =>
  new Ways(
    (s) => `${s.met}|${lucky(s.luck)}|${mean ? but.map((k) => s.had[k]).join() : s.had.join()}|${s.shown.join()}|${s.offered.join()}|${s.rest.join()}|${s.passed.join()}|${s.turned.join()}|${s.been.join()}`,
    (a, b) => ({ ...a, p: a.p + b.p, had: mean ? a.had.map((n, i) => (n * a.p + b.had[i]! * b.p) / (a.p + b.p)) : a.had }),
  );

/** The kind of stop, and who stands there where the way says so. */
export function standsAt(stop: StopId): { readonly kind: StopId; readonly who?: string } {
  const at = stop.indexOf("@");
  return at < 0 ? { kind: stop } : { kind: stop.slice(0, at), who: stop.slice(at + 1) };
}

/** All a stop lays before him: its offers, and those the page tells only behind a press. */
export const laidAt = (s: Stop): readonly Offer[] => [...(s.offers ?? []), ...(s.hidden ?? []).flatMap((h) => h.offers ?? [])];

/** The chance of having met one thing, or any one of several. */
export class Odds {
  private readonly plan: RunPlan;
  private readonly ids: readonly string[];
  private readonly sorts: readonly Sort[];
  /** How many of the sorts, from the first, are looked for. */
  private readonly mine: number;
  private readonly lucks: readonly (readonly [string, Luck])[];
  /** The pools whose draws bear on it, and whether any of them lets go of what he has, of what he has seen, of what he has left, and for the act of what he has just been shown. */
  private readonly pools: ReadonlySet<string>;
  private readonly owned: boolean;
  private readonly once: boolean;
  private readonly left: boolean;
  private readonly rests: boolean;
  /** The sorts of which one he left comes after the others (plan.ts `Pool.leftLast`). */
  private readonly last: ReadonlySet<number>;
  /**
   * Whether what he has is kept as its mean: where he leaves things (`standings`), and where there are too many sorts to
   * follow every way of having some of them. Fifteen parts that each stand in pools of their own came to 5 to 15 seconds for
   * one part (Ponderous, 2026-12-23), with the page standing still meanwhile.
   */
  private readonly mean: boolean;
  /** The sorts that go before one looked for wherever both lie: it comes only where he has them, so they are followed one by one (`FOLLOWED`). */
  private readonly before: readonly number[];
  /** Whether a thing of these pools comes in some acts only. */
  private readonly byAct: boolean;
  /** Whether one of them waits, in the last act, for what lies ahead (plan.ts `Held.atLast`). */
  private readonly waits: boolean;
  /** The sets that a pool which bears on it leans on. */
  private readonly sets: readonly string[];
  /** 1 for each sort that a pool lets go of once he has it, once he has seen it, once he has left it; 0 for one whose count changes nothing. */
  private readonly goes: { readonly had: readonly number[]; readonly shown: readonly number[]; readonly offered: readonly number[] };
  /** Whether the things of each sort are shown once a run (plan.ts `Held.unique`). */
  private readonly unique: readonly boolean[];
  /** What each offer may draw, and what comes of each to one who stands so: both worked out once. */
  private readonly drawn = new Map<Offer, readonly Drawn[]>();
  private readonly came = new Map<Drawn, Map<string, readonly Course[]>>();
  /** Whether an offer that bears on it may keep a place (plan.ts `Offer.keeps`). */
  private readonly kept: boolean;

  constructor(plan: RunPlan, of: string | readonly string[]) {
    this.plan = plan;
    this.ids = typeof of === "string" ? [of] : of;
    this.pools = bearing(plan, this.ids);
    const holding = Object.entries(plan.pools).filter(([k]) => this.pools.has(k));
    this.left = holding.some(([, p]) => p.leaves === "left");
    this.owned = this.left || holding.some(([, p]) => p.leaves === "owned");
    this.once = holding.some(([, p]) => p.leaves === "seen" || p.holds.some((h) => h.unique === true));
    this.rests = holding.some(([, p]) => p.rests !== undefined);
    this.byAct = holding.some(([, p]) => p.holds.some((h) => h.acts !== undefined || h.leans?.acts !== undefined));
    this.waits = holding.some(([, p]) => p.holds.some((h) => h.atLast !== undefined));
    this.sets = [...new Set(holding.flatMap(([, p]) => p.holds.flatMap((h) => (h.leans === undefined ? [] : [h.leans.once]))))];
    const members = this.sets.map((k) => new Set(plan.sets?.[k] ?? []));
    const rarity = new Map(plan.things.map((t) => [t.id, t.rarity ?? ""]));
    const stands = new Map<string, Map<string, HeldThing>>();
    for (const [pool, p] of holding) {
      for (const h of p.holds) {
        const at = stands.get(h.id) ?? new Map<string, HeldThing>();
        at.set(pool, h);
        stands.set(h.id, at);
      }
    }
    // One looked for turns no set: once it is his there is nothing more to count.
    const looked = new Set(this.ids);
    const sorted = (mine: boolean): readonly Sort[] => {
      const sorts = new Map<string, Sort>();
      for (const [thing, at] of stands) {
        if (looked.has(thing) !== mine) continue;
        const sets = mine ? [] : members.flatMap((m, i) => (m.has(thing) ? [i] : []));
        const key = `${rarity.get(thing)}|${[...at].map(([k, h]) => place(k, h)).join("|")}|${sets.join()}`;
        sorts.set(key, { rarity: rarity.get(thing)!, n: (sorts.get(key)?.n ?? 0) + 1, stands: at, sets });
      }
      return [...sorts.values()];
    };
    const mine = sorted(true);
    this.mine = mine.length;
    this.sorts = [...mine, ...sorted(false)];
    this.last = new Set(this.sorts.flatMap((sort, k) => ([...sort.stands.keys()].some((pool) => plan.pools[pool]!.leftLast === sort.rarity) ? [k] : [])));
    this.mean = this.left || (this.owned && this.sorts.length > MANY);
    const weighs = (sort: Sort, pool: string): number => sort.stands.get(pool)?.weight ?? 1;
    const ranks = this.sorts.map(() => 0);
    for (const m of mine)
      for (const pool of m.stands.keys()) {
        const first = this.sorts.flatMap((sort, k) => (k >= mine.length && sort.stands.has(pool) && weighs(sort, pool) >= 100 * weighs(m, pool) ? [k] : []));
        for (const k of first) ranks[k]! += 1 / 4 ** first.length;
      }
    this.before = this.left || !this.mean ? [] : [...ranks.keys()].filter((k) => ranks[k]! > 0).sort((a, b) => ranks[b]! - ranks[a]!).slice(0, FOLLOWED);
    const goes = (...leaves: readonly NonNullable<RunPlan["pools"][string]["leaves"]>[]): readonly number[] => this.sorts.map((sort) => ([...sort.stands.keys()].some((k) => leaves.some((l) => l === plan.pools[k]!.leaves)) ? 1 : 0));
    this.unique = this.sorts.map((sort) => [...sort.stands.values()].some((h) => h.unique === true));
    this.goes = { had: goes("owned", "left"), shown: goes("seen").map((n, k) => (this.unique[k] === true ? 1 : n)), offered: goes("left") };
    // The lucks that move a draw it can come from; the others leave no mark on it.
    const used = new Set<string>();
    for (const o of offersOf(plan)) o.draws.forEach((d) => d.luck !== undefined && this.pools.has(d.pool) && used.add(d.luck));
    this.lucks = Object.entries(plan.luck ?? {}).filter(([k]) => used.has(k));
    this.kept = offersOf(plan).some((o) => o.keeps !== undefined && plan.keeps?.[o.keeps] !== undefined && plan.acts.some((_, act) => this.matters(o, act)));
  }

  /** The chance after each stop of a way through the run, what the run opens with first. */
  along(route: Route): readonly Point[] {
    const stops = new Map(this.plan.stops.map((s): [StopId, Stop] => [s.id, s]));
    const points: Point[] = [];
    const leaning = this.kept ? leaningAlong(this.plan, route, this.ids) : [];
    let free = 0;
    let ways: readonly Standing[] = [this.fresh()];
    const point = (act: number, stop: number, at: StopId | null): void => void points.push({ act, stop, at, free: whole(free), seen: whole(free + sum(ways.filter((s) => s.met).map((s) => s.p))) });
    const opened = this.through(ways, this.plan.opens ?? [], 0);
    ways = opened.ways;
    free += opened.free;
    point(0, -1, null);
    const together = this.owned || this.once ? this.alikeFrom(route, stops) : null;
    route.forEach((way, act) => {
      const begun = standings(this.mean, this.before);
      for (const s of ways) begun.add({ ...s, been: [], rest: act === 0 ? s.rest : s.rest.map(() => 0) });
      ways = begun.all();
      const passed = new Map<StopId, number>();
      way.forEach((at, i) => {
        if (together !== null) ways = this.gathered(ways, together[act]![i]!);
        const kept = leaning[act]?.[i];
        const ahead = aheadOf(route, act, i);
        const { kind, who } = standsAt(at);
        const stop = stops.get(kind);
        const next = standings(this.mean, this.before);
        if (stop === undefined) return point(act, i, at);
        for (const face of this.faces(stop, act, who, ways, passed.get(kind) ?? 0)) {
          const after = this.through(face.ways, face.offers, act, kept, ahead);
          free += after.free;
          after.ways.forEach((s) => next.add(s));
        }
        ways = next.all();
        passed.set(kind, (passed.get(kind) ?? 0) + 1);
        point(act, i, at);
      });
    });
    return points;
  }

  /**
   * For each stop of a way, act by act, the sorts that no draw from there on tells apart, together: what is gone of one is
   * then as good as gone of another. A sort that no pool ahead holds is in none of them.
   */
  private alikeFrom(route: Route, stops: ReadonlyMap<StopId, Stop>): readonly (readonly Alike[])[] {
    /** The pools still drawn from, and whether a draw from one rolls for a rarity or moves a luck. */
    const pools = new Map<string, boolean>();
    let now: Alike = [];
    const more = (o: Offer): boolean => {
      const kept = o.keeps === undefined ? [] : (this.plan.keeps?.[o.keeps]?.pools ?? []);
      let news = false;
      for (const d of o.draws) {
        for (const pool of [d.pool, ...kept]) {
          if (!this.pools.has(pool)) continue;
          const rolls = pools.get(pool) === true || d.odds !== undefined || d.luck !== undefined;
          if (pools.get(pool) === rolls) continue;
          pools.set(pool, rolls);
          news = true;
        }
      }
      return news;
    };
    const sorted = (): Alike => {
      const by = new Map<string, number[]>();
      this.sorts.forEach((sort, k) => {
        const at = [...sort.stands].filter(([pool]) => pools.has(pool));
        if (at.length === 0) return;
        const key = `${k < this.mine}|${at.some(([pool]) => pools.get(pool) === true) ? sort.rarity : ""}|${at.map(([pool, h]) => place(pool, h)).join("|")}|${sort.sets.join()}`;
        by.set(key, [...(by.get(key) ?? []), k]);
      });
      return [...by.values()];
    };
    const out = route.map((way): Alike[] => way.map(() => []));
    for (let act = route.length - 1; act >= 0; act--) {
      for (let i = route[act]!.length - 1; i >= 0; i--) {
        const { kind, who } = standsAt(route[act]![i]!);
        const stop = stops.get(kind);
        const crew = (this.plan.acts[act]?.who?.[kind] ?? []).filter((w) => who === undefined || w.name === who);
        const offers = stop === undefined ? [] : [...laidAt(stop), ...crew.flatMap((w) => w.offers ?? [])].filter((o) => this.matters(o, act));
        if (offers.map(more).includes(true)) now = sorted();
        out[act]![i] = now;
      }
    }
    return out;
  }

  /**
   * The ways with what is gone of sorts that are alike from here on counted on the first of them, so that ways which come to
   * the same are one. Without it the parts of Only Skating, which rest for an act once shown, came to millions of ways: 47
   * seconds for one thing, and 3 points of its chance lost among the ways too unlikely to follow (2026-12-22).
   */
  private gathered(ways: readonly Standing[], together: Alike): readonly Standing[] {
    const out = standings(this.mean, this.before);
    const none = this.sorts.map(() => 0);
    for (const s of ways) {
      const [had, shown, offered, rest] = [this.owned ? [...none] : [], this.once ? [...none] : [], this.left ? [...none] : [], this.rests ? [...none] : []];
      for (const of of together) {
        const all = (ns: readonly number[]): number => of.reduce((n, k) => n + (ns[k] ?? 0), 0);
        let [h, w, o, r] = [all(s.had), all(s.shown), all(s.offered), all(s.rest)];
        for (const k of of) {
          const { n } = this.sorts[k]!;
          const gone = Math.min(n, h);
          if (this.owned) had[k] = gone;
          if (this.once) shown[k] = Math.min(n, w);
          if (this.left) offered[k] = Math.min(n, o);
          // One that rests is one he does not have.
          if (this.rests) rest[k] = Math.min(n - gone, r);
          h -= gone;
          w -= Math.min(n, w);
          o -= Math.min(n, o);
          r -= rest[k] ?? 0;
        }
      }
      out.add({ ...s, had, shown, offered, rest });
    }
    return out.all();
  }

  /** The chance that this one offer lays it before him in this act, as a run starts: the luck at its start and every pool whole. */
  inOne(offer: Offer, act: number): number {
    const after = this.through([this.fresh()], [offer], act);
    return after.free + sum(after.ways.filter((s) => s.met).map((s) => s.p));
  }

  private fresh(): Standing {
    const none = this.sorts.map(() => 0);
    return { p: 1, met: false, luck: this.lucks.map(([, l]) => l.start), had: this.owned ? none : [], shown: this.once ? none : [], offered: this.left ? none : [], rest: this.rests ? none : [], passed: this.last.size > 0 ? none : [], turned: this.sets.map(() => false), been: [] };
  }

  /** Whether an offer of this act can hold one looked for, move its luck, or take something out of a pool that bears on it. */
  private matters(o: Offer, act: number): boolean {
    return (o.acts === undefined || o.acts.includes(act + 1)) && o.draws.some((d) => this.pools.has(d.pool) || this.lucks.some(([k]) => k === d.luck));
  }

  /**
   * Who may stand at this stop, each with the ways that meet them and all they offer: those whose own offers matter one by
   * one, and the rest together. Where no one stands twice in an act, those met before are out of it.
   */
  private faces(stop: Stop, act: number, named: string | undefined, ways: readonly Standing[], passed: number): readonly { readonly offers: readonly Offer[]; readonly ways: readonly Standing[] }[] {
    const own = laidAt(stop);
    const crew = this.plan.acts[act]?.who?.[stop.id] ?? [];
    const bears = crew.filter((w) => w.offers?.some((o) => this.matters(o, act)));
    const name = (w: { readonly name: string }): string => `${stop.id}@${w.name}`;
    const meets = (s: Standing, p: number, w: { readonly name: string }): Standing => ({ ...s, p: s.p * p, been: stop.once === true ? [...s.been, name(w)].sort() : s.been });
    if (named !== undefined) {
      const w = bears.find((b) => b.name === named);
      return [{ offers: [...own, ...(w?.offers ?? [])], ways: w === undefined ? ways : ways.map((s) => meets(s, 1, w)) }];
    }
    if (bears.length === 0) return [{ offers: own, ways }];
    const others = crew.length - bears.length;
    const theirs = 1 - sum(bears.map((w) => w.chance));
    const waits = (s: Standing): { readonly each: readonly number[]; readonly rest: number } => {
      const all = { each: bears.map((w) => w.chance), rest: others === 0 ? 0 : theirs };
      if (stop.once !== true) return all;
      const met = bears.filter((w) => s.been.includes(name(w))).length;
      const each = bears.map((w) => (s.been.includes(name(w)) ? 0 : w.chance));
      const rest = others === 0 ? 0 : (theirs * Math.max(0, others - (passed - met))) / others;
      const left = sum(each) + rest;
      return left <= 0 ? all : { each: each.map((c) => c / left), rest: rest / left };
    };
    const chances = ways.map(waits);
    return [
      ...bears.map((w, b) => ({ offers: [...own, ...(w.offers ?? [])], ways: ways.map((s, i) => meets(s, chances[i]!.each[b]!, w)).filter((s) => s.p > 0) })),
      { offers: own, ways: ways.map((s, i) => ({ ...s, p: s.p * chances[i]!.rest })).filter((s) => s.p > 0) },
    ];
  }

  /** The ways after these offers, one after another, and the chance that one of them made it his to have. `kept`: how often a place is kept here for each group, by its pool. `ahead`: what is left of the last act (`aheadOf`). */
  private through(ways: readonly Standing[], offers: readonly Offer[], act: number, kept?: Leaning, ahead?: readonly StopId[]): { readonly ways: readonly Standing[]; readonly free: number } {
    let free = 0;
    let now = ways;
    for (const o of offers) {
      if (!this.matters(o, act)) continue;
      const next = standings(this.mean, this.before);
      for (const s of now) {
        if ((o.chance ?? 1) < 1) next.add({ ...s, p: s.p * (1 - o.chance!) });
        for (const { p, drawn } of this.places(o, kept)) {
          const came = this.come(o, drawn, act, s, ahead);
          free += came.free * p;
          for (const w of came.ways) next.add({ ...w, p: w.p * p });
        }
      }
      now = next.all();
    }
    return { ways: now, free };
  }

  /** What an offer draws here, and how often: as it stands, or with one place of its last draw kept for a group. */
  private places(o: Offer, kept: Leaning | undefined): readonly { readonly p: number; readonly drawn: Drawn }[] {
    const known = this.drawn.get(o) ?? this.drawnBy(o);
    this.drawn.set(o, known);
    if (known.length === 1 || kept === undefined) return [{ p: 1, drawn: known[0]! }];
    const by = kept[o.keeps!] ?? {};
    const all = sum(Object.values(by));
    const mine = sum(known.map((d) => (typeof d.kept === "string" ? (by[d.kept] ?? 0) : 0)));
    return known.map((drawn) => ({ p: drawn.kept === "none" ? 1 - all : drawn.kept === null ? all - mine : (by[drawn.kept] ?? 0), drawn })).filter(({ p }) => p > 0);
  }
  private drawnBy(o: Offer): readonly Drawn[] {
    const keep = o.keeps === undefined ? undefined : this.plan.keeps?.[o.keeps];
    if (keep === undefined) return [{ kept: "none", draws: o.draws }];
    const last = o.draws.at(-1)!;
    const but = [...o.draws.slice(0, -1), ...((last.times ?? 1) > 1 ? [{ ...last, times: last.times! - 1 }] : [])];
    const mine = keep.pools.filter((k) => this.sorts.slice(0, this.mine).some((s) => s.stands.has(k)));
    return [{ kept: "none", draws: o.draws }, { kept: null, draws: [{ ...last, times: 1, other: true }, ...but] }, ...mine.map((k): Drawn => ({ kept: k, draws: [{ ...last, pool: k, times: 1 }, ...but] }))];
  }

  /**
   * What comes of an offer to one who stands so. Where no pool lets go of anything, all but the luck is the same for
   * everybody whose sets stand alike, at any stop of any way, and is worked out once. Regression (2026-12-24): it was
   * worked out again for each luck at each stop, and a page of 40 groups took 16 to 23 seconds over every press.
   */
  private come(o: Offer, drawn: Drawn, act: number, s: Standing, ahead: readonly StopId[] | undefined): Came {
    if (this.owned || this.once) return this.rolled(this.comes(o, drawn.draws, act, s, ahead), s, 1);
    const key = `${this.byAct ? act : ""}|${this.waits ? ahead?.join() : ""}|${s.passed.join()}|${s.turned.join()}`;
    const known = this.came.get(drawn) ?? new Map<string, readonly Course[]>();
    this.came.set(drawn, known);
    const one = known.get(key) ?? this.comes(o, drawn.draws, act, { ...s, p: 1, met: false, been: [] }, ahead);
    known.set(key, one);
    return this.rolled(one, s, s.p);
  }
  /** The courses of an offer as they come to one with this luck; `by`: how likely he stands so, where they do not count that themselves. */
  private rolled(courses: readonly Course[], s: Standing, by: number): Came {
    let free = 0;
    const ways: Standing[] = [];
    for (const c of courses) {
      let p = by;
      let luck = s.luck;
      for (const r of c.rolls) {
        const l = this.lucks[r.luck]![1];
        if (r.odds !== undefined) {
          const rolls = rollOf(r.odds, l, luck[r.luck]!);
          p *= r.of.reduce((n, rarity) => n + (rolls.get(rarity) ?? 0), 0);
        }
        luck = climbed(luck, r.luck, l, r.came);
      }
      if (p <= 0) continue;
      free += c.free * p;
      for (const w of c.ways) ways.push({ ...w, p: w.p * p, luck, met: s.met || w.met, been: s.been });
    }
    return { free, ways };
  }
  private comes(o: Offer, draws: readonly Place[], act: number, s: Standing, ahead: readonly StopId[] | undefined): readonly Course[] {
    const courses = new Map<string, { readonly rolls: readonly Roll[]; free: number; readonly next: Ways<Standing> }>();
    const course = (l: Laid) => {
      const c = courses.get(l.as) ?? { rolls: l.rolls, free: 0, next: standings(this.mean, this.before) };
      courses.set(l.as, c);
      return c;
    };
    const lots = this.lotsOf(draws, act, s, ahead);
    for (const l of this.lay(o, draws, lots, s, (his) => (course(his).free += his.p))) this.leave(o, s, lots, l, course(l).next);
    return [...courses.values()].map(({ rolls, free, next }) => ({ rolls, free, ways: next.all() }));
  }

  /**
   * The lots an offer draws from as he stands. Where a pool lets go of what he has or has seen, every sort is a lot of its
   * own, for each is counted by itself; and so is one of which those he left come last.
   */
  private lotsOf(draws: readonly Place[], act: number, s: Standing, ahead: readonly StopId[] | undefined): readonly Lot[] {
    const drawn = [...new Set(draws.map((d) => d.pool))].filter((k) => this.pools.has(k));
    const lots = new Map<string, Lot>();
    this.sorts.forEach((sort, k) => {
      const weighs = new Map(
        drawn.flatMap((pool) => {
          const h = sort.stands.get(pool);
          if (h === undefined || !inPool(h, act, ahead)) return [];
          const leans = h.leans !== undefined && (s.turned[this.sets.indexOf(h.leans.once)] === true || !waitsIn(h.leans, act));
          return [[pool, leans ? h.leans!.weight : (h.weight ?? 1)] as const];
        }),
      );
      const sets = sort.sets.filter((i) => !s.turned[i]);
      const beside = new Map(
        [...weighs.keys()].flatMap((pool) => {
          const { leans } = sort.stands.get(pool)!;
          const set = leans?.beside === true && waitsIn(leans, act) ? this.sets.indexOf(leans.once) : -1;
          return set < 0 || s.turned[set] === true ? [] : [[pool, { set, weight: leans!.weight }] as const];
        }),
      );
      const mine = k < this.mine;
      const alone = this.owned || this.once;
      if (!alone && weighs.size === 0) return;
      const last = this.last.has(k) ? k : null;
      const apart = drawn.map((pool) => sort.stands.get(pool)?.apart).find((a) => a !== undefined);
      const key = alone || last !== null ? `${k}` : `${mine}|${sort.rarity}|${[...weighs].map(([pool, w]) => `${pool}*${w}`).join("|")}|${sets.join()}|${[...beside].map(([pool, b]) => `${pool}~${b.set}*${b.weight}`).join("|")}|${apart ?? ""}`;
      lots.set(key, { last, apart, rarity: sort.rarity, n: (lots.get(key)?.n ?? 0) + sort.n, weighs, sets, beside, mine });
    });
    return [...lots.values()];
  }

  /** All that one offer may lay before him. `his`: told each way it lays one looked for that is his to take, after which what else lies there is no matter. */
  private lay(o: Offer, draws: readonly Place[], lots: readonly Lot[], s: Standing, his: (l: Laid) => void): readonly Laid[] {
    let laid: readonly Laid[] = [{ p: s.p * (o.chance ?? 1), rolls: [], as: "", of: lots.map(() => 0), other: 0 }];
    for (const d of draws) {
      for (let t = 0; t < (d.times ?? 1); t++) {
        const after = new Ways<Laid>((l) => `${l.as}|${l.of.join()}|${l.other}`);
        for (const l of laid) {
          if (this.pools.has(d.pool)) this.draw(d, isWare(o), lots, s, l, (more, lot) => (lots[lot]?.mine === true && !isWare(o) ? his(more) : after.add(more)));
          else after.add({ ...l, other: l.other + 1 });
        }
        laid = after.all();
      }
    }
    return laid;
  }

  /** One thing drawn beside those already laid. */
  private draw(d: Place, ware: boolean, lots: readonly Lot[], s: Standing, l: Laid, into: (l: Laid, lot: number) => void): void {
    const pool = this.plan.pools[d.pool]!;
    const weighs = (lot: Lot): number => {
      const by = lot.beside.get(d.pool);
      return by !== undefined && lots.some((other, k) => l.of[k]! > 0 && other.sets.includes(by.set)) ? by.weight : (lot.weighs.get(d.pool) ?? 0);
    };
    const left = (gone: readonly number[]): number[] => lots.map((lot, k) => (lot.mine && d.other === true ? 0 : Math.max(0, lot.n - l.of[k]! - (gone[k] ?? 0)) * weighs(lot)));
    const had = pool.leaves === "owned" || pool.leaves === "left" ? s.had : [];
    const goes = pool.leaves === "seen" ? s.shown : pool.leaves === "left" && !ware ? s.offered : had;
    const gone = this.once && pool.leaves !== "seen" ? lots.map((_, k) => (this.unique[k] === true ? s.shown[k]! : (goes[k] ?? 0))) : goes;
    // Shown in this act, it waits for the next while the pool, before this offer, has enough others.
    const others = pool.rests === undefined ? 0 : sum(lots.map((lot, k) => (lot.weighs.has(d.pool) ? Math.max(0, lot.n - (gone[k] ?? 0) - s.rest[k]!) : 0)));
    let has = left(pool.rests !== undefined && others >= pool.rests ? add(gone, s.rest) : gone);
    // Everything of it seen, or left: what he has seen may come again, but not what he has.
    if (sum(has) <= 0 && (pool.leaves === "seen" || pool.leaves === "left")) has = left(had);
    // Those of one rarity that he left wait for the others of it.
    if (pool.leftLast !== undefined && !ware) {
      const others = has.map((n, k) => (lots[k]!.rarity !== pool.leftLast || lots[k]!.last === null || n <= 0 ? n : (n * Math.max(0, lots[k]!.n - l.of[k]! - s.passed[lots[k]!.last!]!)) / (lots[k]!.n - l.of[k]!)));
      if (lots.some((lot, k) => lot.rarity === pool.leftLast && others[k]! > 0)) has = others;
    }
    // Two that are kept apart do not lie in one offer while there are others.
    const besides = has.map((n, k) => (lots[k]!.apart !== undefined && lots.some((lot, i) => l.of[i]! > 0 && lot.apart === lots[k]!.apart) ? 0 : n));
    if (sum(besides) > 0) has = besides;
    const all = sum(has);
    if (all <= 0) return into(l, -1);
    const ofRarity = new Map<Rarity, number>();
    lots.forEach((lot, k) => ofRarity.set(lot.rarity, (ofRarity.get(lot.rarity) ?? 0) + has[k]!));
    // A rarity rolled that the pool has none left of: anything left may come in its place.
    const gives = (r: Rarity): boolean => (ofRarity.get(r) ?? 0) > 0;
    const luck = this.lucks.findIndex(([k]) => k === d.luck);
    const none = Object.keys(d.odds ?? {}).filter((r) => !gives(r));
    const rolled = d.odds === undefined || luck >= 0 ? null : rollOf(d.odds, undefined, 0);
    lots.forEach((lot, k) => {
      if (has[k]! <= 0) return;
      const comes = (p: number, of?: readonly Rarity[]): void => {
        if (p <= 0) return;
        const more = { of: plus(l.of, k), other: l.other, p: l.p * p };
        into(of === undefined ? { ...more, rolls: l.rolls, as: l.as } : { ...more, rolls: [...l.rolls, { luck, of, came: lot.rarity, ...(d.odds === undefined ? {} : { odds: d.odds }) }], as: `${l.as};${of.join()}>${lot.rarity}` }, k);
      };
      const ofAll = has[k]! / all;
      if (luck >= 0) {
        if (d.odds === undefined) return comes(ofAll, []);
        if (d.odds[lot.rarity] !== undefined) comes(has[k]! / ofRarity.get(lot.rarity)!, [lot.rarity]);
        if (none.length > 0) comes(ofAll, none);
      } else comes(rolled === null ? ofAll : ((rolled.get(lot.rarity) ?? 0) * has[k]!) / ofRarity.get(lot.rarity)! + none.reduce((n, r) => n + rolled.get(r)!, 0) * ofAll);
    });
  }

  /** How he may stand once he has passed an offer that did not make one looked for his. */
  private leave(o: Offer, s: Standing, lots: readonly Lot[], l: Laid, next: Ways<Standing>): void {
    const stands: Standing = { ...s, p: l.p, met: s.met || lots.some((lot, k) => lot.mine && l.of[k]! > 0), shown: this.once ? add(s.shown, only(l.of, this.goes.shown)) : [], offered: this.left && !isWare(o) ? add(s.offered, only(l.of, this.goes.offered)) : s.offered, rest: this.rests ? add(s.rest, l.of) : [] };
    const turns = lots.some((lot, k) => l.of[k]! > 0 && lot.sets.length > 0);
    const lasts = o.draws.some((d) => this.plan.pools[d.pool]!.leftLast !== undefined) && lots.some((lot, k) => l.of[k]! > 0 && lot.last !== null);
    if ((!this.owned && !turns && !lasts) || isWare(o)) return next.add(stands);
    /** Those he left so far, with what lay here and he did not take. */
    const passed = (took: readonly number[]): readonly number[] => {
      if (!lasts) return s.passed;
      const now = [...s.passed];
      lots.forEach(({ last, n }, k) => last !== null && (now[last] = Math.min(n, now[last]! + l.of[k]! - took[k]!)));
      return now;
    };
    const none = lots.map(() => 0);
    const count = sum(l.of) + l.other;
    if (!this.owned && o.how === "choose" && (o.take ?? 1) === 1 && count > 0) {
      // One taken, and all that lasts of it is the sets it turns, and that it is not among those he left.
      const by = new Map<string, { p: number; readonly sets: readonly number[]; readonly passed: readonly number[] }>();
      const took = (n: number, sets: readonly number[], left: readonly number[]): void => {
        if (n === 0) return;
        const key = `${sets.join()}|${left.join()}`;
        const at = by.get(key);
        if (at === undefined) by.set(key, { p: (l.p * n) / count, sets, passed: left });
        else at.p += (l.p * n) / count;
      };
      took(l.other, [], passed(none));
      l.of.forEach((n, k) => n > 0 && took(n, lots[k]!.sets, passed(lots[k]!.last === null ? none : plus(none, k))));
      for (const { p, sets, passed: left } of by.values()) if (p > 0) next.add({ ...stands, p, passed: left, turned: sets.length === 0 ? s.turned : s.turned.map((was, i) => was || sets.includes(i)) });
      return;
    }
    const has = (p: number, took: readonly number[]): Standing => ({
      ...stands,
      p,
      had: this.owned ? add(s.had, only(took, this.goes.had)) : [],
      // What he took is gone for good, so it is not among those that wait.
      rest: this.rests ? stands.rest.map((n, k) => n - took[k]!) : [],
      passed: passed(took),
      turned: turns ? s.turned.map((was, i) => was || lots.some((lot, k) => took[k]! > 0 && lot.sets.includes(i))) : s.turned,
    });
    if (o.how === "given") return next.add(has(l.p, l.of));
    type Hand = { readonly p: number; readonly took: readonly number[]; readonly rest: readonly number[]; readonly other: number };
    let hands: readonly Hand[] = [{ p: l.p, took: lots.map(() => 0), rest: l.of, other: l.other }];
    for (let t = 0; t < (o.take ?? 1); t++) {
      const after = new Ways<Hand>((h) => `${h.took.join()}|${h.rest.join()}|${h.other}`);
      for (const h of hands) {
        const all = sum(h.rest) + h.other;
        if (all === 0) after.add(h);
        h.rest.forEach((n, k) => n > 0 && after.add({ p: (h.p * n) / all, took: plus(h.took, k), rest: plus(h.rest, k, -1), other: h.other }));
        if (h.other > 0) after.add({ ...h, p: (h.p * h.other) / all, other: h.other - 1 });
      }
      hands = after.all();
    }
    for (const h of hands) next.add(has(h.p, h.took));
  }
}

/** What is still ahead of him after a stop of the run's last act, by kind; undefined in an act before it, for there a whole act is still to come. */
const aheadOf = (route: Route, act: number, stop: number): readonly StopId[] | undefined => (act < route.length - 1 ? undefined : route[act]!.slice(stop + 1).map((s) => standsAt(s).kind));
/** Whether a thing is in its pool here: in this act, and in the last one while what it waits for is still ahead. */
const inPool = (h: { readonly [K in "acts" | "atLast"]?: HeldThing[K] | undefined }, act: number, ahead: readonly StopId[] | undefined): boolean =>
  (h.acts === undefined || h.acts.includes(act + 1)) && (ahead === undefined || h.atLast === undefined || h.atLast.some((way) => ahead.reduce((n, stop) => (stop === way[n] ? n + 1 : n), 0) === way.length));

/** Whether a thing that leans on a set still waits for it in this act. */
const waitsIn = (leans: NonNullable<HeldThing["leans"]>, act: number): boolean => leans.acts?.includes(act + 1) ?? true;

/** How a thing stands in a pool, for its key: two things that stand alike in every pool are drawn alike. A list of no acts is never, and no list is every act. */
const place = (pool: string, h: HeldThing): string => `${pool}*${h.weight ?? 1}@${h.acts === undefined ? "every" : h.acts.join()}${h.atLast === undefined ? "" : `<${h.atLast.map((way) => way.join(">")).join("/")}`}${h.leans === undefined ? "" : `~${h.leans.once}*${h.leans.weight}${h.leans.beside === true ? "+" : ""}${h.leans.acts === undefined ? "" : `@${h.leans.acts.join()}`}`}${h.apart === undefined ? "" : `!${h.apart}`}${h.unique === true ? "!!" : ""}`;

/** Every offer a run may make: as it starts, at its stops, and of those who stand there. */
const offersOf = (plan: RunPlan): readonly Offer[] => [...(plan.opens ?? []), ...plan.stops.flatMap(laidAt), ...plan.acts.flatMap((a) => Object.values(a.who ?? {}).flatMap((all) => all.flatMap((w) => w.offers ?? [])))];

/**
 * The pools whose draws bear on the chance of these things: those that hold one, any other that shares a thing with one of
 * them that lets go of what it has given, for what is taken there is gone from here too, any that shares one and is drawn
 * from in one offer with it, where no thing stands twice, and any that holds a thing of a set one of them leans on.
 */
function bearing(plan: RunPlan, looked: readonly string[]): ReadonlySet<string> {
  const holds = new Map(Object.entries(plan.pools).map(([k, p]) => [k, new Set(p.holds.map((h) => h.id))]));
  const out = new Set([...holds].flatMap(([k, ids]) => (looked.some((id) => ids.has(id)) ? [k] : [])));
  const beside = offersOf(plan).map((o) => new Set(o.draws.map((d) => d.pool))).filter((pools) => pools.size > 1);
  for (const k of out) {
    for (const pools of beside) if (pools.has(k)) for (const other of pools) if ([...holds.get(other)!].some((x) => holds.get(k)!.has(x))) out.add(other);
    const turns = plan.pools[k]!.holds.flatMap((h) => (h.leans === undefined ? [] : [h.leans.once]));
    const marks = [...(plan.pools[k]!.leaves === undefined ? [] : holds.get(k)!), ...new Set(turns.flatMap((s) => plan.sets?.[s] ?? []))];
    // A set walks what is added to it as it goes.
    for (const [other, ids] of holds) if (marks.some((x) => ids.has(x))) out.add(other);
  }
  return out;
}

/** The luck after one more thing of a rarity has come: over where it was waited for, else up by what that rarity adds. */
function climbed(luck: readonly number[], at: number, l: Luck, came: Rarity): readonly number[] {
  const by = l.adds[came] ?? 0;
  return came === l.raises ? luck.map((x, i) => (i === at ? l.start : x)) : by === 0 ? luck : plus(luck, at, by);
}

/**
 * The chance of each rarity for one draw, out of 1, with the luck added to the one it raises and taken from the others. A
 * draw whose odds lack the rarity the luck takes from is not moved by it: three rares are three rares.
 */
export function rollOf(odds: Readonly<Record<Rarity, number>>, luck: Luck | undefined, by: number): ReadonlyMap<Rarity, number> {
  const all = sum(Object.values(odds));
  const up = luck === undefined ? undefined : odds[luck.raises];
  const from = luck === undefined || up === undefined ? undefined : luck.from === undefined ? all - up || undefined : odds[luck.from];
  if (luck === undefined || up === undefined || from === undefined) return new Map(Object.entries(odds).map(([r, n]) => [r, n / all]));
  const move = Math.max(-up, Math.min(by, from));
  const gives = (r: Rarity, n: number): number => (luck.from === undefined ? (move * n) / from : r === luck.from ? move : 0);
  return new Map(Object.entries(odds).map(([r, n]) => [r, (r === luck.raises ? n + move : n - gives(r, n)) / all]));
}

/** The chance of having met a thing, or any one of several, after each stop of a way through the run. */
export const oddsAlong = (plan: RunPlan, route: Route, of: string | readonly string[]): readonly Point[] => new Odds(plan, of).along(route);

/**
 * The things of a kind that no draw tells apart, together, so a page works out each group's odds once: by rarity, and by
 * what sets a thing apart within it (its pools, its weight, its acts, what it waits for, its sets). A thing no pool holds is in none.
 */
export function alike(plan: RunPlan, kind: string): readonly { readonly rarity: Rarity; readonly ids: readonly string[] }[] {
  const by = new Map<string, { readonly rarity: Rarity; readonly ids: string[] }>();
  const sets = Object.entries(plan.sets ?? {});
  for (const t of plan.things) {
    if (t.kind !== kind) continue;
    const at = Object.entries(plan.pools).flatMap(([k, p]) => p.holds.filter((h) => h.id === t.id).map((h) => place(k, h)));
    if (at.length === 0) continue;
    const key = `${t.rarity ?? ""}|${at.join("|")}|${sets.filter(([, of]) => of.includes(t.id)).map(([k]) => k).join()}`;
    const had = by.get(key);
    if (had === undefined) by.set(key, { rarity: t.rarity ?? "", ids: [t.id] });
    else had.ids.push(t.id);
  }
  return [...by.values()];
}

/** A stream of numbers below 1 that is the same for the same seed (mulberry32). */
export function rolls(seed: number): () => number {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// ---------------------------------------------------------------------------
// Places kept (plan.ts `Keep`)

/** How often an offer of one stop keeps its place for each group, by the keep's id and the group's pool. */
type Leaning = Readonly<Record<string, Readonly<Record<string, number>>>>;
/** The same at each stop of a way, act by act, of the runs that have been given none of the things looked for yet. */
type Leanings = readonly (readonly Leaning[])[];

/** Runs rolled to count them: a share is then right to a point or two, and a page's chance of a thing to a small part of one. */
const ROLLED = 3000;
/** The last few ways a plan was asked for, so every thing of one page is read from one count. */
const LEANINGS = new WeakMap<RunPlan, Map<string, (id: string) => Leanings>>();

/**
 * How often a place is kept for each group at each stop of a way. It hangs on everything he has taken before, so this one
 * thing is counted over runs rolled from the plan, the same runs each time. Luck and what a pool lets go of are left out of
 * them: they move which group he leans to by next to nothing.
 */
function leaningAlong(plan: RunPlan, route: Route, looked: readonly string[]): Leanings {
  // Several together are counted by themselves: a run that has been given any one of them is out of it.
  if (looked.length !== 1) return countLeaning(plan, route, new Set(looked))("");
  const known = LEANINGS.get(plan) ?? new Map<string, (id: string) => Leanings>();
  LEANINGS.set(plan, known);
  const way = JSON.stringify(route);
  const had = known.get(way);
  if (had !== undefined) return had(looked[0]!);
  if (known.size >= 8) known.clear();
  const counted = countLeaning(plan, route);
  known.set(way, counted);
  return counted(looked[0]!);
}

/** `together`: these counted as one thing, whichever of them it is; absent, every thing by itself, by its id. */
function countLeaning(plan: RunPlan, route: Route, together?: ReadonlySet<string>): (id: string) => Leanings {
  // Everything by number: this is the one part that rolls, and it rolls some hundred thousand times.
  const ids = [...new Set(Object.values(plan.pools).flatMap((p) => p.holds.map((h) => h.id)))];
  const at = new Map(ids.map((id, x) => [id, x]));
  const rarity = new Map(plan.things.map((t) => [t.id, t.rarity ?? ""]));
  const sets = Object.keys(plan.sets ?? {});
  const inSets = ids.map((id) => sets.flatMap((k, i) => (plan.sets![k]!.includes(id) ? [i] : [])));
  const pools = new Map(
    Object.entries(plan.pools).map(([k, p]) => [k, p.holds.map((h) => ({ x: at.get(h.id)!, rarity: rarity.get(h.id) ?? "", acts: h.acts, atLast: h.atLast, weight: h.weight ?? 1, leans: h.leans?.weight ?? 0, once: h.leans === undefined ? -1 : sets.indexOf(h.leans.once) }))]),
  );
  const keeps = Object.entries(plan.keeps ?? {}).map(([id, keep]) => ({ id, keep }));
  const inGroups = keeps.map(({ keep }) => ids.map((id) => keep.pools.flatMap((k, g) => (plan.pools[k]!.holds.some((h) => h.id === id) ? [g] : []))));
  const offers = new Map(plan.stops.map((s) => [s.id, laidAt(s)]));
  type Holds = NonNullable<ReturnType<typeof pools.get>>;
  /** A pool as it stands at one stop: all it holds there, and those of each rarity. */
  type Pool = { readonly holds: Holds; readonly of: ReadonlyMap<Rarity, Holds> };
  type Laid = { readonly pool: Pool; readonly odds: readonly (readonly [Rarity, number])[] };
  /** `kept`: the pool of each group its last place may be kept for. */
  type Laying = { readonly take: number; readonly chance: number; readonly keep: number; readonly kept: readonly Pool[]; readonly places: readonly Laid[] };
  const poolAt = (pool: string, act: number, ahead: readonly StopId[] | undefined): Pool => {
    const holds = pools.get(pool)!.filter((h) => inPool(h, act, ahead));
    return { holds, of: new Map([...new Set(holds.map((h) => h.rarity))].map((r) => [r, holds.filter((h) => h.rarity === r)])) };
  };
  const laying = (all: readonly Offer[], act: number, ahead?: readonly StopId[]): readonly Laying[] =>
    all.flatMap((o): Laying[] => {
      if (isWare(o) || !(o.acts?.includes(act + 1) ?? true)) return [];
      const places = o.draws.flatMap((d) => Array.from({ length: d.times ?? 1 }, (): Laid => ({ pool: poolAt(d.pool, act, ahead), odds: Object.entries(d.odds ?? {}) })));
      const keep = keeps.findIndex((k) => k.id === o.keeps);
      return [{ take: o.how === "given" ? places.length : (o.take ?? 1), chance: o.chance ?? 1, keep, kept: (keeps[keep]?.keep.pools ?? []).map((k) => poolAt(k, act, ahead)), places }];
    });
  const opens = laying(plan.opens ?? [], 0);
  const way = route.flatMap((w, act) => w.map((stop, i) => laying(offers.get(standsAt(stop).kind) ?? [], act, aheadOf(route, act, i))));
  // For each thing, or for those counted as one: how many runs have come to each stop with it, and the shares of the place
  // kept in them; and those shares in all runs. Those that came without it are the rest. A run has been given a few
  // things and not the many others, which are the fewer to count.
  const count = together === undefined ? ids.length : 1;
  const as = ids.map((id, x) => (together === undefined ? x : together.has(id) ? 0 : -1));
  const withIt = way.map(() => new Float64Array(count));
  const shares = way.map(() => keeps.map(({ keep }) => keep.pools.map(() => ({ all: 0, withIt: new Float64Array(count) }))));
  /** The chance that a place is kept now for each group, by how many he has of each. */
  const leans = (k: number, has: readonly number[]): readonly number[] => {
    const { of, chance } = keeps[k]!.keep;
    const all = has.reduce((a, n) => (n >= of ? a + n : a), 0);
    return has.map((n) => (n >= of ? (chance * n) / all : 0));
  };
  for (let run = 0; run < ROLLED; run++) {
    const roll = rolls(run + 1);
    const has = keeps.map((k) => k.keep.pools.map(() => 0));
    const turned = sets.map(() => false);
    const given: number[] = [];
    const one = ({ pool, odds }: Laid, laid: readonly number[]): number | null => {
      let on = odds.length === 0 ? 0 : roll() * odds.reduce((a, [, n]) => a + n, 0);
      const wanted = odds.find(([, n]) => (on -= n) < 0)?.[0];
      const weighs = (h: Holds[number]): number => (h.once >= 0 && turned[h.once] === true ? h.leans : h.weight);
      // Of the rarity rolled, or with none of it left any there is.
      for (const holds of wanted === undefined ? [pool.holds] : [pool.of.get(wanted) ?? [], pool.holds]) {
        let all = 0;
        for (const h of holds) if (!laid.includes(h.x)) all += weighs(h);
        if (all <= 0) continue;
        let left = roll() * all;
        for (const h of holds) if (!laid.includes(h.x) && (left -= weighs(h)) < 0) return h.x;
      }
      return null;
    };
    const meet = (o: Laying): void => {
      if (o.chance < 1 && roll() >= o.chance) return;
      let { places } = o;
      if (o.keep >= 0) {
        let on = roll();
        const group = leans(o.keep, has[o.keep]!).findIndex((p) => (on -= p) < 0);
        if (group >= 0) places = [{ ...places.at(-1)!, pool: o.kept[group]! }, ...places.slice(0, -1)];
      }
      const laid: number[] = [];
      for (const d of places) {
        const x = one(d, laid);
        if (x !== null) laid.push(x);
      }
      for (const x of laid) if (as[x]! >= 0 && !given.includes(as[x]!)) given.push(as[x]!);
      for (let t = 0; t < o.take && laid.length > 0; t++) {
        const [x] = laid.splice(Math.floor(roll() * laid.length), 1);
        for (const i of inSets[x!]!) turned[i] = true;
        inGroups.forEach((of, k) => of[x!]!.forEach((g) => has[k]![g]!++));
      }
    };
    for (const o of opens) meet(o);
    way.forEach((offers, i) => {
      for (const x of given) withIt[i]![x]!++;
      keeps.forEach((_, k) => {
        leans(k, has[k]!).forEach((p, g) => {
          if (p === 0) return;
          const to = shares[i]![k]![g]!;
          to.all += p;
          for (const x of given) to.withIt[x]! += p;
        });
      });
      for (const o of offers) meet(o);
    });
  }
  return (id) => {
    const x = together === undefined ? at.get(id) : 0;
    if (x === undefined) return [];
    let i = 0;
    return route.map((w) =>
      w.map((): Leaning => {
        const stop = i++;
        const n = Math.max(1, ROLLED - withIt[stop]![x]!);
        const share = ({ all, withIt: of }: { readonly all: number; readonly withIt: Float64Array }): number => Math.max(0, all - of[x]!) / n;
        return Object.fromEntries(keeps.map(({ id: k, keep }, j) => [k, Object.fromEntries(keep.pools.map((p, g) => [p, share(shares[stop]![j]![g]!)]))]));
      }),
    );
  };
}
