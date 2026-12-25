// The route chain (player-agents PAPER 5.4, build unit U3). W, the chance to win the run, is Pact × F: Pact the chance
// to get through the rest of this act, its boss included, and F the chance to win the acts after it from what leaves
// this act. The chain works Pact out exactly, over where the run stands, its HP and what the route has gained, and
// multiplies F in at the boss, so every choice on the way is scored by the W it leads to. Risk needs no rule: a harder
// fight costs a slice of Pact that depends on the HP and the fights left before a rest, against the F its relic adds.
//
// What it is given: a loss distribution for each fight it asks about (the trials of unit U2 measure them), F as a
// function of the act's end, and the measured worth of an event. What it reads: the act's map, or the lead board's
// days, from the observation and the game's public content (each kind of stop's `does`, the hidden kinds, the kinds'
// pools, the flags a walked-past case sets, the economy), never from a game's own module.

import type { CaseId, CaseTier, Economy, EconomyField, EitherDoes, Game, LeadId, LeadPay, LeadView, MapStopView, Observation, RelicId, StopDoes, StopKind } from "@yard/core";
import * as core from "@yard/core";
import { LAST_STOP, UNKNOWN_STOP, actionKey, caseDef, kindPools, leadDef, mulBps } from "@yard/core";

// ---------------------------------------------------------------------------
// What a fight costs

/** One fight's end as a trial played it from full HP: the HP it cost, or the fight lost. */
export type FightEnd = number | "lost";

declare const LOSS: unique symbol;

/**
 * What a fight costs wherever it is entered: `lost`, the chance it is lost; `costs`, each HP cost with its chance,
 * cheapest first. Made only by `lossDist`, so the chances sum to 1.
 */
export type LossDist = { readonly lost: number; readonly costs: readonly (readonly [hp: number, p: number])[]; readonly [LOSS]: true };

/** The distribution of a fight's cost from its trials, each as likely. */
export function lossDist(ends: readonly FightEnd[]): LossDist {
  if (ends.length === 0) throw new Error("a fight's cost needs at least one trial");
  const counts = new Map<number, number>();
  let lost = 0;
  for (const e of ends) {
    if (e === "lost") lost += 1;
    else {
      const hp = Math.max(0, Math.round(e));
      counts.set(hp, (counts.get(hp) ?? 0) + 1);
    }
  }
  const costs = [...counts].sort(([a], [b]) => a - b).map(([hp, k]) => [hp, k / ends.length] as const);
  return { lost: lost / ends.length, costs } as unknown as LossDist;
}

// ---------------------------------------------------------------------------
// What a route gains, and the act's end

/** What the rest of the act gives on the way to its boss: relics, card choices (an elite's take is one), Studies, shop visits, gold. */
export type Gains = { readonly relics: number; readonly cards: number; readonly studies: number; readonly shops: number; readonly gold: number };

export const NO_GAINS: Gains = { relics: 0, cards: 0, studies: 0, shops: 0, gold: 0 };

/** What a fight won or a prize stop pays. */
export type Pay = Pick<Gains, "relics" | "cards" | "gold">;

/** The act as the run leaves it: the HP after its boss, and what the way to the boss gained. */
export type Leave = { readonly hp: number; readonly gains: Gains };

/** A stop walked past whose case sets a flag a later fight may read (content `MapRules.passed`): its kind, and its case where the map names it. */
export type Passed = { readonly kind: StopKind; readonly case?: CaseId };

/**
 * A fight the chain asks the cost of. On the way: its tier, the map's kind of stop (on the lead board "lead", "street"
 * or "late"), and its case where the screen names it, else any of the kind's pool. The boss: with the flagged stops the
 * route walks past from here.
 */
export type FightAt =
  | { readonly tier: "normal" | "elite"; readonly kind: string; readonly case?: CaseId }
  | { readonly tier: "boss"; readonly passed: readonly Passed[] };

type WayFight = Extract<FightAt, { readonly tier: "normal" | "elite" }>;

// ---------------------------------------------------------------------------
// The act ahead as a walk

export type Step =
  | { readonly t: "fight"; readonly fight: WayFight; readonly pays: Pay }
  | { readonly t: "rest" | "study" | "fence" | "pass" }
  | { readonly t: "prize"; readonly pays: Pay }
  | { readonly t: "event"; readonly kind: string };

/** One way on from a choice: its key (a legal action's, at the walk's start), what it does, the flagged stops it walks past, where it leads. */
export type Way = { readonly key: string; readonly step: Step; readonly passes?: readonly Passed[]; readonly then: Walk };

