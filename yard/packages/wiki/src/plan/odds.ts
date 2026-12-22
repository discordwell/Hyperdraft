// The chance of having met a thing by each point of a run, worked out from the plan's offers (plan.ts) and not by
// rolling: every draw a stop makes is followed through, with what is already gone from its pool and how far the luck has
// climbed. The plan page runs this file in the reader's browser, so it takes in nothing but types.
//
// What it takes for granted: he takes what each choice lets him, the one he looks for the moment it is there and
// otherwise any of those before him, each as likely; and he buys nothing.

import type { Draw, Held as HeldThing, Luck, Offer, Rarity, Route, RunPlan, Stop, StopId } from "./plan.ts";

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
 * sets. The thing looked for is a sort of its own, always the first.
 */
type Sort = { readonly rarity: Rarity; readonly n: number; readonly stands: ReadonlyMap<string, HeldThing>; readonly sets: readonly number[] };

/** Sorts that one offer does not tell apart as things stand: how many they are, what each weighs in the pools it draws from, and the sets a taken one would turn. */
type Lot = { readonly rarity: Rarity; readonly n: number; readonly weighs: ReadonlyMap<string, number>; readonly sets: readonly number[] };

/** One way the run may stand so far, and how likely. Counts are by sort; one that marks nothing stays empty. */
type Standing = {
  readonly p: number;
  /** He has seen it for sale. */
  readonly met: boolean;
  /** How far each luck has climbed. */
  readonly luck: readonly number[];
  /** How many of each sort he has, and how many he has been shown. */
  readonly had: readonly number[];
  readonly shown: readonly number[];
  /** Whether he has taken a thing of each set a weight leans on. */
  readonly turned: readonly boolean[];
  /** Those he has met in this act who do not stand in it twice. */
  readonly been: readonly string[];
};

/** What one offer has laid before him so far: how many of each lot, and how many things that bear on the one looked for in no way. */
type Laid = { readonly p: number; readonly luck: readonly number[]; readonly of: readonly number[]; readonly other: number };

/** Ways less likely than this are let go; a hundred thousand of them are a tenth of a point. */
const DUST = 1e-8;
const MINE = 0;

const sum = (ns: readonly number[]): number => ns.reduce((a, b) => a + b, 0);
const add = (ns: readonly number[], more: readonly number[]): readonly number[] => ns.map((n, i) => n + more[i]!);
const plus = (ns: readonly number[], at: number, by = 1): readonly number[] => ns.map((n, i) => (i === at ? n + by : n));

/** Ways that stand alike, joined into one. */
class Ways<W extends { readonly p: number }> {
  private readonly by = new Map<string, W>();
  private readonly key: (w: W) => string;
  constructor(key: (w: W) => string) {
    this.key = key;
  }
  add(w: W): void {
    if (w.p < DUST) return;
    const key = this.key(w);
    const same = this.by.get(key);
    this.by.set(key, same === undefined ? w : { ...same, p: same.p + w.p });
  }
  all(): W[] {
    return [...this.by.values()];
  }
}
const lucky = (luck: readonly number[]): string => luck.map((l) => l.toFixed(4)).join();
const standings = (): Ways<Standing> => new Ways((s) => `${s.met}|${lucky(s.luck)}|${s.had.join()}|${s.shown.join()}|${s.turned.join()}|${s.been.join()}`);

/** The kind of stop, and who stands there where the way says so. */
export function standsAt(stop: StopId): { readonly kind: StopId; readonly who?: string } {
  const at = stop.indexOf("@");
  return at < 0 ? { kind: stop } : { kind: stop.slice(0, at), who: stop.slice(at + 1) };
}

export class Odds {
  private readonly plan: RunPlan;
  private readonly sorts: readonly Sort[];
  private readonly lucks: readonly (readonly [string, Luck])[];
  /** The pools whose draws bear on it, and whether any of them lets go of what he has, and of what he has seen. */
  private readonly pools: ReadonlySet<string>;
  private readonly owned: boolean;
  private readonly once: boolean;
  /** The sets that a pool which bears on it leans on. */
  private readonly sets: readonly string[];

  constructor(plan: RunPlan, id: string) {
    this.plan = plan;
    this.pools = bearing(plan, id);
    const holding = Object.entries(plan.pools).filter(([k]) => this.pools.has(k));
    this.owned = holding.some(([, p]) => p.leaves === "owned");
    this.once = holding.some(([, p]) => p.leaves === "seen");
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
    const sorts = new Map<string, Sort>();
    sorts.set("", { rarity: rarity.get(id) ?? "", n: 1, stands: stands.get(id) ?? new Map(), sets: [] });
    for (const [thing, at] of stands) {
      if (thing === id) continue;
      const sets = members.flatMap((m, i) => (m.has(thing) ? [i] : []));
      const key = `${rarity.get(thing)}|${[...at].map(([k, h]) => place(k, h)).join("|")}|${sets.join()}`;
      sorts.set(key, { rarity: rarity.get(thing)!, n: (sorts.get(key)?.n ?? 0) + 1, stands: at, sets });
    }
    this.sorts = [...sorts.values()];
    // The lucks that move a draw it can come from; the others leave no mark on it.
    const used = new Set<string>();
    this.everyOffer((o) => o.draws.forEach((d) => d.luck !== undefined && this.pools.has(d.pool) && used.add(d.luck)));
    this.lucks = Object.entries(plan.luck ?? {}).filter(([k]) => used.has(k));
  }

