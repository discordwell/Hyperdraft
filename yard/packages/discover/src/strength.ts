// The strength measure (BRIEF 5.24; ledger LN70, the owner: "do we not have a harness check that would detect for
// something like drive home that's just much more powerful than the other abilities?"). Every card a player can hold,
// the starter's included, is read for what it is worth with nothing arranged: in the starter as dealt, and in random
// drafts (the starter and a few cards drawn from the reward pool). A card's worth in a deck is the deck with the card
// against the same deck with the game's own dead card (its junk, which does nothing) in that slot, paired fight by
// fight on every case of every act, entered at full health on the difficulty, by the lab's pilot. A fight's value is
// the health it leaves, a loss at minus a share of the starting health (the lab's value). The slot is kept, not
// emptied: a deck one card thinner draws its strongest card more often, so every card's reading would carry part of the
// strongest's (on the second game the median card read -2.4 health a fight so).
//
// It reads cards through the engine as the game deals them, so no module can hide what a card does from it: a card
// whose effect is a module's data is played by the module like any other, and the dead card is the game's own.
//
// The measure keeps raw readings, fight by fight. What they mean is `judgeStrength`, a pure function of the readings
// and the line: a card's excess in a deck is its worth less the median card's worth in the same deck; a card carries
// the deck when its excess is many times the next strongest card's, beyond the noise, and worth a share of the
// starting health a fight. The research's reading (docs/yard/research/card-craft.md R8.2): a card worth much in every
// deck with nothing arranged is an auto-pick; a card whose worth swings with the deck around it is synergy.

import type { FightStamps } from "./fight-standing.ts";
import type { Making } from "./standing.ts";
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { join, relative } from "node:path";
import type { CardDef, CardUid, Difficulty, Game, GameState } from "@yard/core";
import { legalAction, observe, step } from "@yard/core";
import type { Bot } from "@yard/sim";
import { publicModel } from "@yard/sim";
import type { Lab } from "./arms.ts";
import { add } from "./arms.ts";
import { fightSeed, fightStart } from "./lab.ts";
import { median, rng } from "./stats.ts";
import type { Build, FightOut, Gauntlet } from "./types.ts";

/** The measure's shape. Its numbers are mirrored in `yard/harness/targets.ts` LIMITS `strength.*`. */
export const STRENGTH_SHAPE = {
  /** Fights an arm in each deck context: every case of every act, shuffled again while under this many (one pass at least). */
  fights: 100,
  /** Random drafts, and the pool cards each adds to the starter. Draft `d` reads every `drafts`-th case from the `d`-th. */
  drafts: 4,
  draftSize: 5,
  /** A lost fight counts as minus this share of the starting health. */
  death: 0.4,
  /** Above `keep` times 3 cards, the drafts read the starter's cards, the `keep` strongest in the starter and `keep` more spread evenly over the rest. */
  keep: 16,
} as const;

export type StrengthShape = { readonly [K in keyof typeof STRENGTH_SHAPE]: number };

/**
 * The first fight seed of a seed pool (`--seed`). A fight's seed is the base plus 1000 a shuffle plus the case (lab.ts
 * `fightSeed`), so a pool spans 1000 times its shuffles, and pools are spaced at least that far apart. Spaced 10,000
 * apart, a game with few cases ran into the next pool: on the scaffold's three cases (33 shuffles) the confirm pool
 * replayed 69 of the dev pool's 99 fights. Seed 1, and every seed of a game with ten cases or more, keep their base.
 */
export function strengthSeedBase(seed: number, shuffles: number): number {
  return 7_110_000 + 10_000 * Math.max(1, Math.ceil(shuffles / 10)) * (seed - 1);
}

/** One card in one deck context: its worth fight by fight (pooled over the drafts), and its means of fights won and damage a turn. */
export type Worth = { readonly fights: readonly number[]; readonly won: number; readonly dealt: number };

export type CardStrength = {
  readonly card: string;
  readonly name: string;
  readonly kind: string;
  readonly rarity: string;
  readonly inStarter: boolean;
  readonly starter: Worth;
  /** Null for a card the drafts did not read (a large pool reads a sample of its weaker cards there). */
  readonly drafts: Worth | null;
};

