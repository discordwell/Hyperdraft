// How far a failing verdict is from its line, in the interval it was read with: what orders the findings of one kind, and
// what the progress rule reads (DESIGN 2.5).

import type { Verdict } from "../checks/types.ts";

/** A band's line in targets.ts: a number, a range, or none. */
export type Line = number | readonly [number, number] | null;

/** `half`: half its interval, or 0. */
export type Gap = { check: string; size: number; half: number };

export function gapOf(v: Verdict, line: Line): Gap {
  if (typeof v.value === "number" && line !== null) {
    const [lo, hi] = typeof line === "number" ? [line, line] : line;
    const size = v.value < lo ? lo - v.value : v.value > hi ? v.value - hi : 0;
    const half = v.interval ? Math.abs(v.interval[1] - v.interval[0]) / 2 : 0;
    return { check: v.check, size, half };
  }
  return { check: v.check, size: Math.max(1, v.faults?.length ?? 0), half: 0 };
}

export const inIntervals = (g: Gap): number => (g.half > 0 ? g.size / g.half : g.size);
export const worstOf = (gaps: readonly Gap[]): Gap | null => gaps.reduce<Gap | null>((w, g) => (w === null || inIntervals(g) > inIntervals(w) ? g : w), null);

/** Whether a round moved the last round's worst gap by more than the interval (2.5). The first round is not flat. */
export function moved(previous: Gap | null, now: readonly Gap[]): boolean {
  if (previous === null) return true;
  const cur = now.find((g) => g.check === previous.check);
  const half = cur?.half ?? previous.half;
  return previous.size - (cur?.size ?? 0) > half;
}
