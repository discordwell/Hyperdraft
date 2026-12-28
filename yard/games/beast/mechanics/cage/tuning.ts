// The cage's numbers and switches at the draft numbers of docs/yard/beast/mechanic/synthesis.md (round 5: sections 2,
// 3, 8.4, 9, 16.5 and 17). A3, A4 and A6 set the game's numbers; these are the probe's. The pack states every key under
// `content.tuning.mech.cage`, so an override or a fork's arm reaches each by path; the module reads them through
// `cageTuning`, never from this constant. Owned by the T4 architect.

import type { Game } from "../../../../packages/core/src/index.ts";
import type { BeastTuning, CageTuning } from "../types.ts";

export const CAGE_TUNING: CageTuning = {
  // 2026-12-12, LN7 (example, loose): "lock this guy in a cage for 100 days": A Hundred Days shuts the thing in the cage that pushes hardest in a cell of its own, whatever the bars, with a hundred days chalked on its door. Round 5 moved its condition from "a loose thing at half its nerve" to "in the cage" (run/changes.tsv).
  hundred: 100,
  // 2.6 and 19, decision 8: the harder arm; 1 a bar is Many-Armed Coat and fork door-price's second arm.
  doorPrice: 2,
  door: "held",
  cellBars: "every",
  hypeRule: "none",
  pushBps: 10000,
  hardPush: [0, 0, 0],
  left: "none",
  // sim.py `BITE`: round 4's bite, fork left's third arm.
  bite: { safe: 1, euclid: 1, keter: 2 },
  cornerBps: 5000,
  burstBps: 5000,
  panic: "on",
  bigLoud: 3,
  firstHandBlock: true,
  // 3.1, 3.2 and 8.4's trophies, at their draft numbers.
  tin: 3,
  // 2026-12-24: every Loud, by 1. It lifted the cards printed Loud 3 or more by 2, and the aimed cards after one by 1.
  bullhorn: 1,
  // 2026-12-24: 3 on every loose thing, with a fight's first card and the first after each door. It was 2 for each thing the
  // door shut in, and 2 at the start.
  chalk: 3,
  // A3 r1 (synthesis 6.1): Ring Light's Hype a door, 1 to 2 (d1 404).
  ringLight: 2,
  // A3 r2 (content.fire-census on the game's drafter: no whole run took it, priced at 0.3 dares a fight, the lowest
  // trophy of the pool): a dare deck's Hype comes in larger sums. A draft number, set high.
  pleaser: 5,
  spareKey: 1,
  // A3 r1 (synthesis 3, B8): every card of Loud 3 or more draws as it lands. `popperNth` is read no more (promise 25: no
  // rule fires on a count reaching a number); the integrator drops it from `CageTuning`.
  popperLoud: 3,
  popperNth: 1,
  // 2026-12-28: a third.
  offAir: 3333,
};

/**
 * The pool's rule number that `CageTuning` (types.ts, the contract's) has no key for yet, at the synthesis's draft
 * number (A3 r1): the integrator moves it under `CageTuning`, so the pack states it under `tuning.mech.cage`.
 * - `scaffoldBars`: each Scaffolding down past the first puts up this many bars at a door that keeps its surplus (B5).
 */
export type CagePoolTuning = { readonly scaffoldBars: number };
export const CAGE_POOL: CagePoolTuning = { scaffoldBars: 4 };

/** Shush Storage (deals.ts; its face says both): a card this loud wakes the ones asleep in the cage for the turn, and each of them then pushes this much. */
export const STORAGE = { loud: 2, push: 3 } as const;

/**
 * The Fright a thing gets out of a burst with (2.6): `burstBps` of its nerve, rounded down. cage.short says the rounding
 * from this (words.ts `burstRounding`), so the sentence and the burst cannot part (A1 r2, the verifier's finding 3). It
 * lives here, beside the numbers it reads, so words.ts can read it as it loads whatever order the cage's files load in
 * (rules.ts loads the families, and a family may load value.ts and words.ts before rules.ts is done). `before`: the bursts
 * a thing that wanes has got out of already (types.ts `ThingData.wanes`), each of which halves the nerve it has left,
 * never under 1.
 */
export const burstFright = (nerve: number, t: Pick<CageTuning, "burstBps">, before = 0): number =>
  nerve - Math.max(1, Math.floor((nerve - Math.floor((nerve * t.burstBps) / 10000)) / 2 ** before));

/**
 * How much harder each hit of `hit` lands for a thing that got out `times` times (2.6: `cornerBps` of the hit for each
 * time). 2.6 says "half again as hard" and no rounding, so it rounds down as `sim.py` cuts the hit to a whole (`int`): a
 * Cornered 9 hits 13. A thing that got out keeps one stack at the least, whatever its next hit (a hit of 1, a move with
 * no hit, a prize): the status is on it until it is caged (promise 8). T5 r5 triage F9: a hit of 1 carried 0 stacks, so
 * the screen said "Cornered ends" while the thing was still Cornered.
 */
export const corneredBy = (hit: number, times: number, t: Pick<CageTuning, "cornerBps">): number => (times <= 0 ? 0 : Math.max(1, Math.floor((Math.max(0, hit) * t.cornerBps * times) / 10000)));

/** A share in basis points as a person says it of how hard a thing hits: "half again as hard", "25% harder". */
export const harder = (bps: number): string => (bps === 5000 ? "half again as hard" : bps === 10000 ? "twice as hard" : `${bps / 100}% harder`);

/** One More Crisp (deals.ts): Buffering is never one of the first so many cards of a turn. */
export const CRISP = { safe: 5 } as const;

/** Each game's numbers over the defaults, put together once. */
const tunings = new WeakMap<Partial<CageTuning>, CageTuning>();

/** The cage's tuning in this game: the content's `tuning.mech.cage` over the defaults. */
export function cageTuning(game: Game): CageTuning {
  const own = (game.content.tuning as Partial<BeastTuning>).mech?.cage as Partial<CageTuning> | undefined;
  if (own === undefined) return CAGE_TUNING;
  const kept = tunings.get(own);
  if (kept !== undefined) return kept;
  const all = { ...CAGE_TUNING, ...own };
  tunings.set(own, all);
  return all;
}

/** Party Popper's rule as its words say it (A3 r1, B8: no first): "every card of Loud 3 or more draws a card as it lands". */
export function popperRule(t: Pick<CageTuning, "popperLoud">): string {
  return `every ${t.popperLoud <= 1 ? "loud card" : `card of Loud ${t.popperLoud} or more`} draws a card as it lands`;
}