/** The measure's raw result: what the check reads. */
export type StrengthMeasured = {
  readonly tool: "discover:strength";
  readonly game: string;
  readonly contentHash: string;
  /** The engine it read: core's rules, the shared modules and the game's own module (`engineHash`). */
  readonly engineHash: string;
  readonly difficulty: Difficulty;
  readonly pilot: string;
  readonly shape: StrengthShape;
  readonly seed: number;
  readonly cases: readonly string[];
  /** The health a fight is entered at. */
  readonly hp: number;
  readonly starter: readonly string[];
  readonly pool: readonly string[];
  readonly drafts: readonly (readonly string[])[];
  readonly cards: readonly CardStrength[];
  /** The starter's own work: who took the health off foes in the starter's fights, against who spent the effort. */
  readonly work: StarterWork;
  /**
   * Each reward card's work in the starter with the card added (HS-a; HQ's not-built 1): a reward that does most of the
   * work with nothing arranged fails as a starter card does. Absent: not read.
   */
  readonly rewardWork?: readonly { readonly card: string; readonly work: StarterWork }[];
  readonly spent: { readonly fights: number; readonly threadHours: number };
  /** What its readings rest on, how they were come by, and when (changed-only, fight-standing.ts); absent before 2026-12-14. */
  readonly stamps?: FightStamps;
  readonly making?: Making;
  readonly at?: string;
};

/**
 * The starter's fights read for who did the work: every hit on a foe credited to the card whose play or module event it
 * fell in (the balance read's crediting, harness/stop/balance.ts `walkStep`), fight by fight; and each card's effort,
 * the steps it acted in weighted by its cost (at least 1). Damage over time and a relic's are named apart, not a card's.
 */
export type StarterWork = {
  readonly fights: number;
  /** Health taken off foes in each fight, by source name (a card's name, or what else the log names). */
  readonly dealt: readonly Readonly<Record<string, number>>[];
  /** Effort in each fight, by card name. */
  readonly effort: readonly Readonly<Record<string, number>>[];
  /** The starter's cards by name, with their copies. */
  readonly cards: readonly { readonly card: string; readonly name: string; readonly copies: number }[];
};

// ---------------------------------------------------------------------------------------------------------------------
// The judgement: pure.

export type Context = "starter" | "drafts";

export type StrengthLine = {
  /** A card fails when its excess is at least this many times the next strongest's. */
  readonly times: number;
  /** And the resampled bound (5%) of that ratio is at least this. */
  readonly bound: number;
  /** And its excess is at least this share of the starting health a fight. */
  readonly share: number;
  /** At most this many cards fail together, each that many times the strongest card outside them. */
  readonly group: number;
  /** A starter card fails when its share of the starter's damage exceeds its share of the effort by this (0 to 1), beyond the noise. */
  readonly work: number;
};

export type CardJudged = {
  readonly card: string;
  readonly name: string;
  readonly inStarter: boolean;
  readonly worth: number;
  readonly excess: number;
  /** A 90% interval on the excess, by resampling fights. */
  readonly lo: number;
  readonly hi: number;
};

export type ContextJudged = {
  readonly context: Context;
  /** The median card's worth: what a typical card of the game adds to this deck. */
  readonly median: number;
  /** Strongest first. */
  readonly cards: readonly CardJudged[];
  /** The cards that carry the deck, and the strongest card outside them, with the ratio and its resampled bound. */
  readonly carries: readonly string[];
  readonly next: string | null;
  readonly times: number;
  readonly timesLo: number;
  readonly fights: number;
};

/**
 * The names the balance read gives damage it cannot put on a card (harness/stop/balance.ts walkStep): a hit outside
 * any play or module event that names one, or inside the play of a card the deck does not hold.
 */
export const UNNAMED = ["something the log does not name", "a card"] as const;

/** A starter card's share of the health its deck took off foes, less its share of the effort of the cards that took any. */
export type WorkJudged = { readonly card: string; readonly name: string; readonly dealt: number; readonly effort: number; readonly excess: number; readonly lo: number; readonly hi: number; /** A reward card read in the starter it joins (rewardWork), not a starter card. */ readonly reward?: true };

