// What one more card costs a deck (player-agents unit U2, its first reading): the act's fights with the card added and
// without it, on the same samples. A trial meets the same shuffles whatever is added (trials.ts), so the gap is the card's.
// A price above 0 is health lost by adding it. The dead card is the most a card can cost by filling a place in the hand;
// the middle card of the pool says whether passing on a middling card is worth anything in this game.

import type { CardId, Difficulty, Game, GameState } from "@yard/core";
import { cloneState, createCard, gainPlace, newRun, offerTier, rewardCards, seed } from "@yard/core";
import type { Overrides } from "./overrides.ts";
import { applyOverrides } from "./overrides.ts";
import type { BotSpec, GameRef } from "./task.ts";
import { botOptions, loadGame } from "./task.ts";
import { seededSet, unfinished, unpackState } from "./deck-score.ts";
import type { PilotName } from "./deck-score.ts";
import { mix, mixString, unit } from "./model.ts";
import { est } from "./score-read.ts";
import type { Pilot, TrialResult, TrialRole } from "./trials.ts";
import { TrialCache, runTrials, t2Pilot, trialsOf } from "./trials.ts";

/** One card's price in one role's fights, in health a fight. */
export type RolePrice = {
  readonly role: TrialRole;
  /** By health lost, a lost fight counted as all of it: what the run would feel. */
  readonly lost: number;
  /** By health the fight would have cost had it been won (deck-score.ts `unfinished`): it still moves where both decks lose. */
  readonly asked: number;
};

export type CardPrice = { readonly card: CardId; readonly tier: number; readonly dead: boolean; readonly roles: readonly RolePrice[] };

/** The deck with one more `card`, gained here. */
export function withCard(state: GameState, card: CardId, tier: number): GameState {
  const s = cloneState(state);
  createCard(s.run, card, tier, "run", gainPlace(s));
  return s;
}

const mean = (xs: readonly number[]): number => xs.reduce((a, x) => a + x, 0) / Math.max(1, xs.length);

/** At most `most` cards of the reward pool, spread over it by their ids: the same ones for every deck. */
function poolCards(game: Game, most: number): ReturnType<typeof rewardCards> {
  const kept = new Set([...rewardCards(game)].sort((a, b) => mix(mixString(a.id)) - mix(mixString(b.id))).slice(0, most).map((c) => c.id));
  return rewardCards(game).filter((c) => kept.has(c.id));
}

/** The price of the game's dead card and of the cards its rewards draw from (`most` of them), each at the tier the act offers it at, on the trials of `seed`. */
export function cardPrices(game: Game, state: GameState, pilot: Pilot, samples: number, seed: number, most = Infinity): CardPrice[] {
  const set = seededSet(game, state, seed);
  const fought = set.trials.filter((t) => t.role !== "ready");
  const trials = trialsOf(game, { ...set, trials: fought }, pilot, { cache: new TrialCache() });
  const play = (s: GameState): TrialResult[][] => Array.from({ length: samples }, (_, k) => runTrials(trials, s, null, k));
  const without = play(state);
  const roles = [...new Set(fought.map((t) => t.role))];
  const priced = (card: CardId, tier: number, dead: boolean): CardPrice => {
    const plus = play(withCard(state, card, tier));
    const gap = (role: TrialRole, f: (r: TrialResult) => number): number =>
      mean(plus.flatMap((rs, k) => rs.flatMap((r, i) => (fought[i]!.role === role ? [f(r) - f(without[k]![i]!)] : []))));
    return { card, tier, dead, roles: roles.map((role) => ({ role, lost: gap(role, (r) => r.hpLost), asked: gap(role, unfinished) })) };
  };
  return [priced(game.content.hardJunk, 0, true), ...poolCards(game, most).map((c) => priced(c.id, offerTier(game, state.run, c.rarity, () => 9999), false))];
}

/** `state`: a kept state (deck-score.ts `packState`), or null for the start of the run on `seed`. */
export type CardPriceJob = { readonly game: GameRef; readonly spec: BotSpec; readonly overrides: Overrides; readonly difficulty: Difficulty; readonly seed: number; readonly state: string | null; readonly pilot: PilotName; readonly samples: number; readonly most: number };