  /** The chance after each stop of a way through the run, what the run opens with first. */
  along(route: Route): readonly Point[] {
    const stops = new Map(this.plan.stops.map((s): [StopId, Stop] => [s.id, s]));
    const points: Point[] = [];
    let free = 0;
    let ways: readonly Standing[] = [this.fresh()];
    const point = (act: number, stop: number, at: StopId | null): void => void points.push({ act, stop, at, free, seen: free + sum(ways.filter((s) => s.met).map((s) => s.p)) });
    const opened = this.through(ways, this.plan.opens ?? [], 0);
    ways = opened.ways;
    free += opened.free;
    point(0, -1, null);
    route.forEach((way, act) => {
      ways = ways.map((s) => ({ ...s, been: [] }));
      const passed = new Map<StopId, number>();
      way.forEach((at, i) => {
        const { kind, who } = standsAt(at);
        const stop = stops.get(kind);
        const next = standings();
        if (stop === undefined) return point(act, i, at);
        for (const face of this.faces(stop, act, who, ways, passed.get(kind) ?? 0)) {
          const after = this.through(face.ways, face.offers, act);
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

  /** The chance that this one offer lays it before him in this act, as a run starts: the luck at its start and every pool whole. */
  inOne(offer: Offer, act: number): number {
    const after = this.through([this.fresh()], [offer], act);
    return after.free + sum(after.ways.filter((s) => s.met).map((s) => s.p));
  }

  private fresh(): Standing {
    const none = this.sorts.map(() => 0);
    return { p: 1, met: false, luck: this.lucks.map(([, l]) => l.start), had: this.owned ? none : [], shown: this.once ? none : [], turned: this.sets.map(() => false), been: [] };
  }

  private everyOffer(see: (o: Offer) => void): void {
    this.plan.opens?.forEach(see);
    for (const s of this.plan.stops) s.offers?.forEach(see);
    for (const a of this.plan.acts) for (const all of Object.values(a.who ?? {})) for (const w of all) w.offers?.forEach(see);
  }

  /** Whether an offer of this act can hold the thing, move its luck, or take something out of a pool that bears on it. */
  private matters(o: Offer, act: number): boolean {
    return (o.acts === undefined || o.acts.includes(act + 1)) && o.draws.some((d) => this.pools.has(d.pool) || this.lucks.some(([k]) => k === d.luck));
  }

  /**
   * Who may stand at this stop, each with the ways that meet them and all they offer: those whose own offers matter one by
   * one, and the rest together. Where no one stands twice in an act, those met before are out of it.
   */
  private faces(stop: Stop, act: number, named: string | undefined, ways: readonly Standing[], passed: number): readonly { readonly offers: readonly Offer[]; readonly ways: readonly Standing[] }[] {
    const own = stop.offers ?? [];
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

  /** The ways after these offers, one after another, and the chance that one of them made it his to have. */
  private through(ways: readonly Standing[], offers: readonly Offer[], act: number): { readonly ways: readonly Standing[]; readonly free: number } {
    let free = 0;
    let now = ways;
    for (const o of offers) {
      if (!this.matters(o, act)) continue;
      const next = standings();
      for (const s of now) {
        if ((o.chance ?? 1) < 1) next.add({ ...s, p: s.p * (1 - o.chance!) });
        const lots = this.lotsOf(o, act, s);
        for (const l of this.lay(o, lots, s)) {
          if (l.of[MINE]! > 0 && o.how !== "buy") free += l.p;
          else this.leave(o, s, lots, l, next);
        }
      }
      now = next.all();
    }
    return { ways: now, free };
  }

  /**
   * The lots an offer draws from as he stands, the thing looked for always the first. Where a pool lets go of what he has or
   * has seen, every sort is a lot of its own, for each is counted by itself.
   */
  private lotsOf(o: Offer, act: number, s: Standing): readonly Lot[] {
    const drawn = [...new Set(o.draws.map((d) => d.pool))].filter((k) => this.pools.has(k));
    const lots = new Map<string, Lot>();
    this.sorts.forEach((sort, k) => {
      const weighs = new Map(
        drawn.flatMap((pool) => {
          const h = sort.stands.get(pool);
          if (h === undefined || (h.acts !== undefined && !h.acts.includes(act + 1))) return [];
          const leans = h.leans !== undefined && s.turned[this.sets.indexOf(h.leans.once)] === true;
          return [[pool, leans ? h.leans!.weight : (h.weight ?? 1)] as const];
        }),
      );
      const sets = sort.sets.filter((i) => !s.turned[i]);
      const alone = k === MINE || this.owned || this.once;
      if (!alone && weighs.size === 0) return;
      const key = alone ? `${k}` : `${sort.rarity}|${[...weighs].map(([pool, w]) => `${pool}*${w}`).join("|")}|${sets.join()}`;
      lots.set(key, { rarity: sort.rarity, n: (lots.get(key)?.n ?? 0) + sort.n, weighs, sets });
    });
    return [...lots.values()];
  }

  /** All that one offer may lay before him. */
  private lay(o: Offer, lots: readonly Lot[], s: Standing): readonly Laid[] {
    let laid: readonly Laid[] = [{ p: s.p * (o.chance ?? 1), luck: s.luck, of: lots.map(() => 0), other: 0 }];
    for (const d of o.draws) {
      for (let t = 0; t < (d.times ?? 1); t++) {
        const after = new Ways<Laid>((l) => `${lucky(l.luck)}|${l.of.join()}|${l.other}`);
        for (const l of laid) {
          if (this.pools.has(d.pool)) this.draw(d, lots, s, l, (more) => after.add(more));
          else after.add({ ...l, other: l.other + 1 });
        }
        laid = after.all();
      }
    }
    return laid;
  }

  /** One thing drawn beside those already laid. */
  private draw(d: Draw, lots: readonly Lot[], s: Standing, l: Laid, into: (l: Laid) => void): void {
    const pool = this.plan.pools[d.pool]!;
    const left = (gone: readonly number[]): number[] => lots.map((lot, k) => Math.max(0, lot.n - l.of[k]! - (gone[k] ?? 0)) * (lot.weighs.get(d.pool) ?? 0));
    let has = left(pool.leaves === "owned" ? s.had : pool.leaves === "seen" ? s.shown : []);
    // Everything of it seen: what he has seen may come again.
    if (sum(has) <= 0 && pool.leaves === "seen") has = left([]);
    const all = sum(has);
    if (all <= 0) return into(l);
    const luckAt = this.lucks.findIndex(([k]) => k === d.luck);
    const luck = this.lucks[luckAt]?.[1];
    const rolled = d.odds === undefined ? null : rollOf(d.odds, luck, luck === undefined ? 0 : l.luck[luckAt]!);
    const ofRarity = new Map<Rarity, number>();
    lots.forEach((lot, k) => ofRarity.set(lot.rarity, (ofRarity.get(lot.rarity) ?? 0) + has[k]!));
    // A rarity rolled that the pool has none left of: anything left may come in its place.
    const none = rolled === null ? 0 : sum([...rolled].map(([r, p]) => ((ofRarity.get(r) ?? 0) > 0 ? 0 : p)));
    lots.forEach((lot, k) => {
      if (has[k]! <= 0) return;
      const p = rolled === null ? has[k]! / all : ((rolled.get(lot.rarity) ?? 0) * has[k]!) / ofRarity.get(lot.rarity)! + (none * has[k]!) / all;
      if (p > 0) into({ p: l.p * p, luck: luck === undefined ? l.luck : climbed(l.luck, luckAt, luck, lot.rarity), of: plus(l.of, k), other: l.other });
    });
  }

  /** How he may stand once he has passed an offer that did not make the thing his. */
  private leave(o: Offer, s: Standing, lots: readonly Lot[], l: Laid, next: Ways<Standing>): void {
    const stands: Standing = { ...s, p: l.p, met: s.met || l.of[MINE]! > 0, luck: l.luck, shown: this.once ? add(s.shown, l.of) : [] };
    const turns = lots.some((lot, k) => l.of[k]! > 0 && lot.sets.length > 0);
    if ((!this.owned && !turns) || o.how === "buy") return next.add(stands);
    const has = (p: number, took: readonly number[]): Standing => ({
      ...stands,
      p,
      had: this.owned ? add(s.had, took) : [],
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

/** How a thing stands in a pool, for its key: two things that stand alike in every pool are drawn alike. */
const place = (pool: string, h: HeldThing): string => `${pool}*${h.weight ?? 1}@${(h.acts ?? []).join()}${h.leans === undefined ? "" : `~${h.leans.once}*${h.leans.weight}`}`;

/**
 * The pools whose draws bear on a thing's chance: those that hold it, any other that shares a thing with one of them that
 * lets go of what it has given, for what is taken there is gone from here too, and any that holds a thing of a set one of
 * them leans on.
 */
function bearing(plan: RunPlan, id: string): ReadonlySet<string> {
  const holds = new Map(Object.entries(plan.pools).map(([k, p]) => [k, new Set(p.holds.map((h) => h.id))]));
  const out = new Set([...holds].flatMap(([k, ids]) => (ids.has(id) ? [k] : [])));
  for (const k of out) {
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

/** The chance of having met a thing after each stop of a way through the run. */
export const oddsAlong = (plan: RunPlan, route: Route, id: string): readonly Point[] => new Odds(plan, id).along(route);

/**
 * The things of a kind that no draw tells apart, together, so a page works out each group's odds once: by rarity, and by
 * what sets a thing apart within it (its pools, its weight, its acts, its sets). A thing no pool holds is in none.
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