export type StrengthJudged = {
  readonly line: StrengthLine;
  readonly contexts: readonly ContextJudged[];
  /** The starter's work, strongest first; and the cards over `line.work`. */
  readonly work: { readonly cards: readonly WorkJudged[]; readonly carries: readonly string[]; readonly uncredited: number; readonly unnamed: number; readonly fights: number };
  /** Every card that carries a deck, with the context it carries. */
  readonly fails: readonly { readonly card: string; readonly name: string; readonly inStarter: boolean; readonly context: Context; readonly excess: number; readonly next: string; readonly nextExcess: number; readonly times: number; readonly timesLo: number }[];
  /** Every starter card that does the starter's work, and every reward card that does the work of the starter it joins. */
  readonly workFails: readonly WorkJudged[];
  /** Each reward card's own row in the starter it joins, strongest first; empty when the measure read none. */
  readonly rewardWork: readonly WorkJudged[];
};

/** The starter's work judged: each card's damage share less its effort share among the cards that took any, resampled by fight. */
export function judgeWork(w: StarterWork, line: Pick<StrengthLine, "work">, seed = 1): StrengthJudged["work"] {
  const names = new Map(w.cards.map((c) => [c.name, c.card]));
  const n = w.dealt.length;
  if (n === 0) return { cards: [], carries: [], uncredited: NaN, unnamed: NaN, fights: 0 };
  const shares = (idx: readonly number[]): { dealt: Map<string, number>; effort: Map<string, number>; uncredited: number } => {
    const d = new Map<string, number>();
    const e = new Map<string, number>();
    let all = 0;
    for (const i of idx) for (const [k, v] of Object.entries(w.dealt[i]!)) {
      all += v;
      if (names.has(k)) d.set(k, (d.get(k) ?? 0) + v);
    }
    const dealers = new Set([...d].filter(([, v]) => v > 0).map(([k]) => k));
    let effort = 0;
    for (const i of idx) for (const [k, v] of Object.entries(w.effort[i]!)) if (dealers.has(k)) {
      effort += v;
      e.set(k, (e.get(k) ?? 0) + v);
    }
    const credited = [...d.values()].reduce((a, b) => a + b, 0);
    const out = { dealt: new Map<string, number>(), effort: new Map<string, number>(), uncredited: all > 0 ? 1 - credited / all : 0 };
    for (const k of names.keys()) {
      out.dealt.set(k, all > 0 ? (d.get(k) ?? 0) / all : 0);
      out.effort.set(k, effort > 0 ? (e.get(k) ?? 0) / effort : 0);
    }
    return out;
  };
  const all = shares(Array.from({ length: n }, (_, i) => i));
  let total = 0;
  let unnamed = 0;
  for (const d of w.dealt) for (const [k, v] of Object.entries(d)) {
    total += v;
    if ((UNNAMED as readonly string[]).includes(k)) unnamed += v;
  }
  const draw = rng(seed * 31 + 5);
  const boots = Array.from({ length: RESAMPLES }, () => shares(Array.from({ length: n }, () => Math.floor(draw() * n))));
  const q = (xs: number[], p: number): number => [...xs].sort((a, b) => a - b)[Math.min(xs.length - 1, Math.max(0, Math.floor(p * xs.length)))]!;
  const cards = [...names].map(([name, card]): WorkJudged => {
    const ex = boots.map((b) => b.dealt.get(name)! - b.effort.get(name)!);
    return { card, name, dealt: all.dealt.get(name)!, effort: all.effort.get(name)!, excess: all.dealt.get(name)! - all.effort.get(name)!, lo: q(ex, 0.05), hi: q(ex, 0.95) };
  }).sort((a, b) => b.excess - a.excess);
  return { cards, carries: cards.filter((c) => c.excess >= line.work && c.lo > 0).map((c) => c.card), uncredited: all.uncredited, unnamed: total > 0 ? unnamed / total : 0, fights: n };
}

