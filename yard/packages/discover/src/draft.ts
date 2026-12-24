// The lab's drafter (DESIGN 4.4, A5: "the drafter drafts toward the lab's best legal decks"). A run policy prices each
// card a module fires by its own weight (sim policy.ts `moduleCardKey`); here those weights are set from what the lab
// measured each card worth, so the reference takes the cards the lab's strong decks are made of. The ladder's reference
// reads the game's run policy file (`--policy`), so the drafter lives there and no harness flag changes.

import type { Report } from "./discover.ts";
import { COPIES } from "./stages.ts";

/** One card's worth a copy in HP left at a gauntlet fight's end, as the lab read it: in its shell, in its best build, and the two together. */
export type CardWorth = { readonly card: string; readonly shell: number; readonly best: number | null; readonly worth: number; readonly seeds: number };

/**
 * Each card's worth a copy, over the reports of a pass (one a seed), the mean of the seeds that read it. In the shell:
 * its first copy's own worth where the copies were read, else the copies' worth over their number. In the best build:
 * one copy added, else one copy of those it holds taken out, unless the report's search was blind at the top: there the
 * best build keeps the HP ceiling and a copy reads +0.0 whatever it is (A5 r1, delve seed 1: 13 of 14 cards in the best
 * build read +0.0 [0.0, 0.0]), so its reading is left out. A card read in both is worth their mean: a run's deck starts
 * near the shell and is drafted toward the best build.
 */
export function cardWorths(reports: readonly Report[]): CardWorth[] {
  const by = new Map<string, { shell: number[]; best: number[] }>();
  for (const r of reports) {
    for (const c of r.cards) {
      const e = by.get(c.card) ?? { shell: [], best: [] };
      e.shell.push(c.copies?.marginal[0]?.mean ?? c.weak.mean / COPIES);
      const best = r.blind ? null : (c.strongIn ?? c.strongOut);
      if (best !== null) e.best.push(best.mean);
      by.set(c.card, e);
    }
  }
  const mean = (xs: readonly number[]): number => xs.reduce((a, b) => a + b, 0) / xs.length;
  return [...by].map(([card, e]) => {
    const shell = mean(e.shell);
    const best = e.best.length === 0 ? null : mean(e.best);
    return { card, shell, best, worth: best === null ? shell : (shell + best) / 2, seeds: e.shell.length };
  });
}

/**
 * The run policy's weights with each card's own weight (`moduleCardKey`'s `card.<id>`) set to `scale` times its lab worth,
 * or with that added to the weight it has (`add`), rounded to a hundredth. Adding keeps what the fit learned from the
 * reference's own runs, where a card's worth depends on the deck it joins; on delve, 100 Hard dev runs each, adding 4
 * times the worth won 50 against the fitted policy's 30, and setting it won 36 (A5 r1).
 */
export function draftWeights(weights: Readonly<Record<string, number>>, worths: readonly CardWorth[], scale: number, add = false): Record<string, number> {
  const out: Record<string, number> = { ...weights };
  for (const w of worths) {
    const key = `card.${w.card}`;
    out[key] = Math.round(((add ? (out[key] ?? 0) : 0) + scale * w.worth) * 100) / 100;
  }
  return out;
}
