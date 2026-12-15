// The strength measure at the tiers a run reaches (ledger LN70; the second game's ask T5-strength-tier). The strength
// measure (strength.ts) reads every card at the starter's tier, so a card that breaks the game once a run has raised its
// cards (the second game's Temper: three worked edges lift it six tiers in its own Work) reads as a weak card there.
// Here each card is read again in the starter raised to each tier the run's growth gives by the second act, the card
// itself at that tier, against the game's dead card in its place, on the same fights: the starter context of the strength
// measure, at a tier. The judgement is the strength measure's own (`judgeContext`), tier by tier.
//
// Which tiers: from the game's own data. A card can be raised from the starter's tier (`Tuning.starterTier`) to the top
// (`Tuning.topTier`); the tiers read are those the decks of the strongest player's whole runs hold by the second act's
// boss (the highest tier any of their cards stands at there), every tier to the top where no run reached that boss, and
// the one tier above the starter's, with no run played, where that is the top (any upgrade reaches it).
//
// Set aside: a deck raised as one run raised it (a card here stands at the tier with every card of the starter, the deck
// a run that raised it evenly would hold; a focused run raises a few cards higher and leaves the rest), and the drafts.

import type { FightStamps } from "./fight-standing.ts";
import type { Making } from "./standing.ts";
import type { CardDef, CaseDef, Difficulty, Game } from "@yard/core";
import { starterTier, topTier } from "@yard/core";
import type { BotSpec, CaseBoard, GameRef, Overrides } from "@yard/sim";
import { chunk, runJob, seedsOf } from "@yard/sim";
import type { Lab } from "./arms.ts";
import type { CardStrength, ContextJudged, StrengthLine, Worth } from "./strength.ts";
import { judgeContext } from "./strength.ts";
import type { Build, FightOut, Gauntlet, Slot } from "./types.ts";

/** Where the tiers read came from: the decks at the second act's boss, or the top where no run reached it. */
export type TiersFrom = { readonly from: "runs"; readonly runs: number; readonly boards: number; readonly act: number } | { readonly from: "top"; readonly runs: number; readonly act: number } | { readonly from: "one-up"; readonly act: number };

/** One tier's reading: every card at that tier in the starter raised to it. */
export type TierReading = { readonly tier: number; readonly cards: readonly CardStrength[] };

export type StrengthTiers = {
  readonly tool: "discover:strength-tiers";
  readonly game: string;
  readonly contentHash: string;
  readonly engineHash: string;
  readonly difficulty: Difficulty;
  readonly starterTier: number;
  readonly topTier: number;
  readonly from: TiersFrom;
  readonly hp: number;
  readonly fights: number;
  readonly tiers: readonly TierReading[];
  readonly spent: { readonly fights: number; readonly threadHours: number };
  /** What its readings rest on, how they were come by, and when (changed-only, fight-standing.ts); absent before 2026-12-14. */
  readonly stamps?: FightStamps;
  readonly making?: Making;
  readonly at?: string;
};

/** The highest tier any non-junk card of a board's deck stands at. */
export function deckTier(game: Game, board: CaseBoard): number {
  const defs = game.content.cards as Readonly<Record<string, CardDef>>;
  const st = board.board ?? null;
  if (st === null) return starterTier(game);
  return Math.max(starterTier(game), ...Object.values(st.run.deck).filter((c) => defs[c.card]?.type !== "junk").map((c) => c.tier));
}

/**
 * The tiers above the starter's that the run's growth gives by act `act`'s boss: the highest tier a deck at that boss
 * holds, over the strongest player's whole runs (confirm seeds); every tier to the top where no run reached it.
 */