const mean = (xs: readonly number[]): number => (xs.length === 0 ? NaN : xs.reduce((a, b) => a + b, 0) / xs.length);

/** Resamples: the same fight indices for every card, so the median and the ratio keep their pairing. */
const RESAMPLES = 400;

/** A card's excess in one context, and the ratio of the top `k` to the next strongest, with resampled bounds. */
export function judgeContext(context: Context, cards: readonly CardStrength[], hp: number, line: StrengthLine, seed = 1): ContextJudged {
  const read = cards.filter((c) => (context === "starter" ? c.starter : c.drafts) !== null);
  const fightsOf = (c: CardStrength): readonly number[] => (context === "starter" ? c.starter : c.drafts!).fights;
  const n = Math.min(...read.map((c) => fightsOf(c).length));
  if (read.length < 2 || !Number.isFinite(n) || n === 0) return { context, median: NaN, cards: [], carries: [], next: null, times: NaN, timesLo: NaN, fights: 0 };
  const worthAt = (idx: readonly number[]): number[] => read.map((c) => mean(idx.map((i) => fightsOf(c)[i]!)));
  const all = Array.from({ length: n }, (_, i) => i);
  const w = worthAt(all);
  const m = median(w);
  const order = read.map((_, i) => i).sort((a, b) => w[b]! - w[a]!);
  const draw = rng(seed * 7_919 + (context === "starter" ? 1 : 2));
  const boots: number[][] = [];
  for (let b = 0; b < RESAMPLES; b++) {
    const idx = Array.from({ length: n }, () => Math.floor(draw() * n));
    const wb = worthAt(idx);
    const mb = median(wb);
    boots.push(wb.map((x) => x - mb));
  }
  const q = (xs: number[], p: number): number => [...xs].sort((a, b) => a - b)[Math.min(xs.length - 1, Math.max(0, Math.floor(p * xs.length)))]!;
  const judged: CardJudged[] = order.map((i) => {
    const ex = boots.map((bs) => bs[i]!);
    return { card: read[i]!.card, name: read[i]!.name, inStarter: read[i]!.inStarter, worth: w[i]!, excess: w[i]! - m, lo: q(ex, 0.05), hi: q(ex, 0.95) };
  });
  // The smallest group of the strongest cards, at most `line.group`, each at least `times` the strongest card outside it.
  const floor = line.share * hp;
  let carries: string[] = [];
  let next: string | null = judged[1]?.card ?? null;
  let times = NaN;
  let timesLo = NaN;
  for (let k = 1; k <= Math.min(line.group, judged.length - 1); k++) {
    const out = order[k]!;
    const outEx = w[out]! - m;
    const members = order.slice(0, k);
    // The weakest member against the strongest card outside: the ratio, and its resampled 5% bound read as the share of
    // resamples where the member's excess clears `bound` times the outsider's (a ratio over a near-zero excess is unstable).
    const weakest = members[members.length - 1]!;
    const ex = w[weakest]! - m;
    const ratio = outEx > 0 ? ex / outEx : Infinity;
    // The bound: the largest ratio r (to a tenth, up to 20) that the member's excess clears against the outsider's in
    // 95% of resamples, read as excess >= r times the outsider's (a ratio over a near-zero excess is unstable).
    const clears = (r: number): boolean => boots.filter((bs) => bs[weakest]! >= r * bs[out]!).length >= 0.95 * boots.length;
    let lo = 0;
    for (let r = 0.1; r <= 20.001 && clears(r); r += 0.1) lo = Math.round(r * 10) / 10;
    if (k === 1) {
      times = ratio;
      timesLo = lo;
    }
    const material = members.every((i) => w[i]! - m >= floor && boots.filter((bs) => bs[i]! > 0).length >= 0.95 * boots.length);
    if (material && ratio >= line.times && lo >= line.bound) {
      carries = members.map((i) => read[i]!.card);
      next = read[out]!.card;
      times = ratio;
      timesLo = lo;
      break;
    }
  }
  return { context, median: m, cards: judged, carries, next, times, timesLo, fights: n };
}

