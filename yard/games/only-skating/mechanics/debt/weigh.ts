// The weighing (LN345, LN322, LN323): what a blessing is worth against its debt, in health a fight, from the module's
// own terms, and the rule that makes `DebtTuning.weigh.fightCost`. The run policy's `leave.worth` and the menu's order
// read it (hub.ts); `value` prices the debts and blessings held by the same terms (value.ts); promise 24's test plays
// the run policy and the lookahead. Unit `debt-hub`.
//
// A blessing is weighed over the fights ahead of her, in order: the rest of this act read from its map, then each later
// act's road as its map rules lay it (`roadAhead`). Each fight costs what the table says it costs (`fightCost`), and a
// blessing that works in a fight saves its share of that cost (`shareOf`, from its own numbers: `UNIT_SHARE`).
//
// The blessing works at once, so its worth is its share of every fight ahead. Its debt is this act's alone (daemons.md): she
// goes into his fight on the road, or round it and meets him beside the act's boss, one size bigger. Each costs what `weigh.him` and
// `weigh.gate` say, less where the line her deck makes holds the trick that sends him home (`featChance`, a line holding
// `weigh.reach` times an average hand's), and she takes the cheaper of the two. His marks cost her where she
// can't go round them (`MET`). In the last act it costs what the Block does that Her Highness wears for it (`weigh.last`).
//
// The answer is health a fight: worth less cost over the run, over the fights ahead. A blessing is taken when it is
// above `weigh.margin`.
//
// **The rule that makes `fightCost`** (LN345): the health a fight of that act and tier takes from the measuring player
// (the ladder's search rung, on the run policy) over dev seeds of the built game, a lost fight counted at all the health
// it had as it began. `fightCostTable` is that rule over a list of fights played. The tuning's numbers are the
// architect's draft until the acts are levelled on the reference player (LN640), when T5 reads the table again.

import type { Game, MapRules, MapState, MapStop, RunState, StopCost, StopId, StopKind } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, cardDef, deckCards, mapRulesOf, rowOf, spacingOf, stopAt } from "../../../../packages/core/src/index.ts";
import { cardLineOf, symbolsAt } from "../line/data.ts";
import type { Bar, BarRead, BlessingId, Debt, DebtRun, DebtTuning, Kind, PerAct, Road, Size } from "../types.ts";
import { KINDS, emptyBar } from "../types.ts";
import { blessingDef, blessingNumbers } from "./blessings.ts";
import { sizeAt, timesAt } from "./daemons.ts";
import { giftPrice } from "./price.ts";
import { LAST_GATE, hisStops } from "./road.ts";
import { debtTuning } from "./tuning.ts";

// ---- the road ahead --------------------------------------------------------------------------------------------------

export type Tier = "plain" | "hard" | "boss";
type ActKey = "1" | "2" | "3" | "4";

/** The act's row of `weigh.fightCost`; an act past the fourth reads the fourth. */
export function actKey(act: number): ActKey {
  return String(Math.min(4, Math.max(1, Math.floor(act)))) as ActKey;
}

/** One stretch of fights ahead: its act and tier, and how many fights it is likely to be (a share of a row counts its share). */
export type FightsAhead = { readonly act: number; readonly tier: Tier; readonly n: number };

/** Whether a stop of this kind is a fight, and of which tier, or null. */
function tierOf(rules: MapRules, kind: StopKind): "plain" | "hard" | null {
  const d = rules.kinds[kind]?.does;
  if (d?.does !== "fight") return null;
  return d.tier === "elite" ? "hard" : "plain";
}

/** The rows ahead of the stop the run stands on in this act's map, each row's fights as their share of its stops a road reaches. */
function mapAhead(rules: MapRules, map: MapState, act: number): FightsAhead[] {
  const here = stopAt(map);
  if (here?.kind === LAST_STOP) return [];
  const byId = new Map(map.stops.map((s) => [s.id, s]));
  let row: MapStop[] = here === null ? rowOf(map, 0) : here.to.flatMap((id) => byId.get(id) ?? []);
  const out: FightsAhead[] = [];
  while (row.length > 0 && row.every((s) => s.kind !== LAST_STOP)) {
    const tiers = row.map((s) => tierOf(rules, s.kind));
    for (const tier of ["plain", "hard"] as const) {
      const n = tiers.filter((t) => t === tier).length / row.length;
      if (n > 0) out.push({ act, tier, n });
    }
    row = [...new Set(row.flatMap((s) => s.to))].flatMap((id) => byId.get(id) ?? []);
  }
  out.push({ act, tier: "boss", n: 1 });
  return out;
}