export async function tiersReached(x: { readonly game: Game; readonly ref: GameRef; readonly spec: BotSpec; readonly difficulty: Difficulty; readonly overrides: Overrides; readonly runs: number; readonly act: number }): Promise<{ readonly tiers: number[]; readonly from: TiersFrom }> {
  const s = starterTier(x.game);
  const top = topTier(x.game);
  const above = (to: number): number[] => Array.from({ length: Math.max(0, to - s) }, (_, i) => s + 1 + i);
  if (top <= s) return { tiers: [], from: { from: "top", runs: 0, act: x.act } };
  // One tier above the starter's is what any upgrade gives: no run need be played to know a run can reach it.
  if (top === s + 1) return { tiers: [top], from: { from: "one-up", act: x.act } };
  const bosses = new Set(Object.values(x.game.content.cases as Readonly<Record<string, CaseDef>>).filter((c) => c.tier === "boss" && c.act === x.act).map((c) => c.id as string));
  const boards: CaseBoard[] = [];
  if (bosses.size > 0 && x.runs > 0)
    for (const seeds of chunk(seedsOf("confirm", x.runs), 4)) boards.push(...((await runJob({ kind: "caseHarvest", input: { game: x.ref, spec: x.spec, seeds, difficulty: x.difficulty, overrides: x.overrides, tiers: ["boss"] } } as never)) as CaseBoard[]).filter((b) => bosses.has(b.caseId)));
  if (boards.length === 0) return { tiers: above(top), from: { from: "top", runs: x.runs, act: x.act } };
  const reached = Math.min(top, Math.max(...boards.map((b) => deckTier(x.game, b))));
  return { tiers: above(reached), from: { from: "runs", runs: x.runs, boards: boards.length, act: x.act } };
}

/** The starter with every card but junk at `tier`. */
export function raised(game: Game, starter: Build, tier: number): Build {
  const defs = game.content.cards as Readonly<Record<string, CardDef>>;
  return { ...starter, deck: starter.deck.map(([c, u]): Slot => (defs[c]?.type === "junk" ? [c, u] : [c, false, tier])) };
}

const valueOf = (o: FightOut, death: number): number => (o.won ? o.hpLeft : -death);
const dealtOf = (o: FightOut): number => o.dealt.reduce((a, b) => a + b, 0) / Math.max(1, o.turns);
const mean = (xs: readonly number[]): number => (xs.length === 0 ? NaN : xs.reduce((a, b) => a + b, 0) / xs.length);

/** A card's worth at `tier`: the raised starter with the card at the tier against it with the dead card, fight by fight. */
async function worthAt(lab: Lab, deck: Build, g: Gauntlet, card: string, dead: string, tier: number): Promise<Worth> {
  const withIt: Build = { ...deck, deck: [...deck.deck, [card, false, tier]] };
  const without: Build = { ...deck, deck: [...deck.deck, [dead, false]] };
  const [a, b] = await Promise.all([lab.outs(withIt, { gauntlet: g }), lab.outs(without, { gauntlet: g })]);
  const fights: number[] = [];
  const won: number[] = [];
  const dealt: number[] = [];
  for (let i = 0; i < Math.min(a.length, b.length); i++) {
    fights.push(valueOf(a[i]!, g.death) - valueOf(b[i]!, g.death));
    won.push((a[i]!.won ? 1 : 0) - (b[i]!.won ? 1 : 0));
    dealt.push(dealtOf(a[i]!) - dealtOf(b[i]!));
  }
  return { fights, won: mean(won), dealt: mean(dealt) };
}

/** Every card read at each tier, in the starter raised to it. */
export async function measureTiers(x: { readonly game: Game; readonly lab: Lab; readonly gauntlet: Gauntlet; readonly starter: Build; readonly dead: string; readonly cards: readonly { readonly card: string; readonly name: string; readonly kind: string; readonly rarity: string }[]; readonly tiers: readonly number[]; readonly log: (line: string) => void }): Promise<TierReading[]> {
  const inStarter = new Set(x.starter.deck.map(([c]) => c));
  const out: TierReading[] = [];
  for (const tier of x.tiers) {
    const deck = raised(x.game, x.starter, tier);
    const cards = await Promise.all(x.cards.map(async (c): Promise<CardStrength> => ({ ...c, inStarter: inStarter.has(c.card), starter: await worthAt(x.lab, deck, x.gauntlet, c.card, x.dead, tier), drafts: null })));
    x.log(`tiers: ${cards.length} cards read at tier ${tier}`);
    out.push({ tier, cards });
  }
  return out;
}

/** Each tier judged as the strength measure judges the starter. */
export function judgeTiers(m: StrengthTiers, line: StrengthLine, seed = 1): readonly { readonly tier: number; readonly judged: ContextJudged }[] {
  return m.tiers.map((t) => ({ tier: t.tier, judged: judgeContext("starter", t.cards, m.hp, line, seed + t.tier) }));
}