export function judgeStrength(m: StrengthMeasured, line: StrengthLine): StrengthJudged {
  const contexts = (["starter", "drafts"] as const).map((c) => judgeContext(c, m.cards, m.hp, line, m.seed));
  const work = judgeWork(m.work, line, m.seed);
  const fails: StrengthJudged["fails"][number][] = [];
  // The verdict reads the starter as dealt, where nothing is arranged and every card is read on the same fights. The
  // drafts are printed beside it and decide nothing: which drafts are drawn moves their reading (the lift probe's
  // second pool moved Drive Home there from 1.3 to 2.0 times the next), and a lab fight entered at full health does not
  // see what a card costs a run (it read Raise the Fold far over the rest there, where whole runs that took it won less).
  for (const c of contexts.filter((x) => x.context === "starter"))
    for (const id of c.carries) {
      const j = c.cards.find((x) => x.card === id)!;
      const nx = c.cards.find((x) => x.card === c.next);
      fails.push({ card: id, name: j.name, inStarter: j.inStarter, context: c.context, excess: j.excess, next: nx?.name ?? c.next ?? "none", nextExcess: nx?.excess ?? NaN, times: c.times, timesLo: c.timesLo });
    }
  // A reward card's row in the starter it joins: judged as a starter card's, on the same line.
  const rewardWork = (m.rewardWork ?? [])
    .map((r) => {
      const j = judgeWork(r.work, line, m.seed);
      const row = j.cards.find((c) => c.card === r.card);
      return row === undefined ? null : { row: { ...row, reward: true as const }, fails: j.carries.includes(r.card) };
    })
    .filter((x) => x !== null)
    .sort((a, b) => b.row.excess - a.row.excess);
  const workFails = [...work.cards.filter((c) => work.carries.includes(c.card)), ...rewardWork.filter((r) => r.fails).map((r) => r.row)];
  return { line, contexts, fails, work, workFails, rewardWork: rewardWork.map((r) => r.row) };
}

/**
 * Each reward card's work in the starter with one copy added (HQ's not-built 1): the starter's work read again on the
 * gauntlet's first `fights` fights, the card among the starter's. A card the starter holds already is not read again.
 */
export function rewardWorkOf(x: { readonly game: Game; readonly bot: Bot; readonly starter: Build; readonly gauntlet: Gauntlet; readonly credit: Credit; readonly cards: readonly string[]; readonly fights: number }): { readonly card: string; readonly work: StarterWork }[] {
  const held = new Set(x.starter.deck.map(([c]) => c));
  // The first fights across the cases: the gauntlet's fights, each shuffled fewer times, never more fights than asked.
  const shuffles = Math.max(1, Math.floor(x.fights / Math.max(1, x.gauntlet.fights.length)));
  const g: Gauntlet = { ...x.gauntlet, shuffles: Math.min(shuffles, x.gauntlet.shuffles) };
  return x.cards.filter((c) => !held.has(c)).map((card) => ({ card, work: starterWork({ ...x, starter: { ...x.starter, deck: [...x.starter.deck, [card, false] as const] }, gauntlet: g }) }));
}

// ---------------------------------------------------------------------------------------------------------------------
// The engine it read.

/**
 * What the measure's cache of fights is keyed by, beside the fight itself: the content and the engine. Keyed by the
 * content alone, a gate that found its result stale after a module changed made it again from fights the old module
 * had played (2026-12-10).
 */
export const strengthSalt = (content: string, engine: string): string => `${content}|${engine}`;

/** Where the rules live: core's, the shared modules', and a game's own module beside its content. */
export function engineHash(yardRoot: string, gameDir: string | null): string {
  const dirs = [join(yardRoot, "packages/core/src"), join(yardRoot, "packages/mechanics/src"), ...(gameDir === null ? [] : [join(gameDir, "mechanics")])];
  const h = createHash("sha256");
  for (const dir of dirs) {
    if (!existsSync(dir)) continue;
    const files = readdirSync(dir, { withFileTypes: true, recursive: true })
      .filter((e) => e.isFile() && e.name.endsWith(".ts") && !e.name.endsWith(".test.ts"))
      .map((e) => join(e.parentPath, e.name))
      .sort();
    for (const f of files) h.update(relative(yardRoot, f)).update("\0").update(readFileSync(f)).update("\0");
  }
  return h.digest("hex").slice(0, 16);
}