/**
 * A whole act's road as its map rules lay it, for an act she has not reached: each row's kinds by weight among those its
 * spacing lets stand there (core `spacingOf`: a row `through` one kind holds it, the first row its `first` kinds, the
 * row before the boss its `beforeLast`), each fight as its share. The fourth act has no page: a Rest and the Last Park
 * (2.10).
 */
function rulesAhead(rules: MapRules | null, act: number): FightsAhead[] {
  if (act >= 4 || rules === null) return [{ act, tier: "boss", n: 1 }];
  const out: FightsAhead[] = [];
  const s = spacingOf(rules);
  const kinds = Object.keys(rules.kinds) as StopKind[];
  for (let r = 0; r < rules.rows; r++) {
    const through = s.through[r];
    const here = through !== undefined ? [through] : r === 0 ? s.first : r === rules.rows - 1 && s.beforeLast.length > 0 ? s.beforeLast : kinds.filter((k) => (s.from[k] ?? 0) <= r && rules.kinds[k]!.weight > 0);
    if (here.length === 0) continue;
    const weights = here.map((k) => Math.max(0, rules.kinds[k]?.weight ?? 0));
    const all = weights.reduce((a, w) => a + w, 0);
    const share = (i: number) => (all > 0 ? weights[i]! / all : 1 / here.length);
    for (const tier of ["plain", "hard"] as const) {
      const n = here.reduce((a, k, i) => a + (tierOf(rules, k) === tier ? share(i) : 0), 0);
      if (n > 0) out.push({ act, tier, n });
    }
  }
  out.push({ act, tier: "boss", n: 1 });
  return out;
}

/** Every fight ahead of her in the run, in order: the rest of this act from its map (its whole road before she sets out), then each later act's. */
export function roadAhead(game: Game, run: RunState): readonly FightsAhead[] {
  const rules = mapRulesOf(game);
  const map = run.map;
  const now = rules !== null && map !== undefined && map.act === run.act ? mapAhead(rules, map, run.act) : rulesAhead(rules, run.act);
  const later = game.content.acts.filter((a) => a.act > run.act).flatMap((a) => rulesAhead(rules, a.act));
  return [...now, ...later];
}

/** What a fight of that act and tier is expected to cost her, in health (`weigh.fightCost`). */
export const fightCostOf = (t: DebtTuning, act: number, tier: Tier): number => t.weigh.fightCost[actKey(act)][tier];

/** One fight as played, for `fightCostTable`: its act and tier, the health she began it with, what it took, and whether she lost it. */
export type FightPlayed = { readonly act: number; readonly tier: Tier; readonly hpBefore: number; readonly hpLost: number; readonly lost: boolean };

/** LN345's rule: each act's and tier's mean health taken, a lost fight counted at all the health it began with; null where none was played. */
export function fightCostTable(fights: readonly FightPlayed[]): Readonly<Record<ActKey, Readonly<Record<Tier, number | null>>>> {
  const out = {} as Record<ActKey, Record<Tier, number | null>>;
  for (const a of ["1", "2", "3", "4"] as const) {
    out[a] = { plain: null, hard: null, boss: null };
    for (const tier of ["plain", "hard", "boss"] as const) {
      const xs = fights.filter((f) => actKey(f.act) === a && f.tier === tier);
      if (xs.length > 0) out[a][tier] = xs.reduce((s, f) => s + (f.lost ? f.hpBefore : f.hpLost), 0) / xs.length;
    }
  }
  return out;
}

// ---- the feat ------------------------------------------------------------------------------------------------------------

/** The symbols of each kind one card of her deck prints, on average, at its tier (a card with no line data prints none). */
export function symbolsPerCard(game: Game, run: RunState): Bar {
  const cards = deckCards(run);
  const sum = emptyBar();
  for (const c of cards) {
    const line = cardLineOf(game, cardDef(game.content, c.card));
    if (line === null) continue;
    const bar = symbolsAt(line, c.tier);
    for (const k of KINDS) sum[k] += bar[k];
  }
  const n = Math.max(1, cards.length);
  for (const k of KINDS) sum[k] /= n;
  return sum;
}

/** P(X >= n) for X Poisson with mean `mu`. */
function atLeast(mu: number, n: number): number {
  if (n <= 0) return 1;
  if (mu <= 0) return 0;
  let term = Math.exp(-mu);
  let below = term;
  for (let i = 1; i < n; i++) {
    term *= mu / i;
    below += term;
  }
  return Math.max(0, Math.min(1, 1 - below));
}

