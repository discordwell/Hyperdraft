// The weighing (unit debt-hub; 2.5; LN322, LN323, LN345): what a gift is worth against its debt, in health, from the
// module's own terms and `DebtTuning.weigh`. The offer's menu lists first what it answers, and `value` prices the debts
// and gifts held by the same terms (value.ts).
//
// - worth = the gift's share x (the health the fights before the boss are expected to take, plus, at the chance p,
//   the boss's and the later acts').
// - cost = (1 - p) x what one more Bailiff costs beside those owed already, plus breath's for each fight left
//   (the boss's included), half of it at the chance p. Under fork letoff-when's `standing` a 720 lets a debt go only
//   while its Bailiff stands, so he comes whatever the deck lands: all of his cost (T5 finding 5).
// - p = the chance a 720 comes in the fights a let-off can come in, `perFight` a fight, for each debt ahead of it and
//   itself, when the deck holds `halvesFor` half turns (its spin cards', one for each Wind Up, one for Bell-Metal
//   Bearings; a half turn more for each let-off under fork gift-size's rising bar); `pBlind` otherwise. Under `owes`
//   those are the act's fights left, the boss's included; under `standing`, the boss's alone, where its Bailiff stands
//   (T5 finding 5: p was one number for the act, at its first stop and at its last Rest alike, and ignored the fork).
// - A Bailiff's cost is what one more debt adds to all of them together at the boss, where every one she owes comes in:
//   each Bailiff lands a hit for each turn he stands at the act's size (`DebtTuning.bailiff`), his health and his hit both
//   `bailiff.perOwed` more for each other debt, so he stands longer as he hits harder; one more debt makes his own and grows
//   every other's (T5 finding 14: a debt was priced at its own Bailiff's hits alone, and a fourth Ask Them cost far more
//   at the boss than the leaf thought). A lone Bailiff stands the turns her deck needs to fell him, Winded, and never
//   fewer than `bailiffHits` (T5 r2, looker-rules finding 6: priced at 1.2 of his hits, a debt of 7 to 25 health on the
//   books cost the starter its runs, where it landed 7 to 9 a turn and each Bailiff stood three turns or more).
// - A gift's share is `share`, Air's doubled in a deck of `airSpinCards` spin cards or more.
//
// What each fight is expected to cost, `weigh.fightCost` by act and tier (LN345), follows one rule: the health a
// fight of that act and tier takes from the searching player, a lost fight counted at all the health it had. The T3
// simulation's decided runs read plain fights at 4.6 to 4.8, 7.3 to 7.5 and 10.7 to 11.5 in Acts 1 to 3, and Act 1's
// boss at 26.6 to 27.8; the table sets each at or a little above its reading (6, 7, 10; 30). The hard fights (read 3.3
// to 14.3) and the later bosses (Act 2's 29.6 to 31.7; Act 3's 11.3 to 13.6, on the 30 and 35 runs that reached it)
// stand higher in the table, at the price of the runs lost before them. A later act counts its table's plain, hard and
// boss fights and `laterPlain` plain fights more.
//
// The fights left are read from the run's map: each row ahead, from the stop the run stands on to the boss, counts its
// stops that a path reaches, each fight of its tier as its share of those stops, so a row of two fights and a Rest
// counts two thirds of a fight.

import type { ActNo, Game, MapRules, MapStop, RunState, StopKind } from "../../../../packages/core/src/index.ts";
import { LAST_STOP, cardDef, deckCards, mapRulesOf, rowOf, stopAt } from "../../../../packages/core/src/index.ts";
import { part } from "../../content/keys.ts";
import { cardLineOf } from "../line/data.ts";
import { debtRunOf } from "../state.ts";
import type { DebtRun, Gift } from "../types.ts";
import { bailiffSize } from "./fight.ts";
import { debtTuning } from "./tuning.ts";

/** The act's row of the tables, as `weigh.fightCost` and `DebtTuning.bailiff` key it. */
type ActKey = "1" | "2" | "3";

function actKey(act: ActNo): ActKey {
  const k = String(act);
  if (k !== "1" && k !== "2" && k !== "3") throw new Error(`debt/weigh.ts: no fight costs for act ${k}`);
  return k;
}

/** Whether a stop of this kind is a fight, and of which tier: `plain`, `hard`, or null for a stop with no fight. */
function tierOf(rules: MapRules, kind: StopKind): "plain" | "hard" | null {
  const d = rules.kinds[kind]?.does;
  if (d?.does !== "fight") return null;
  return d.tier === "elite" ? "hard" : "plain";
}