export async function cardPrice(job: CardPriceJob): Promise<{ readonly act: number; readonly cards: number; readonly prices: readonly CardPrice[]; readonly seconds: number }> {
  const from = performance.now();
  const game = applyOverrides(await loadGame(job.game), job.overrides);
  const o = botOptions(job.spec);
  const state = job.state === null ? newRun(game, { seed: seed(job.seed), difficulty: job.difficulty }) : unpackState(job.state);
  const prices = cardPrices(game, state, job.pilot === "own" ? t2Pilot(game, o, {}) : t2Pilot(game, o), job.samples, job.seed, job.most);
  return { act: state.run.act, cards: Object.keys(state.run.deck).length, prices, seconds: Math.round((performance.now() - from) / 100) / 10 };
}

// ---------------------------------------------------------------------------
// The reading

export type PriceRow = { readonly seed: number; readonly act: number; readonly prices: readonly CardPrice[] };

const median = (xs: readonly number[]): number => {
  const s = [...xs].sort((a, b) => a - b);
  return s.length === 0 ? NaN : (s[Math.floor((s.length - 1) / 2)]! + s[Math.ceil((s.length - 1) / 2)]!) / 2;
};

type Of = "lost" | "asked";
const priceIn = (p: CardPrice, role: TrialRole, of: Of): number | null => p.roles.find((r) => r.role === role)?.[of] ?? null;

/** Each pool card's mean price over the decks of `rows`. */
function byCard(rows: readonly PriceRow[], role: TrialRole, of: Of): Map<CardId, number> {
  const all = new Map<CardId, number[]>();
  for (const r of rows) for (const p of r.prices) { const x = p.dead ? null : priceIn(p, role, of); if (x !== null) all.set(p.card, [...(all.get(p.card) ?? []), x]); }
  return new Map([...all].map(([c, xs]) => [c, mean(xs)]));
}

/** The price of the pool's middle card, its interval from drawing the decks again. */
export function middlePrice(rows: readonly PriceRow[], role: TrialRole, of: Of, tries = 400): { readonly price: number; readonly lo: number; readonly hi: number; readonly cards: number; readonly costs: number } {
  const cards = [...byCard(rows, role, of).values()];
  const again = Array.from({ length: tries }, (_, t) => median([...byCard(rows.map((_, i) => rows[Math.floor(unit(mix(t, i)) * rows.length)]!), role, of).values()])).sort((a, b) => a - b);
  return { price: median(cards), lo: again[Math.floor(0.025 * tries)]!, hi: again[Math.floor(0.975 * tries)]!, cards: cards.length, costs: cards.filter((x) => x > 0).length };
}

/** By act and role: the dead card's price, the middle card's, and how many of the pool cost health to add. */
export function priceReport(rows: readonly PriceRow[]): string {
  const out: string[] = ["health a fight one more card costs (below 0: it saves), 95% intervals; in brackets by health asked, a lost fight priced at what winning it would have cost"];
  const n = (x: number): string => x.toFixed(2);
  for (const act of [...new Set(rows.map((r) => r.act))].sort((a, b) => a - b)) {
    const mine = rows.filter((r) => r.act === act);
    out.push(`act ${act}, ${mine.length} decks`);
    for (const role of [...new Set(mine.flatMap((r) => r.prices.flatMap((p) => p.roles.map((x) => x.role))))]) {
      const read = (of: Of): string => {
        const dead = est(mine.flatMap((r) => r.prices.flatMap((p) => (p.dead ? priceIn(p, role, of) ?? [] : []))));
        const mid = middlePrice(mine, role, of);
        return `dead ${dead === null ? "-" : `${n(dead.mean)} [${n(dead.lo)}, ${n(dead.hi)}]`}, middle ${n(mid.price)} [${n(mid.lo)}, ${n(mid.hi)}], ${mid.costs} of ${mid.cards} cards cost health`;
      };
      out.push(`  ${role}: ${read("lost")}`, `    (${read("asked")})`);
    }
  }
  return out.join("\n");
}