/**
 * The act ahead: a choice, where the chain takes the best way; a chance, weighed as public information weighs it; the
 * boss. A choice's or a chance's id names its place, so a place two roads reach is worked out once.
 */
export type Walk =
  | { readonly t: "choose"; readonly id: string; readonly ways: readonly Way[] }
  | { readonly t: "chance"; readonly id: string; readonly of: readonly { readonly p: number; readonly walk: Walk }[] }
  | { readonly t: "boss" };

export type Choice = Extract<Walk, { readonly t: "choose" }>;

const BOSS: Walk = { t: "boss" };
const PASS: Step = { t: "pass" };

/** Where the walk is: HP, what the route has gained since the chain started, and the flagged stops it has walked past. */
export type Along = { readonly hp: number; readonly gains: Gains; readonly passed: readonly Passed[] };

export const startAt = (hp: number): Along => ({ hp, gains: NO_GAINS, passed: [] });

// ---------------------------------------------------------------------------
// The chain

export type ChainInputs = {
  readonly maxHp: number;
  /** The HP a rest heals, at most. */
  readonly restHeal: number;
  /** The HP a won fight heals as it closes (content `healAfterCase`). */
  readonly healAfterFight: number;
  readonly loss: (fight: FightAt) => LossDist;
  /** F: the chance to win the run from the act's end; 1 after the last act. */
  readonly after: (leave: Leave) => number;
  /** The mean change in W a stop of this kind that holds an event makes, as measured; 0 until measured. */
  readonly eventWorth?: (kind: string) => number;
};

export type Priced = { readonly way: Way; readonly w: number };

export type RouteChain = {
  readonly value: (walk: Walk, at: Along) => number;
  /** Each way of a choice with its W, in the choice's order. */
  readonly ways: (choice: Choice, at: Along) => readonly Priced[];
  /** The way the chain takes: the highest W, the first listed on a tie. */
  readonly best: (choice: Choice, at: Along) => Priced;
  /** HP's slope: the change in W for one HP more, read across the HP on both sides where there are two. */
  readonly slope: (walk: Walk, at: Along) => number;
};

const passedKey = (passed: readonly Passed[]): string => passed.map((p) => `${p.kind}:${p.case ?? ""}`).join(",");

const fightKey = (f: FightAt): string => (f.tier === "boss" ? `boss|${passedKey(f.passed)}` : `${f.tier}|${f.kind}|${f.case ?? ""}`);

const alongKey = (at: Along): string => {
  const g = at.gains;
  return `${at.hp}|${g.relics},${g.cards},${g.studies},${g.shops},${g.gold}|${passedKey(at.passed)}`;
};

/** Walked-past stops in one order, so two routes that passed the same stops meet as one state. */
const joinPassed = (a: readonly Passed[], b: readonly Passed[]): readonly Passed[] =>
  b.length === 0 ? a : [...a, ...b].sort((x, y) => passedKey([x]).localeCompare(passedKey([y])));

const plus = (g: Gains, p: Pay): Gains => ({ ...g, relics: g.relics + p.relics, cards: g.cards + p.cards, gold: g.gold + p.gold });