/** The chance that at least `m` of these chances come up, each on its own. */
function atLeastOf(ps: readonly number[], m: number): number {
  // Over the subsets: few enough (four kinds) to count whole.
  let total = 0;
  const n = ps.length;
  for (let mask = 0; mask < 1 << n; mask++) {
    let bits = 0;
    let p = 1;
    for (let i = 0; i < n; i++) {
      if (mask & (1 << i)) {
        bits++;
        p *= ps[i]!;
      } else p *= 1 - ps[i]!;
    }
    if (bits >= m) total += p;
  }
  return total;
}

/**
 * The chance one line holds the feat that sends one of this god's home, by his rank (2.6), each kind on the bar counted as a
 * Poisson draw of `mu` symbols. The god's own kind leads it: an Ultimate of it or a Hat Trick with it for a small one,
 * a 4x4 led by it for the middle one, the Groove for the great one.
 */
export function featChance(size: Size, god: Kind, mu: BarRead): number {
  const p1 = (k: Kind) => atLeast(mu[k], 1);
  const p4 = (k: Kind) => atLeast(mu[k], 4);
  const others = KINDS.filter((x) => x !== god);
  if (size === "great") return KINDS.reduce((p, k) => p * p4(k), 1);
  if (size === "middle") return p4(god) * others.reduce((p, x) => p * p1(x), 1);
  return 1 - (1 - p4(god)) * (1 - p1(god) * atLeastOf(others.map(p1), 2));
}

// ---- what a blessing saves ---------------------------------------------------------------------------------------------

/**
 * What one unit of each of a blessing's numbers saves of a fight's cost while it works, by blessing and number: a share
 * of the fight, so a blessing is worth more where fights cost more. Read with its numbers (`blessingNumbers`), so a
 * tuning that moves a number moves its worth. The units are the chassis's: an energy or a card a turn over a fight of
 * about two turns, Block that meets a hit, a share of damage that ends a fight sooner; a cost a blessing carries (Blood
 * In's health) is a negative share. Numbers no entry names are worth nothing here (Again's `times`: its worth is one
 * more symbol a turn, `again.base`).
 */
const UNIT_SHARE: Readonly<Partial<Record<BlessingId, Readonly<Record<string, number>>>>> = {
  // The Carver's.
  frenzy: { energy: 0.25 },
  edge: { spins: 0.15 },
  bloodIn: { share: 0.6, hp: -0.1 },
  // The Scab's.
  callus: { block: 0.05 },
  overgrowth: { block: 0.03 },
  regrowth: { heal: 0.03 },
  // The Kick's.
  more: { cards: 0.15 },
  again: { base: 0.1 },
  afterglow: { saves: 0.05, energy: 0.12 },
  // The Catch's.
  foresight: { grip: 0.12, block: 0.05 },
  loophole: { late: 0.05, daemons: 0.05 },
  upTheSleeve: { less: 0.2 },
};

/** A blessing's share of each fight's cost it saves while it works, never under 0 nor over 1. */
export function shareOf(id: BlessingId, t: DebtTuning): number {
  const n: Readonly<Record<string, number>> = { base: 1, ...blessingNumbers(id, t) };
  const unit = UNIT_SHARE[id] ?? {};
  const s = Object.entries(unit).reduce((a, [k, per]) => a + per * (n[k] ?? 0), 0);
  return Math.max(0, Math.min(1, s));
}

/** What a blessing gives once, as she takes it, in health: Regrowth's most health. */
export const onceOf = (id: BlessingId, t: DebtTuning): number => (id === "regrowth" ? (blessingNumbers(id, t)["maxHp"] ?? 0) : 0);

// ---- what a debt costs --------------------------------------------------------------------------------------------------

/** What of his marks' cost she pays: most of them she goes round. */
const MET = 0.4;
/** What of his cost is left where her line sends him home the first time she could: he has stood there for a turn by then. */
const STOOD = 0.5;
const per = (n: PerAct, act: number): number => n[Math.min(3, Math.max(1, act)) - 1]!;

/** What a debt costs where it is met, his trick reckoned in: `road`, his own fight; `gate`, the act's boss with him beside; `mark`, a fight under his mark. */
function metAt(t: DebtTuning, debt: { readonly god: Kind; readonly act: number; readonly held?: number }, mu: BarRead): { readonly road: number; readonly gate: number; readonly mark: number } {
  const less = (where: "road" | "gate"): number => 1 - STOOD * featChance(sizeAt(debt.act, where), debt.god, mu);
  const times = timesAt(t, debt.held);
  return { road: per(t.weigh.him, debt.act) * times * less("road"), gate: per(t.weigh.gate, debt.act) * times * less("gate"), mark: per(t.weigh.mark, debt.act) };
}