// ---------------------------------------------------------------------------------------------------------------------
// The measure: in the lab.

export type StrengthInput = {
  /** The lab on the game's fights as they stand: every case, entered at full health. */
  readonly lab: Lab;
  /** The gauntlet of the starter context; the drafts read its cases in turn. */
  readonly gauntlet: Gauntlet;
  readonly starter: Build;
  readonly pool: readonly string[];
  /** The game's dead card (its junk): what stands in a card's slot when the card is out. */
  readonly dead: string;
  /** Every card read: the starter's and the pool's, with what the result prints of each. */
  readonly cards: readonly { readonly card: string; readonly name: string; readonly kind: string; readonly rarity: string }[];
  readonly shape: StrengthShape;
  readonly seed: number;
  readonly log: (line: string) => void;
};

/** The random drafts: the starter and `draftSize` cards drawn from the pool, from the seed. */
export function draftsOf(starter: Build, pool: readonly string[], shape: Pick<StrengthShape, "drafts" | "draftSize">, seed: number): Build[] {
  const draw = rng(seed * 104_729 + 7);
  return Array.from({ length: shape.drafts }, () => Array.from({ length: shape.draftSize }, () => pool[Math.floor(draw() * pool.length)]!).reduce((b, c) => add(b, c), starter));
}

/** Draft `d`'s gauntlet: every `n`-th case from the `d`-th, on the starter context's shuffles and its own seeds. */
export function draftGauntlet(g: Gauntlet, d: number, n: number): Gauntlet {
  const fights = g.fights.filter((_, i) => i % n === d % n);
  return { ...g, fights: fights.length > 0 ? fights : [g.fights[d % g.fights.length]!], seedBase: g.seedBase + 50_000 * (d + 1) };
}

const holds = (b: Build, c: string): boolean => b.deck.some(([x]) => x === c);

/**
 * The deck with the card and the same deck with the game's dead card in its slot: one copy added (as a reward deals it)
 * against the dead card added, when the deck lacks it; one copy of it turned dead, when the deck holds it.
 */
export function pairOf(deck: Build, card: string, dead: string): { readonly with: Build; readonly without: Build } {
  if (!holds(deck, card)) return { with: add(deck, card), without: add(deck, dead) };
  let at = deck.deck.findIndex(([c, u]) => c === card && !u);
  if (at < 0) at = deck.deck.findIndex(([c]) => c === card);
  return { with: deck, without: { ...deck, deck: deck.deck.map((s, i) => (i === at ? ([dead, false] as const) : s)) } };
}

const valueOf = (o: FightOut, death: number): number => (o.won ? o.hpLeft : -death);
const dealtOf = (o: FightOut): number => o.dealt.reduce((a, b) => a + b, 0) / Math.max(1, o.turns);

/** One card's worth over several decks, each on its own gauntlet, pooled fight by fight in deck order. */
async function worthIn(lab: Lab, decks: readonly { readonly deck: Build; readonly g: Gauntlet }[], card: string, dead: string): Promise<Worth> {
  const fights: number[] = [];
  const won: number[] = [];
  const dealt: number[] = [];
  for (const { deck, g } of decks) {
    const p = pairOf(deck, card, dead);
    const [a, b] = await Promise.all([lab.outs(p.with, { gauntlet: g }), lab.outs(p.without, { gauntlet: g })]);
    for (let i = 0; i < Math.min(a.length, b.length); i++) {
      fights.push(valueOf(a[i]!, g.death) - valueOf(b[i]!, g.death));
      won.push((a[i]!.won ? 1 : 0) - (b[i]!.won ? 1 : 0));
      dealt.push(dealtOf(a[i]!) - dealtOf(b[i]!));
    }
  }
  return { fights, won: mean(won), dealt: mean(dealt) };
}