export function routeChain(inputs: ChainInputs): RouteChain {
  const memo = new Map<string, number>();
  const losses = new Map<string, LossDist>();
  const lossOf = (f: FightAt): LossDist => {
    const key = fightKey(f);
    let d = losses.get(key);
    if (d === undefined) losses.set(key, (d = inputs.loss(f)));
    return d;
  };
  /** A fight entered at `hp`: each cost it survives, times what follows at the HP it leaves. A cost at or above the HP is a death, worth 0. */
  const survive = (dist: LossDist, hp: number, then: (left: number) => number): number => {
    let w = 0;
    for (const [cost, p] of dist.costs) {
      if (cost >= hp) break;
      w += p * then(Math.min(inputs.maxHp, hp - cost + inputs.healAfterFight));
    }
    return w;
  };

  const value = (walk: Walk, at: Along): number => {
    if (walk.t === "boss") return survive(lossOf({ tier: "boss", passed: at.passed }), at.hp, (hp) => inputs.after({ hp, gains: at.gains }));
    const key = `${walk.id}|${alongKey(at)}`;
    const known = memo.get(key);
    if (known !== undefined) return known;
    const w = walk.t === "chance" ? walk.of.reduce((t, b) => t + b.p * value(b.walk, at), 0) : best(walk, at).w;
    memo.set(key, w);
    return w;
  };

  const wayValue = (way: Way, from: Along): number => {
    const at = way.passes === undefined ? from : { ...from, passed: joinPassed(from.passed, way.passes) };
    const s = way.step;
    switch (s.t) {
      case "fight":
        return survive(lossOf(s.fight), at.hp, (hp) => value(way.then, { ...at, hp, gains: plus(at.gains, s.pays) }));
      case "rest":
        return value(way.then, { ...at, hp: Math.min(inputs.maxHp, at.hp + inputs.restHeal) });
      case "study":
        return value(way.then, { ...at, gains: { ...at.gains, studies: at.gains.studies + 1 } });
      case "fence":
        return value(way.then, { ...at, gains: { ...at.gains, shops: at.gains.shops + 1 } });
      case "prize":
        return value(way.then, { ...at, gains: plus(at.gains, s.pays) });
      case "event":
        return (inputs.eventWorth?.(s.kind) ?? 0) + value(way.then, at);
      case "pass":
        return value(way.then, at);
    }
  };

  const ways = (choice: Choice, at: Along): Priced[] => choice.ways.map((way) => ({ way, w: wayValue(way, at) }));

  const best = (choice: Choice, at: Along): Priced => {
    const all = ways(choice, at);
    if (all.length === 0) throw new Error(`the route chain met a place with no way on (${choice.id})`);
    return all.reduce((a, b) => (b.w > a.w ? b : a));
  };

  const slope = (walk: Walk, at: Along): number => {
    const up = Math.min(inputs.maxHp, at.hp + 1);
    const down = Math.max(1, at.hp - 1);
    return up === down ? 0 : (value(walk, { ...at, hp: up }) - value(walk, { ...at, hp: down })) / (up - down);
  };

  return { value, ways, best, slope };
}

// ---------------------------------------------------------------------------
// Reading the run

/** What a won fight of an act heals. An engine from before an act could state its own (23 December 2026) lacks the name, and there every act heals the economy's. */
const fightHeal: typeof core.fightHeal = (core as { readonly fightHeal?: typeof core.fightHeal }).fightHeal ?? ((content) => content.economy.healAfterCase);

/** The share of max HP a Rest heals on a setting. An engine from before Hard could have its own (25 December 2026) lacks the name, and there both settings' is the economy's. */
const restOn: typeof core.restOn = (core as { readonly restOn?: typeof core.restOn }).restOn ?? ((eco) => eco.restHeal);

/** What a Rest heals of max HP at most, with these relics. */
export const restOf = (game: Game, relics: readonly string[], difficulty: Observation["run"]["difficulty"], maxHp: number): number =>
  mulBps(maxHp, withRelics(game, relics, "restHeal", restOn(game.content.economy, difficulty)));

/** The economy's numbers the chain reads, for the run the observation shows. */
export function chainEconomy(game: Game, obs: Observation): Pick<ChainInputs, "maxHp" | "restHeal" | "healAfterFight"> {
  const relics = obs.run.relics.map((r) => r.relic);
  return { maxHp: obs.run.maxHp, restHeal: restOf(game, relics, obs.run.difficulty, obs.run.maxHp), healAfterFight: withRelics(game, relics, "healAfterCase", fightHeal(game.content, obs.run.act)[obs.run.difficulty]) };
}

/** An economy number with the owned relics' changes, as core's `adjusted` reads them off the run state the observation does not carry. */
function withRelics(game: Game, relics: readonly string[], field: EconomyField, base: number): number {
  let value = base;
  let set: number | null = null;
  for (const r of relics)
    for (const s of game.content.relics[r as RelicId]?.passives.statics ?? []) {
      if (s.mod !== "economy" || s.field !== field) continue;
      value += s.delta ?? 0;
      if (s.set !== undefined) set = s.set;
    }
  return Math.max(0, set ?? value);
}

const payOf = (p: LeadPay): Pay => ({ relics: p.relic ? 1 : 0, cards: (p.card ? 1 : 0) + p.takes.length, gold: p.gold });

/** A tier's gold, the middle of its range. This file is laid over builds whose core has no ranges yet: there it is one number. */
function tierGold(eco: Economy, tier: "normal" | "elite"): number {
  const { goldRange, goldMid }: Partial<Pick<typeof core, "goldRange" | "goldMid">> = core;
  if (goldRange === undefined || goldMid === undefined) return eco.gold[tier] as number;
  const { lo, hi } = goldRange(eco, tier);
  return goldMid({ min: lo, max: hi });
}