/** What a debt still costs her, by what of its road lies ahead: his own fight or the boss with him beside, the cheaper of the two, and his marks. */
export function debtCost(t: DebtTuning, debt: { readonly god: Kind; readonly act: number; readonly road: Road; readonly held?: number }, mu: BarRead): number {
  if (debt.act > LAST_GATE) return t.weigh.last * timesAt(t, debt.held);
  const { road, gate, mark } = metAt(t, debt, mu);
  return (debt.road.his === null ? gate : Math.min(road, gate)) + MET * debt.road.marks.length * mark;
}

/** What each stop ahead costs her for the debts she owes, and what beating him there spares her at the boss: what the sim's players weigh a road by (core `run.costs`). */
export function stopCosts(game: Game, r: DebtRun, run: RunState): ReadonlyMap<StopId, StopCost> {
  const his = hisStops(run, r);
  if (his.size === 0) return new Map();
  const t = debtTuning(game), mu = linePerTurn(game, run);
  // To a tenth: the page's own sums differ from a server's in the last places, and the map is to be the same in both.
  const tenth = (c: StopCost): StopCost => ({ more: Math.round(c.more * 10) / 10, last: Math.round(c.last * 10) / 10 });
  return new Map([...his].map(([id, all]) => [id, tenth(all.reduce<StopCost>((c, x) => {
    const met = metAt(t, { god: x.god, act: Number(run.act), ...(x.held === undefined ? {} : { held: x.held }) }, mu);
    return x.is === "mark" ? { ...c, more: c.more + met.mark } : x.is === "gate" ? { ...c, more: c.more + met.gate } : { more: c.more + met.road, last: c.last + met.gate };
  }, { more: 0, last: 0 }))] as const));
}

/** The fights under a mark pay their coin so many times over (core `run.coinTimes`): under two of them no more than under one. */
export const markPays = (game: Game, r: DebtRun, run: RunState): ReadonlyMap<StopId, number> =>
  new Map([...hisStops(run, r)].flatMap(([id, all]) => (all.some((x) => x.is === "mark") ? [[id, debtTuning(game).markPays] as const] : [])));

/** A debt with the stops she has walked past taken off it, and his fight where she is in it: what of it is still to come. */
export function stillAhead(run: RunState, d: Debt): Debt {
  const ahead = (id: string): boolean => run.map !== undefined && !run.map.taken.includes(id as never) && !run.map.passed.includes(id as never);
  return { ...d, road: { his: d.road.his !== null && ahead(d.road.his) ? d.road.his : null, marks: d.road.marks.filter(ahead) } };
}

/** The symbols of each kind one line holds: her draw's worth of cards (`tuning.draw`) at her deck's symbols a card, `weigh.reach` times over, for she picks and draws toward a feat. */
export function linePerTurn(game: Game, run: RunState): Bar {
  const per = symbolsPerCard(game, run);
  const draw = (game.content.tuning as { readonly draw?: number }).draw ?? 5;
  const reach = debtTuning(game).weigh.reach;
  const out = emptyBar();
  for (const k of KINDS) out[k] = per[k] * draw * reach;
  return out;
}

// ---- the weighing ----------------------------------------------------------------------------------------------------------

/** The cost of the fights ahead. */
const aheadCost = (t: DebtTuning, road: readonly FightsAhead[]): number => road.reduce((a, f) => a + f.n * fightCostOf(t, f.act, f.tier), 0);

/** A blessing taken now, over the run: what it is worth and what its debt costs, in health, and the fights ahead. */
export type Weighed = { readonly worth: number; readonly cost: number; readonly fights: number };

export function weighTaking(game: Game, run: RunState, id: BlessingId, god: Kind): Weighed {
  const t = debtTuning(game), road = roadAhead(game, run), price = giftPrice(game, run, god);
  return { worth: shareOf(id, t) * aheadCost(t, road) + onceOf(id, t), cost: debtCost(t, price, linePerTurn(game, run)), fights: road.reduce((n, f) => n + f.n, 0) };
}

/** A blessing's worth less its debt's cost to this run, in health a fight; taken when above `weigh.margin`. */
export function weighBlessing(game: Game, run: RunState, _r: DebtRun, id: BlessingId, god: Kind = blessingDef(id).god): number {
  const w = weighTaking(game, run, id, god);
  return (w.worth - w.cost) / Math.max(1, w.fights);
}