/** Which cards the drafts read: every card, or for a large pool the starter's, the strongest `keep` and an even spread of `keep` more. */
export function draftsRead(order: readonly string[], starter: readonly string[], keep: number): string[] {
  if (order.length <= keep * 3) return [...order];
  const top = order.slice(0, keep);
  const rest = order.slice(keep);
  const spread = Array.from({ length: keep }, (_, i) => rest[Math.floor(((i + 0.5) * rest.length) / keep)]!);
  return [...new Set([...top, ...starter, ...spread])];
}

export async function measureStrength(x: StrengthInput): Promise<{ cards: CardStrength[]; drafts: string[][] }> {
  const inStarter = new Set(x.starter.deck.map(([c]) => c));
  const starterRead = new Map<string, Worth>();
  let done = 0;
  await Promise.all(
    x.cards.map(async (c) => {
      starterRead.set(c.card, await worthIn(x.lab, [{ deck: x.starter, g: x.gauntlet }], c.card, x.dead));
      if (++done % 10 === 0) x.log(`strength: ${done} of ${x.cards.length} cards read in the starter`);
    }),
  );
  const order = [...x.cards].map((c) => c.card).sort((a, b) => mean(starterRead.get(b)!.fights) - mean(starterRead.get(a)!.fights));
  const drafts = draftsOf(x.starter, x.pool, x.shape, x.seed);
  const decks = drafts.map((deck, d) => ({ deck, g: draftGauntlet(x.gauntlet, d, x.shape.drafts) }));
  const inDrafts = new Set(draftsRead(order, [...inStarter], x.shape.keep));
  x.log(`strength: the starter read; drafts ${drafts.map((d) => d.deck.slice(x.starter.deck.length).map(([c]) => c).join("+")).join(" | ")}; ${inDrafts.size} cards read in them`);
  const draftRead = new Map<string, Worth>();
  done = 0;
  await Promise.all(
    [...inDrafts].map(async (c) => {
      draftRead.set(c, await worthIn(x.lab, decks, c, x.dead));
      if (++done % 10 === 0) x.log(`strength: ${done} of ${inDrafts.size} cards read in the drafts`);
    }),
  );
  const cards = x.cards.map((c): CardStrength => ({ ...c, inStarter: inStarter.has(c.card), starter: starterRead.get(c.card)!, drafts: draftRead.get(c.card) ?? null }));
  return { cards, drafts: drafts.map((d) => d.deck.map(([c]) => c)) };
}

// ---------------------------------------------------------------------------------------------------------------------
// The starter's own work: its fights played here, step by step, each step's log read for who took health off foes.

/** Reads one step's log: health taken off foes by source name, and the sources that acted in it (balance.ts walkStep's shape). */
export type Credit = (game: Game, before: GameState, log: readonly never[], names: readonly string[], onDamage: (source: string, n: number) => void) => { readonly sources: ReadonlySet<string> };

/** Actions before a fight is given up as stalled. */
const WORK_CAP = 4000;

type LogNode = { readonly e?: string; readonly block?: string; readonly children?: readonly LogNode[]; readonly [k: string]: unknown };

/**
 * A step's losses that name their source (core loseHp's `by`, on the `hp` event), credited to the card or relic they
 * name, and the step's log without them for the crediting that follows, so none is credited twice. A module's loss
 * with no hit (the third game's press takes a foe's nerve) reads as a status's tick to the balance read's crediting
 * unless its card is named here (HQ's not-built 3).
 */