/** What a won fight of a tier pays where the screen does not say (a hidden stop, a later day's lead): its gold's middle, a card, an elite's relic. */
function tierPay(game: Game, tier: "normal" | "elite"): Pay {
  const eco = game.content.economy;
  return { relics: tier === "elite" && eco.eliteRelicOffer > 0 ? 1 : 0, cards: 1, gold: tierGold(eco, tier) };
}

const wayTier = (tier: CaseTier): "normal" | "elite" => (tier === "normal" ? "normal" : "elite");

/**
 * The act's map ahead as a walk, from where the run stands along its paths to the boss. A stop hidden on purpose is a
 * chance over the content's hidden kinds by their weights; a fight is its kind's (and its case's where the map names
 * it); going to a stop walks past the rest of its row, and a stop there whose case may set a flag is carried to the
 * boss. Standing on a stop of one thing or another whose choice is on the screen, the walk starts with that choice;
 * else with the stops the run may go to. Null for a run with no map.
 */
export function mapWalk(game: Game, obs: Observation): Walk | null {
  const map = obs.run.map;
  const rules = game.content.map;
  if (map === undefined || rules === undefined) return null;
  const byId = new Map(map.stops.map((s) => [s.id, s]));
  const onFrom = new Map<string, string[]>();
  for (const [a, b] of map.paths) onFrom.set(a, [...(onFrom.get(a) ?? []), b]);
  const pools = kindPools(game, obs.run.act, rules);
  const hidden = Object.entries(rules.kinds).filter(([, d]) => d.hidden === true);
  const stop = (id: string): MapStopView => {
    const s = byId.get(id);
    if (s === undefined) throw new Error(`the map has no stop ${id}`);
    return s;
  };
  const named = (kind: StopKind, name: string | undefined): CaseId | undefined =>
    name === undefined ? undefined : (pools.get(kind) ?? []).find((c) => caseDef(game.content, c).name === name);

  const flagged = (o: MapStopView): Passed | null => {
    const passed = rules.passed;
    if (passed === undefined) return null;
    for (const kind of o.kind === UNKNOWN_STOP ? hidden.map(([k]) => k) : [o.kind]) {
      const d = rules.kinds[kind];
      // A stop dealt after the map is made has no case of the map's own when walked past, so it sets nothing.
      if (d === undefined || d.does.does !== "fight" || d.dealt !== undefined) continue;
      const kase = named(kind, o.name);
      if (kase !== undefined) {
        if (passed[kase] !== undefined) return { kind, case: kase };
      } else if ((pools.get(kind) ?? []).some((c) => passed[c] !== undefined)) return { kind };
    }
    return null;
  };
  const passes = (t: MapStopView): Passed[] =>
    map.stops.flatMap((o) => {
      if (o.row !== t.row || o.id === t.id || o.been !== undefined) return [];
      const p = flagged(o);
      return p === null ? [] : [p];
    });

  const stepOf = (kind: StopKind, does: Exclude<StopDoes, { readonly does: "either" }>, shown: MapStopView | null): Step => {
    switch (does.does) {
      case "fight": {
        const kase = named(kind, shown?.name);
        return { t: "fight", fight: { tier: does.tier, kind, ...(kase === undefined ? {} : { case: kase }) }, pays: shown?.pays === undefined ? tierPay(game, does.tier) : payOf(shown.pays) };
      }
      case "prize":
        // One of the things it holds counts as a card: the best of them is worth no less.
        return { t: "prize", pays: shown?.pays === undefined || does.oneOf !== undefined ? { relics: (does.relics ?? 0) > 0 ? 1 : 0, cards: does.card !== undefined || does.cards !== undefined || does.oneOf !== undefined ? 1 : 0, gold: does.gold ?? 0 } : payOf(shown.pays) };
      // A module's act at the stop (core `StopDoes` mech; Last Train's Pick-up and Offer) is, as an event is, the game's own there.
      case "mech":
      case "event":
        return { t: "event", kind };
      default:
        return { t: does.does };
    }
  };

  const places = new Map<string, Walk>();
  /** Standing on `s` with what it does done: the ways on from it. */
  const after = (s: MapStopView): Walk => {
    if (s.kind === LAST_STOP) return BOSS;
    let w = places.get(s.id);
    if (w === undefined) places.set(s.id, (w = { t: "choose", id: s.id, ways: (onFrom.get(s.id) ?? []).map((id) => wayTo(stop(id))) }));
    return w;
  };
  const either = (s: MapStopView, of: readonly EitherDoes[], id: string): Choice => ({
    t: "choose",
    id,
    ways: of.map((what): Way => ({ key: actionKey({ t: "offDuty", what }), step: { t: what }, then: after(s) })),
  });
  /** What a stop of `kind` does once the run stands on it, before going on. */
  const asKind = (s: MapStopView, kind: StopKind, id: string, shown: MapStopView | null): Walk => {
    const d = rules.kinds[kind];
    if (d === undefined) throw new Error(`${s.id} is of no kind the game names (${kind})`);
    if (d.does.does === "either") return either(s, d.does.of, id);
    return { t: "choose", id, ways: [{ key: kind, step: stepOf(kind, d.does, shown), then: after(s) }] };
  };
  const wayTo = (t: MapStopView): Way => {
    const pass = passes(t);
    const way = { key: actionKey({ t: "travel", stop: t.id }), step: PASS, ...(pass.length === 0 ? {} : { passes: pass }) };
    if (t.kind === LAST_STOP) return { ...way, then: BOSS };
    if (t.kind !== UNKNOWN_STOP) {
      const d = rules.kinds[t.kind];
      if (d !== undefined && d.does.does !== "either") return { ...way, step: stepOf(t.kind, d.does, t), then: after(t) };
      return { ...way, then: asKind(t, t.kind, `${t.id}/${t.kind}`, t) };
    }
    if (hidden.length === 0) throw new Error(`${t.id} is hidden, and the game hides no kind of stop`);
    const weights = hidden.map(([, d]) => d.weight);
    const total = weights.reduce((a, b) => a + b, 0);
    const of = hidden.map(([k], i) => ({ p: total > 0 ? weights[i]! / total : 1 / hidden.length, walk: asKind(t, k, `${t.id}?${k}`, null) }));
    return { ...way, then: { t: "chance", id: `${t.id}?`, of } };
  };

  const here = map.at === null ? null : stop(map.at);
  if (here === null) return { t: "choose", id: "start", ways: map.next.map((id) => wayTo(stop(id))) };
  const d = rules.kinds[here.kind];
  if (d?.does.does === "either" && obs.legal.some((l) => l.action.t === "offDuty")) return either(here, d.does.of, `${here.id}/${here.kind}`);
  return after(here);
}

