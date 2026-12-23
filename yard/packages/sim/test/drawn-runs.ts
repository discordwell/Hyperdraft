// Made-up rows of runs for the tests of what cards are worth.

import type { KitFight, KitRow } from "../src/kit-row.ts";
import { unit } from "../src/model.ts";

/** A made-up roll: the same for the same numbers. */
export const roll = (...of: readonly number[]): number => unit(of.reduce((s, x) => s * 1009 + x, 7) >>> 0);

export const fight = (act: number, id: string, hpIn: number, hpOut: number): KitFight => ({ act, day: act * 10, case: id, name: `The ${id}`, tier: "normal", hpIn, hpOut, maxHp: 80, turns: 4, won: hpOut > 0 });

export function row(seed: number, fights: readonly KitFight[], over: Partial<KitRow> = {}): KitRow {
  const last = fights.at(-1)!;
  const lost = !last.won;
  return {
    v: 1, game: "made-up", commit: "c", player: "p", seed, difficulty: "hard", salt: 0, result: lost ? "lost" : "won", act: last.act, day: last.day, seconds: 1,
    end: lost ? { case: last.case, name: last.name, tier: last.tier, hpIn: last.hpIn, maxHp: last.maxHp } : null,
    fights, cards: [], rests: [], forks: [], gifts: [], deck: [], relics: [], plays: "x", kit: "k", ...over,
  };
}

const CARDS = Array.from({ length: 30 }, (_, i) => `card${i}`);

/** Runs whose cards are drawn at random, one taken with chance `take`; a run gets further by what the cards it took are worth, and by luck. */
export function drawnRuns(n: number, take: number, worth: (card: string) => number): KitRow[] {
  return Array.from({ length: n }, (_, seed) => {
    const cards = Array.from({ length: 10 }, (_, k): KitRow["cards"][number] => {
      const offered = [0, 1, 2].map((j) => CARDS[Math.floor(roll(seed, k, j) * CARDS.length)]!);
      const took = roll(seed, k, 5) < take ? offered[Math.floor(roll(seed, k, 6) * 3)]! : null;
      return { act: 1 + Math.floor(k / 4), from: "reward", offered, took };
    });
    const far = cards.reduce((s, c) => s + (c.took === null ? 0 : worth(c.took)), 0) + roll(seed, 77) * 4;
    return row(seed, [fight(1, "gate", 60, 50)], { cards, result: far > 5 ? "won" : "lost", act: Math.max(1, Math.min(3, Math.ceil(far))), day: Math.round(far * 100) });
  });
}