export function creditNamedLoss(game: Game, before: GameState, log: readonly LogNode[], onDamage: (source: string, n: number) => void): LogNode[] {
  const cards = game.content.cards as Readonly<Record<string, { readonly name: string } | undefined>>;
  const relics = game.content.relics as Readonly<Record<string, { readonly name: string } | undefined>>;
  const nameOf = (by: { readonly src: string; readonly card?: number; readonly relic?: string }): string | null => {
    if ((by.src === "card" || by.src === "habit") && by.card !== undefined) return cards[before.run.deck[by.card as CardUid]?.card ?? ""]?.name ?? null;
    if (by.src === "relic") return relics[by.relic ?? ""]?.name ?? null;
    return null;
  };
  const cardName = (uid: number): string | null => cards[before.run.deck[uid as CardUid]?.card ?? ""]?.name ?? null;
  // A module's event that names the cards behind what it lands, by share (MechAbout.shares; ask only-skating
  // T5-strength-credit): the enemy losses after it in its step that name no card are theirs by share (a hit, or a loss
  // the module names as its own), until a card is played or another event names a source.
  type Shares = readonly { readonly name: string; readonly share: number }[];
  const sharesOf = (x: LogNode): Shares | null => {
    const about = x["about"] as { readonly shares?: readonly { readonly card: number; readonly share: number }[] } | undefined;
    const named = (about?.shares ?? []).flatMap((s) => {
      const name = cardName(s.card);
      return name === null || !(s.share > 0) ? [] : [{ name, share: s.share }];
    });
    return named.length === 0 ? null : named;
  };
  const split = (shares: Shares, n: number): void => {
    const total = shares.reduce((a, s) => a + s.share, 0);
    for (const s of shares) onDamage(s.name, (n * s.share) / total);
  };
  const walk = (entries: readonly LogNode[], inherited: Shares | null): LogNode[] => {
    let shares = inherited;
    return entries.flatMap((x): LogNode[] => {
      if (x.children !== undefined) {
        if (x["block"] === "play") shares = null;
        return [{ ...x, children: walk(x.children, shares) }];
      }
      if (x.e === "mech") shares = sharesOf(x);
      else if (x.e === "triggered") shares = null;
      if (x.e !== "hp") return [x];
      const unit = x["unit"] as { readonly unit: string };
      const delta = x["delta"] as number;
      if (unit.unit !== "enemy" || delta >= 0) return [x];
      const name = x["by"] === undefined ? null : nameOf(x["by"] as { readonly src: string });
      if (name !== null) onDamage(name, -delta);
      else if (shares !== null) split(shares, -delta);
      else return [x];
      return [];
    });
  };
  return walk(log, null);
}

export function starterWork(x: { readonly game: Game; readonly bot: Bot; readonly starter: Build; readonly gauntlet: Gauntlet; readonly credit: Credit }): StarterWork {
  const defs = x.game.content.cards as Readonly<Record<string, CardDef>>;
  const names = Object.values(defs).map((c) => c.name).sort((a, b) => b.length - a.length);
  const costOf = new Map(Object.values(defs).map((c) => [c.name, c.type === "junk" ? 1 : Math.max(1, c.base.cost)]));
  const dealt: Record<string, number>[] = [];
  const effort: Record<string, number>[] = [];
  for (let i = 0; i < x.gauntlet.fights.length; i++)
    for (let k = 0; k < x.gauntlet.shuffles; k++) {
      let state = fightStart(x.game, x.starter, x.gauntlet.fights[i]!, fightSeed(x.gauntlet, i, k));
      x.bot.reset();
      const d: Record<string, number> = {};
      const e: Record<string, number> = {};
      for (let a = 0; a < WORK_CAP && state.screen.screen === "encounter"; a++) {
        const key = x.bot.decide(observe(x.game, state), publicModel(x.game, state)).key;
        const legal = legalAction(x.game, state, key);
        if (legal === null) throw new Error(`strength: ${x.bot.name} chose ${key}, which is not legal`);
        const r = step(x.game, state, legal.action, { events: true });
        if (!r.ok) throw new Error("strength: a legal action was rejected");
        const onDamage = (src: string, n: number): void => void (d[src] = (d[src] ?? 0) + n);
        const rest = creditNamedLoss(x.game, state, r.events as never, onDamage);
        const { sources } = x.credit(x.game, state, rest as never, names, onDamage);
        for (const src of sources) if (costOf.has(src)) e[src] = (e[src] ?? 0) + costOf.get(src)!;
        state = r.state;
      }
      dealt.push(d);
      effort.push(e);
    }
  const copies = new Map<string, number>();
  for (const [c] of x.starter.deck) if (defs[c]?.type !== "junk") copies.set(c, (copies.get(c) ?? 0) + 1);
  return { fights: dealt.length, dealt, effort, cards: [...copies].map(([card, n]) => ({ card, name: defs[card]?.name ?? card, copies: n })) };
}
