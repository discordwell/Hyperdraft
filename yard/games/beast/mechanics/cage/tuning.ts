// The cage's numbers and switches at the draft numbers of docs/yard/beast/mechanic/synthesis.md (round 5: sections 2,
// 3, 8.4, 9, 16.5 and 17). A3, A4 and A6 set the game's numbers; these are the probe's. The pack states every key under
// `content.tuning.mech.cage`, so an override or a fork's arm reaches each by path; the module reads them through
// `cageTuning`, never from this constant. Owned by the T4 architect.

import type { Game } from "../../../../packages/core/src/index.ts";
import type { BeastTuning, CageTuning } from "../types.ts";

export const CAGE_TUNING: CageTuning = {
  // 2026-12-12, LN7 (example, loose): "lock this guy in a cage for 100 days": A Hundred Days shuts the thing in the cage that pushes hardest in a cell of its own, whatever the bars, with a hundred days chalked on its door. Round 5 moved its condition from "a loose thing at half its nerve" to "in the cage" (run/changes.tsv).
  hundred: 100,
  // 2.6 and 19, decision 8: the harder arm; 1 a bar is Spare Key and fork door-price's second arm.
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
  // A3 r1 (synthesis 3, B14): The Bullhorn at the boss tier lifts every card of Loud 3 or more as printed by 2, no first.
  bullhorn: 2,
  // A3 r1 (the fixer's F1): 3 Fright for each head past the first a door shuts on. 2026-12-23: 2 for each head, since most
  // doors shut on one thing and gave none.
  chalk: 2,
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
};

/**
 * The pool's rule numbers that `CageTuning` (types.ts, the contract's) has no key for yet, at the synthesis's draft
 * numbers (A3 r1): the integrator moves each under `CageTuning`, so the pack states it under `tuning.mech.cage`.
 * - `scaffoldBars`: each Scaffolding down past the first puts up this many bars at a door that keeps its surplus (B5).
 * - `bullhornAimed`: under The Bullhorn, a card aimed after a big card this turn is this much Louder (B14).
 */
export type CagePoolTuning = { readonly scaffoldBars: number; readonly bullhornAimed: number };
export const CAGE_POOL: CagePoolTuning = { scaffoldBars: 4, bullhornAimed: 1 };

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
