// The weighing (LN345, LN322, LN323): what a blessing is worth against its debt, in health a fight, from the module's
// own terms, and the rule that makes `DebtTuning.weigh.fightCost`. The run policy's `leave.worth` and the menu's order
// read it (hub.ts); `value` prices the debts and blessings held by the same terms (value.ts); promise 24's test plays
// the run policy and the lookahead. Unit `debt-hub`.
//
// A blessing is weighed over the fights ahead of her, in order: the rest of this act read from its map, then each later
// act's road as its map rules lay it (`roadAhead`). Each fight costs what the table says it costs (`fightCost`), and a
// blessing that works in a fight saves its share of that cost (`shareOf`, from its own numbers: `UNIT_SHARE`).
//
// - **Session arm.** The blessing sleeps until its debt goes (promise 43). Its Bailiff is in every fight from the next
//   until it goes (promise 44). In each fight she lands `weigh.bailiffTurns` lines while he stands, and each holds his
//   feat (the god's own kind leads it: 2.6, section 3) at the chance `featChance` reads from the deck's symbols by kind.
//   A line that holds it lets the debt go: he leaves, and the blessing works from the next fight. Each turn he stands
//   before that he hits, his first hit by act and by the blessings she held when she took his, the Carver's half again,
//   doubling each turn (promise 45). A won fight he leaves unpaid takes `cut.maxHp` of her most health, never under
//   `cut.floor` (promise 46); a point of most health is priced at a point of health. Worth: the blessing's share of each
//   fight she is likely to have it awake in. Cost: his hits and the cut in each fight she is likely to owe it.
// - **Codex arm.** The blessing works at once (promise 49). Taking it costs `codex.priceHp` health and
//   `codex.priceMaxHp` most health, and her next foe is the Bailiff's line, whose landing holds a feat of any kind at the
//   chance `featChance` reads (promise 50); a miss costs the act's toll (promise 51). Worth: its share of every fight
//   ahead. Cost: the price and the toll at the chance of a miss.
//
// The answer is health a fight: worth less cost over the run, over the fights ahead. A blessing is taken when it is
// above `weigh.margin`. Not weighed: the Scab's rot, the Kick's and the Catch's manners, and what one more blessing adds
// to the Bailiffs of debts she takes later (their own weighing prices it).
//
// **The rule that makes `fightCost`** (LN345): the health a fight of that act and tier takes from the measuring player
// (the ladder's search rung, on the run policy) over dev seeds of the built game, a lost fight counted at all the health
// it had as it began. `fightCostTable` is that rule over a list of fights played. The tuning's numbers are the
// architect's draft until the acts are levelled on the reference player (LN640), when T5 reads the table again.

import type { Game, MapRules, MapState, MapStop, RunState, StopKind } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, cardDef, deckCards, mapRulesOf, rowOf, spacingOf, stopAt } from "../../../../packages/core/src/index.ts";
import { cardLineOf, symbolsAt } from "../line/data.ts";
import type { Arm, Bar, BarRead, BlessingId, DebtRun, DebtTuning, Kind, Seen } from "../types.ts";
import { KINDS, emptyBar } from "../types.ts";
import { blessingDef, blessingNumbers } from "./blessings.ts";
import { debtTuning } from "./tuning.ts";

// ---- the road ahead --------------------------------------------------------------------------------------------------

export type Tier = "plain" | "hard" | "boss";
type ActKey = "1" | "2" | "3" | "4";

/** The act's row of `weigh.fightCost` and of the Bailiff's sizes; an act past the fourth reads the fourth. */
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
 * The chance one line holds the feat that lets a debt of `god` go in `act` (2.6), each kind on the bar counted as a
 * Poisson draw of `mu` symbols. Session: the god's own kind leads it (an Ultimate of it or a Hat Trick with it in Act 1,
 * a 4x4 led by it in Act 2, the Groove from Act 3). Codex: any kind for any god. In Act 1 a feat the gods have seen lets
 * nothing go (LN569, promise 21).
 */