/** The fights left before the act's boss, by tier, as the run's map reads from the stop it stands at. */
export function fightsLeft(game: Game, run: RunState): { readonly plain: number; readonly hard: number } {
  const map = run.map;
  const rules = mapRulesOf(game);
  if (map === undefined || rules === null || map.act !== run.act) return { plain: 0, hard: 0 };
  const here = stopAt(map);
  if (here?.kind === LAST_STOP) return { plain: 0, hard: 0 };
  const byId = new Map(map.stops.map((s) => [s.id, s]));
  let row: MapStop[] = here === null ? rowOf(map, 0) : here.to.map((id) => byId.get(id)!);
  let plain = 0;
  let hard = 0;
  while (row.length > 0 && row.every((s) => s.kind !== LAST_STOP)) {
    const tiers = row.map((s) => tierOf(rules, s.kind));
    plain += tiers.filter((t) => t === "plain").length / row.length;
    hard += tiers.filter((t) => t === "hard").length / row.length;
    const next = [...new Set(row.flatMap((s) => s.to))];
    row = next.map((id) => byId.get(id)!);
  }
  return { plain, hard };
}

/** What the deck holds for spin: the half turns it can wind into one line (its spin cards', one for each Wind Up, one for Bell-Metal Bearings) and its spin cards. */
function spinOf(game: Game, run: RunState): { readonly halves: number; readonly cards: number } {
  let halves = run.relics.includes(part("bell_metal_bearings")) ? 1 : 0;
  let cards = 0;
  for (const c of deckCards(run)) {
    const line = cardLineOf(game, cardDef(game.content, c.card));
    const half = line?.half ?? 0;
    halves += half + (line?.acts?.includes("windUp") === true ? 1 : 0);
    if (half > 0) cards += 1;
  }
  return { halves, cards };
}

/** Whether a deck of these half turns can turn a 720 (`weigh.halvesFor`; under the rising bar, a half turn more each let-off). */
function turns720(game: Game, run: RunState, halves: number): boolean {
  const t = debtTuning(game);
  const rise = t.bar === "rise" ? (debtRunOf(run)?.letOff ?? 0) : 0;
  return halves >= t.weigh.halvesFor + rise;
}

/** The cards a turn plays, the chassis's three energy at a card's usual one. */
const PLAYS = 3;
/** What Winded leaves of a turn's landing: one card of five fewer. */
const WINDED_LANDS = 0.8;

/**
 * What her deck lands a turn, in health, as a Bailiff meets it: the plays a turn times the deck's trick numbers over its
 * cards (a card that is no trick adds nothing), twice that for a deck that can turn a 720 (a landing at four times one
 * turn in two or three), Winded.
 */
export function landsATurn(game: Game, run: RunState): number {
  const cards = deckCards(run);
  if (cards.length === 0) return 1;
  let adds = 0;
  for (const c of cards) {
    const line = cardLineOf(game, cardDef(game.content, c.card));
    if (line?.trick === true) adds += line.adds[c.tier > 0 ? 1 : 0] ?? 0;
  }
  const spin = turns720(game, run, spinOf(game, run).halves) ? 2 : 1;
  return Math.max(1, ((PLAYS * adds) / cards.length) * spin * WINDED_LANDS);
}

/** Whether the deck can turn a 720. */
export const canTurn720 = (game: Game, run: RunState): boolean => turns720(game, run, spinOf(game, run).halves);

/**
 * The health the fights ahead are expected to take, by the table (LN345): `before`, the act's fights left before its
 * boss; `boss`, its boss's (0 where the run stands on the boss); `later`, every later act's; `fights`, the fights left
 * in the act, its boss included, each of which may leave her Winded.
 */
export function healthAhead(game: Game, run: RunState): { readonly before: number; readonly boss: number; readonly later: number; readonly fights: number } {
  const w = debtTuning(game).weigh;
  const cost = w.fightCost[actKey(run.act)];
  const left = fightsLeft(game, run);
  const atBoss = run.map !== undefined && run.map.act === run.act && stopAt(run.map)?.kind === LAST_STOP;
  let later = 0;
  for (const a of game.content.acts) {
    if (a.act <= run.act) continue;
    const c = w.fightCost[actKey(a.act)];
    later += c.plain + c.hard + c.boss + w.laterPlain * c.plain;
  }
  return {
    before: left.plain * cost.plain + left.hard * cost.hard,
    boss: atBoss ? 0 : cost.boss,
    later,
    fights: left.plain + left.hard + (atBoss ? 0 : 1),
  };
}

