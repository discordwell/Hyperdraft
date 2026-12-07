// What a flagged claim says, and whether a reading of it holds. A claim is flagged on the working fights, read again
// by the same pilot on held-out fights, and then by a second pilot on fights of its own (DESIGN.md 4.2, items 3 and
// 4). It holds only when every reading does.

import type { Est } from "./stats.ts";
import { sign } from "./stats.ts";

/** A reading of a claim: it holds, it is open (more fights could decide it), or it fails. */
export type Verdict = "holds" | "open" | "fails";

/**
 * A claim about a number: its side (above zero, or below), and for "far more than its peers" the size a reading must
 * reach, in the unit of `per` (an upgrade is read per copy upgraded). A claim with no bar is a claim about a sign.
 */
export type Test = { readonly side: 1 | -1; readonly bar: number | null; readonly per: number };

export const SIGN_UP: Test = { side: 1, bar: null, per: 1 };
export const SIGN_DOWN: Test = { side: -1, bar: null, per: 1 };

/**
 * Whether `e` holds the claim. On its side means the interval clear of zero on that side; with a bar, the mean must
 * also reach the bar. Open: the mean is on the claim's side and the interval still reaches what the claim needs.
 */
export function verdict(e: Est, t: Test): Verdict {
  // Every number turned to the claim's side, so above zero is on it.
  const s = t.side;
  const mean = (s * e.mean) / t.per;
  const near = (s === 1 ? e.lo : -e.hi) / t.per;
  const far = (s === 1 ? e.hi : -e.lo) / t.per;
  const need = t.bar === null ? 0 : s * t.bar;
  if (near > 0 && mean >= need) return "holds";
  if (mean > 0 && far >= need) return "open";
  return "fails";
}

/** A card's uses as one reading: what its play adds, and what its text on being spent adds. */
export type UseReading = { readonly play: Est; readonly spent: Est };

/**
 * "Being spent is worth more than its play": the spent text above zero, and above the play. The held-out reading used
 * to test the spent text's sign alone, so a card a pilot never plays (its play worth exactly nothing) and a card whose
 * play is worth far more both held it.
 */
export function spendVerdict(r: UseReading): Verdict {
  const ahead = r.spent.mean > Math.max(0, r.play.mean);
  if (!ahead) return "fails";
  return verdict(r.spent, SIGN_UP);
}

/** Why a claim does not hold, by the reading that failed it. */
export type Failed = "held-out" | "size" | "second pilot";

/** The reason a held-out reading failed: short of the bar with the sign right, or the sign itself. */
export function failedBy(e: Est, t: Test): Failed {
  return t.bar !== null && sign(e) === t.side ? "size" : "held-out";
}

/** A reading of a claim: the number shown in the report, and its verdict. */
export type Judged = { readonly est: Est; readonly verdict: Verdict; readonly failed: Failed };

export function judged(est: Est, t: Test): Judged {
  return { est, verdict: verdict(est, t), failed: failedBy(est, t) };
}

export function judgedUse(r: UseReading): Judged {
  return { est: r.spent, verdict: spendVerdict(r), failed: "held-out" };
}