export function featChance(arm: Arm, act: number, god: Kind, mu: BarRead, seen: readonly Seen[], seenRule: boolean): number {
  const p1 = (k: Kind) => atLeast(mu[k], 1);
  const p4 = (k: Kind) => atLeast(mu[k], 4);
  const others = (k: Kind) => KINDS.filter((x) => x !== k);
  const fresh = (s: Seen) => !(seenRule && act === 1 && seen.includes(s));
  if (act >= 3) return KINDS.reduce((p, k) => p * p4(k), 1);
  if (act === 2) {
    const fourBy = (k: Kind) => p4(k) * others(k).reduce((p, x) => p * p1(x), 1);
    return arm === "session" ? fourBy(god) : 1 - KINDS.reduce((q, k) => q * (1 - fourBy(k)), 1);
  }
  if (arm === "session") {
    const ultimate = fresh(`ultimate-${god}`) ? p4(god) : 0;
    const hat = fresh("hatTrick") ? p1(god) * atLeastOf(others(god).map(p1), 2) : 0;
    return 1 - (1 - ultimate) * (1 - hat);
  }
  const ultimate = 1 - KINDS.reduce((q, k) => q * (fresh(`ultimate-${k}`) ? 1 - p4(k) : 1), 1);
  const hat = fresh("hatTrick") ? atLeastOf(KINDS.map(p1), 3) : 0;
  return 1 - (1 - ultimate) * (1 - hat);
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
  hunger: { first: 0.004 },
  spite: { every: 0.008 },
  // The Scab's.
  callus: { block: 0.05 },
  overgrowth: { block: 0.03 },
  regrowth: { heal: 0.03 },
  nerve: { block: 0.05 },
  shelter: { block: 0.02 },
  bone: { block: 0.02 },
  // The Kick's.
  more: { cards: 0.15 },
  again: { base: 0.1 },
  afterglow: { saves: 0.05, energy: 0.05 },
  luck: { cards: 0.15 },
  echo: { per: 0.02 },
  thorns: { per: 0.02 },
  // The Catch's.
  foresight: { grip: 0.12 },
  loophole: { late: 0.05 },
  upTheSleeve: { less: 0.2 },
  air: { block: 0.02 },
  silk: { block: 0.02 },
  wings: { cards: 0.05 },
};

/** A blessing's share of each fight's cost it saves while it works, never under 0 nor over 1. */
export function shareOf(arm: Arm, id: BlessingId, t: DebtTuning): number {
  const n: Readonly<Record<string, number>> = { base: 1, ...blessingNumbers(arm, id, t) };
  const unit = UNIT_SHARE[id] ?? {};
  const s = Object.entries(unit).reduce((a, [k, per]) => a + per * (n[k] ?? 0), 0);
  return Math.max(0, Math.min(1, s));
}

/** What a blessing gives once as it starts to work, in health: Regrowth's most health. */
export function onceOf(arm: Arm, id: BlessingId, t: DebtTuning): number {
  return id === "regrowth" ? (blessingNumbers(arm, id, t)["maxHp"] ?? 0) : 0;
}

// ---- a debt's life -------------------------------------------------------------------------------------------------------

/** A Bailiff's first hit in an act (session, section 3): by act, `perBlessing` more for each blessing she held when she took his debt, the Carver's `manners.cut` times. */
export function bailiffHit(t: DebtTuning, act: number, heldBefore: number, god: Kind): number {
  const base = t.bailiff.hit[Number(actKey(act)) - 1]!;
  return base * (1 + t.bailiff.perBlessing * heldBefore) * (god === "spin" ? t.manners.cut : 1);
}

/** One debt as the weighing reads it: its god, the blessings she held when she took it, and the debts of the same god ahead of it. */
export type DebtAsk = { readonly god: Kind; readonly heldBefore: number; readonly ahead: number };

/**
 * A debt's life over the fights ahead (session): `cost`, the health its Bailiff's hits and the cut are likely to take;
 * `awake`, the cost of the fights it is likely to be let go before (what its blessing's share is taken of); `paid`, the
 * chance it goes before the run ends; `fights`, the fights ahead.
 */
export type Life = { readonly cost: number; readonly awake: number; readonly paid: number; readonly fights: number };

export function sessionLife(game: Game, run: RunState, r: Pick<DebtRun, "seen">, debt: DebtAsk, road: readonly FightsAhead[] = roadAhead(game, run), mu: BarRead = linePerTurn(game, run)): Life {
  const t = debtTuning(game);
  const turns = Math.max(1, t.weigh.bailiffTurns);
  let unpaid = 1;
  let cost = 0;
  let awake = 0;
  let headroom = Math.max(0, run.maxHp - t.cut.floor);
  let fights = 0;
  for (const f of road) {
    const p = featChance("session", f.act, debt.god, mu, r.seen, t.seen === "act1") / (1 + debt.ahead);
    const h = bailiffHit(t, f.act, debt.heldBefore, debt.god);
    // One fight: a line a turn while he stands; each turn he stands before the feat he hits, doubling.
    let hits = 0;
    let stillUnpaid = 1;
    for (let k = 0; k < turns; k++) {
      stillUnpaid *= 1 - p;
      hits += stillUnpaid * h * t.bailiff.times ** k;
    }
    // A stretch of n fights, a share of a fight counted as that share of one.
    for (let left = f.n; left > 1e-9; left -= 1) {
      const w = Math.min(1, left);
      const cut = Math.min(t.cut.maxHp, headroom) * stillUnpaid;
      awake += w * (1 - unpaid) * fightCostOf(t, f.act, f.tier);
      cost += w * unpaid * (hits + cut);
      headroom = Math.max(0, headroom - w * unpaid * cut);
      unpaid *= stillUnpaid ** w;
    }
    fights += f.n;
  }
  return { cost, awake, paid: 1 - unpaid, fights };
}