/** The weighing's terms for a run as it stands, read once (a search's leaf reads them for every debt it holds). */
export type WeighTerms = {
  readonly ahead: ReturnType<typeof healthAhead>;
  /** The chance a 720 lets the debt `k` places from the oldest go before its Bailiff costs her (0: the oldest). */
  readonly p: (k: number) => number;
  /** Whether a debt's Bailiff comes whatever 720s she lands (fork letoff-when's `standing`): all of his cost, not (1 - p) of it. */
  readonly comes: boolean;
  /** A gift's share of a fight's health it saves; Air's doubled in a deck of `airSpinCards` spin cards or more. */
  readonly share: (gift: Gift) => number;
  /** What one more debt costs at the boss, in health, with `others` owed before it: every Bailiff's cost with it less without it (`allBailiffs`). */
  readonly bailiff: (others: number) => number;
  /** What breath costs a fight, in health: `weigh.breath` while breath is Winded (fork breath's built arm), else none. */
  readonly breath: number;
  /**
   * What a debt whose Bailiff stands adds to the `n` Bailiffs still to come, each half again bigger for it as he comes
   * in (`growthOnOthers`): the leaf counts the standing one as any foe, and not what his debt does to the rest.
   */
  readonly grows: (n: number) => number;
};

export function weighTerms(game: Game, run: RunState): WeighTerms {
  const t = debtTuning(game);
  const w = t.weigh;
  const spin = spinOf(game, run);
  const can = turns720(game, run, spin.halves);
  const lone = bailiffSize(game, run, 0);
  const hit = lone.hit;
  const stand = Math.max(w.bailiffHits, lone.hp / landsATurn(game, run));
  const ahead = healthAhead(game, run);
  const comes = t.letoffWhen === "standing";
  // The fights a let-off can come in: every fight left in the act under `owes`; under `standing` the boss alone.
  const fights = comes ? Math.min(1, ahead.fights) : ahead.fights;
  const once = 1 - (1 - w.perFight) ** fights;
  return {
    ahead,
    p: (k) => (can ? once ** (k + 1) : w.pBlind),
    comes,
    share: (g) => w.share[g] * (g === "air" && spin.cards >= w.airSpinCards ? 2 : 1),
    bailiff: (others) => allBailiffs(stand, t.bailiff.perOwed, hit, others + 1) - allBailiffs(stand, t.bailiff.perOwed, hit, others),
    breath: t.breath === "winded" ? w.breath : 0,
    grows: (n) => growthOnOthers(stand, t.bailiff.perOwed, hit, n),
  };
}

/**
 * What one more debt adds to `n` other Bailiffs together, beyond his own (`allBailiffs` with it, less without it, less
 * his own share): each of the n stands and hits at his size for n others, not n - 1 (T5 r3, looker-rules finding 3: a
 * debt opened at a boss brings its Bailiff in at once, the leaf priced him at nothing, and played owing two, Ask Them
 * moved the leaf by 0.0 while it made the two Bailiffs still to come half again bigger).
 */
export function growthOnOthers(stand: number, perOwed: number, hit: number, n: number): number {
  if (n <= 0) return 0;
  return n * stand * hit * ((1 + perOwed * n) ** 2 - (1 + perOwed * (n - 1)) ** 2);
}

/**
 * What `n` Bailiffs cost together at the boss, in health: each lands a hit for each turn he stands, `stand` alone, his
 * hit and his health (so the turns he stands) both `perOwed` more for each of the other n - 1 debts (fight.ts
 * `bailiffSize`).
 */
export function allBailiffs(stand: number, perOwed: number, hit: number, n: number): number {
  if (n <= 0) return 0;
  const grow = 1 + perOwed * (n - 1);
  return n * stand * hit * grow * grow;
}

/**
 * What taking `gift` now is worth, in health: over the margin, the weighing takes it. `extra`: the gifts the weighing
 * takes ahead of it at this offer and has not taken yet (those taken are owed already, in `r.owed`).
 */
export function weighGift(game: Game, run: RunState, r: DebtRun, gift: Gift, extra: number, terms: WeighTerms = weighTerms(game, run)): number {
  const owed = r.owed.length + extra;
  const p = terms.p(owed);
  const a = terms.ahead;
  const worth = terms.share(gift) * (a.before + p * (a.boss + a.later));
  const cost = (terms.comes ? 1 : 1 - p) * terms.bailiff(owed) + terms.breath * a.fights * (1 - p / 2);
  return worth - cost;
}

/** The gifts the weighing takes of those listed, in the order it takes them (best first): each over the margin once those ahead of it are taken. */
export function weighedTakes(game: Game, run: RunState, r: DebtRun, gifts: readonly Gift[]): Gift[] {
  const margin = debtTuning(game).weigh.margin;
  const terms = weighTerms(game, run);
  const ranked = gifts.map((g, i) => ({ g, i, v: weighGift(game, run, r, g, 0, terms) })).sort((a, b) => b.v - a.v || a.i - b.i);
  const out: Gift[] = [];
  for (const { g } of ranked) if (weighGift(game, run, r, g, out.length, terms) > margin) out.push(g);
  return out;
}