/** What the lead board's later days are taken to offer beyond the leads open today (PAPER 5.4): a plain lead always, and a harder lead on this share of days, as the agent has met them. */
export type BoardMenu = { readonly hardShare: number };

/** A lead open today that a later day may still follow: a harder one, or one that must be followed by its last day. */
type Kept = { readonly lead: LeadId; readonly bit: number; readonly by: number; readonly must: boolean; readonly routes: readonly { readonly key: string; readonly step: Step }[] };

/**
 * The lead board's days left in the act as a walk (PAPER 5.4, Harrow's board): today's legal actions as the screen
 * lists them; each later day a plain lead, a harder lead at `menu.hardShare`, the days off the rules still allow, and
 * the harder or must-follow leads open today until their last day (a must-follow lead is the day's one way on its
 * last day); the late case on its day; then the boss. A module's act between fights is not priced. Null off the board,
 * or where no action of today is one the chain prices.
 */
export function boardWalk(game: Game, obs: Observation, menu: BoardMenu): Walk | null {
  const s = obs.screen;
  if (s.view !== "board" || s.ahead === undefined) return null;
  const eco = game.content.economy;
  const today = obs.run.day;
  const bossDay = s.ahead.lastDay;
  const late = s.ahead.days.find((d) => d.kind === "late")?.case;
  const lateDay = late === undefined ? null : bossDay - 1;
  const afterLead = eco.offDutyWhen === "afterLead";

  const fightOf = (lead: LeadId, route: 0 | 1 | null, view: Pick<LeadView, "pays" | "routePays">): Step => {
    const def = leadDef(game.content, lead);
    const kase = def.target.kind === "case" ? def.target.case : def.target.routes[route ?? 0]!.case;
    // A route with ways of its own pays its first, as a lead with one case does: all the way down. An older build has one list for both routes.
    const pay = view.routePays?.[route ?? 0]?.[0] ?? view.pays[route ?? 0] ?? view.pays[0];
    const tier = wayTier(caseDef(game.content, kase).tier);
    return { t: "fight", fight: { tier, kind: "lead", case: kase }, pays: pay === undefined ? tierPay(game, tier) : payOf(pay) };
  };
  const routesOf = (lead: LeadId): (0 | 1 | null)[] => {
    const today = obs.legal.flatMap((l) => (l.action.t === "follow" && l.action.lead === lead ? [l.action.route] : []));
    if (today.length > 0) return today;
    const def = leadDef(game.content, lead);
    return def.target.kind === "case" ? [null] : [0, 1];
  };
  const kept: Kept[] = s.leads
    .filter((l) => l.harder === true || l.goesCold.cold === "never")
    .map((l, bit) => ({
      lead: l.lead,
      bit,
      by: l.pushedOutNext ? today : l.lastDay,
      must: l.goesCold.cold === "never",
      routes: routesOf(l.lead).map((route) => ({ key: actionKey({ t: "follow", lead: l.lead, route }), step: fightOf(l.lead, route, l) })),
    }));
  const keptBit = (lead: LeadId): number => {
    const k = kept.find((x) => x.lead === lead);
    return k === undefined ? 0 : 1 << k.bit;
  };
  const plain: Step = { t: "fight", fight: { tier: "normal", kind: "lead" }, pays: tierPay(game, "normal") };
  const hard: Step = { t: "fight", fight: { tier: "elite", kind: "lead" }, pays: tierPay(game, "elite") };

  const days = new Map<string, Walk>();
  /** The start of `day` with `off` days off left, whether yesterday was one, and the kept leads followed. */
  const dayAt = (day: number, off: number, yesterday: boolean, taken: number): Walk => {
    if (day >= bossDay) return BOSS;
    const id = `d${day}o${off}y${yesterday ? 1 : 0}t${taken}`;
    const known = days.get(id);
    if (known !== undefined) return known;
    const onFight = (bit: number): Walk => dayAt(day + 1, off, false, taken | bit);
    let walk: Walk;
    if (day === lateDay && late !== undefined) {
      const tier = wayTier(caseDef(game.content, late).tier);
      walk = { t: "choose", id, ways: [{ key: "late", step: { t: "fight", fight: { tier, kind: "late", case: late }, pays: tierPay(game, tier) }, then: onFight(0) }] };
    } else {
      const open = kept.filter((k) => (taken & (1 << k.bit)) === 0 && k.by >= day);
      const follow = (k: Kept): Way[] => k.routes.map((r) => ({ ...r, then: onFight(1 << k.bit) }));
      const due = open.filter((k) => k.must && k.by === day);
      const offs: Way[] = off > 0 && !(afterLead && yesterday) ? (["rest", "study", "fence"] as const).map((what) => ({ key: `offDuty:${what}`, step: { t: what }, then: dayAt(day + 1, off - 1, true, taken) })) : [];
      const ways: Way[] = due.length > 0 ? due.flatMap(follow) : [...open.flatMap(follow), { key: "plain", step: plain, then: onFight(0) }, ...offs];
      const withHard: Way[] = [...ways, { key: "hard", step: hard, then: onFight(0) }];
      const p = menu.hardShare;
      walk =
        due.length > 0 || p <= 0
          ? { t: "choose", id, ways }
          : p >= 1
            ? { t: "choose", id, ways: withHard }
            : { t: "chance", id, of: [{ p, walk: { t: "choose", id: `${id}+hard`, ways: withHard } }, { p: 1 - p, walk: { t: "choose", id: `${id}-hard`, ways } }] };
    }
    days.set(id, walk);
    return walk;
  };

  const off = s.offDutyLeft;
  // Rule 109's other bar, no day off before a lead is followed this act, is not on the screen. Today's legal actions
  // hold it, and following any lead today lifts it for the days after; a day that walks the beat is taken to lift it too.
  const ways = obs.legal.flatMap((l): Way[] => {
    const a = l.action;
    switch (a.t) {
      case "follow": {
        const view = s.leads.find((x) => x.lead === a.lead);
        return view === undefined ? [] : [{ key: l.key, step: fightOf(a.lead, a.route, view), then: dayAt(today + 1, off, false, keptBit(a.lead)) }];
      }
      case "offDuty":
        return [{ key: l.key, step: { t: a.what }, then: dayAt(today + 1, off - 1, true, 0) }];
      case "walkBeat":
        return [{ key: l.key, step: { t: "fight", fight: { tier: "normal", kind: "street" }, pays: tierPay(game, "normal") }, then: dayAt(today + 1, off, false, 0) }];
      default:
        return [];
    }
  });
  return ways.length === 0 ? null : { t: "choose", id: "today", ways };
}