/** The symbols of each kind one line holds on average: her draw's worth of cards (`tuning.draw`), at her deck's symbols a card. */
export function linePerTurn(game: Game, run: RunState): Bar {
  const per = symbolsPerCard(game, run);
  const draw = (game.content.tuning as { readonly draw?: number }).draw ?? 5;
  const out = emptyBar();
  for (const k of KINDS) out[k] = per[k] * draw;
  return out;
}

/** The blessings she held before a debt was opened: those whose debt is older. */
const heldBefore = (r: Pick<DebtRun, "blessings">, debtId: number): number => r.blessings.filter((b) => b.debt < debtId).length;
/** Debts of a god owed ahead of a debt of that god, in the session arm's order (oldest first). */
const aheadOf = (r: Pick<DebtRun, "owed">, god: Kind, debtId: number): number => r.owed.filter((d) => d.god === god && d.id < debtId).length;

// ---- the weighing ----------------------------------------------------------------------------------------------------------

/** The cost of the fights ahead, and how many there are. */
function aheadCost(t: DebtTuning, road: readonly FightsAhead[]): { readonly cost: number; readonly fights: number } {
  return road.reduce((a, f) => ({ cost: a.cost + f.n * fightCostOf(t, f.act, f.tier), fights: a.fights + f.n }), { cost: 0, fights: 0 });
}

/** A blessing taken now, over the run: what it is worth and what its debt costs, in health, and the fights ahead. */
export type Weighed = { readonly worth: number; readonly cost: number; readonly fights: number };

export function weighTaking(game: Game, run: RunState, r: DebtRun, id: BlessingId, god: Kind): Weighed {
  const t = debtTuning(game);
  const road = roadAhead(game, run);
  if (t.bargain === "codex") {
    const all = aheadCost(t, road);
    const next = road[0]?.act ?? run.act;
    const p = featChance("codex", next, god, linePerTurn(game, run), r.seen, t.seen === "act1");
    const toll = t.codex.toll[Number(actKey(next)) - 1]!;
    return { worth: shareOf("codex", id, t) * all.cost + onceOf("codex", id, t), cost: t.codex.priceHp + t.codex.priceMaxHp + (1 - p) * toll, fights: all.fights };
  }
  const life = sessionLife(game, run, r, { god, heldBefore: r.blessings.length, ahead: r.owed.filter((d) => d.god === god).length }, road);
  return { worth: shareOf("session", id, t) * aheadCost(t, road).cost + onceOf("session", id, t), cost: life.cost, fights: life.fights };
}

/** A blessing's worth less its debt's cost to this run, in health a fight; taken when above `weigh.margin`. */
export function weighBlessing(game: Game, run: RunState, r: DebtRun, id: BlessingId, god?: Kind): number {
  const w = weighTaking(game, run, r, id, god ?? godOf(game, id));
  return (w.worth - w.cost) / Math.max(1, w.fights);
}

/**
 * What keeping a blessing still asleep with its debt is worth from here, in health a fight (session; promise 47): what
 * its blessing is likely to give once it wakes, less what the debt is likely to cost. Handing it back is worth the
 * negative of this.
 */
export function weighKeeping(game: Game, run: RunState, r: DebtRun, debtId: number): number {
  const t = debtTuning(game);
  const debt = r.owed.find((d) => d.id === debtId);
  if (debt === undefined) return 0;
  const blessing = r.blessings.find((b) => b.debt === debtId) ?? null;
  const life = sessionLife(game, run, r, { god: debt.god, heldBefore: heldBefore(r, debtId), ahead: aheadOf(r, debt.god, debtId) });
  const worth = blessing === null || blessing.awake ? 0 : shareOf("session", blessing.id, t) * life.awake + onceOf("session", blessing.id, t) * life.paid;
  return (worth - life.cost) / Math.max(1, life.fights);
}

/** A blessing's god in this game's arm. */
const godOf = (game: Game, id: BlessingId): Kind => blessingDef(debtTuning(game).bargain, id).god;
