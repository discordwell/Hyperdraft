// The fall's counts (T4 unit fall-value; the architect's header, 2026-12-19; 14.4's table is the spec, LN2078). Five
// of the plan's six (the sixth, inks, is the ink's): each with `read`, `set`, `says` (14.4's words) and the claims,
// corrected where play does not show them. In short:
//   mana      on fight; `mechanic: "mana"`; `play` at `card`; `empties: "turn-end"` (promise 1);
//   fall      on fight; `mechanic: "the fall"`; `hurts` at `turn-end` and at `card`, `count` at `foes`, and (corrected)
//             `play` and `objective` at `turn-end`;
//   grown     on foe;   `mechanic: "the fall"`; `costs` at `foes`, `keeps` at `turn-end`;
//   put-down  on fight; `mechanic: "the fall"`; `hurts` and `out` at `turn-end`; `empties: "turn-end"`; (corrected) raised by a card only;
//   bold      on foe;   no core mechanic; `costs` at `foes`.
// `lands` where a count lands at a known size (X4-contract's CountDef). No count names a core mechanic "ink" (LN2078).
//
// Corrections to 14.4, each read from play (test/counts.test.ts; and the sim's reading of whole runs on the tests'
// fixture, greedy, 12 runs with the makers and Heat sources in the deck):
// - put-down is raised only by a card: her dead and her Tend in the strikes are put down after any step could read
//   them, since the round's end empties the count, and what dies in the hunt's turn is the next turn's start's to
//   empty. 14.4's `turn` raise is never seen (0 of 8 fights it stood in), so it is not claimed; the turn's end lowers it.
// - put-down's vent fells the hunter, and every kin flees with it: `out` at `turn-end`, which play shows most (11 in
//   the same reading, a foe each, beside `hurts` at `turn-end` 4), so it is claimed beside `hurts`.
// - the fall's Eat order is refused on an empty fall (payload.ts `problem`), so taking the fall away refuses the turn's
//   end she chose: `play` at `turn-end`; and the turn she plays instead strikes where she would have eaten, so the
//   hunter's health moves otherwise: `objective` at `turn-end`, the move play shows most (39 steps of 321, beside
//   `hurts` at `card` 20 and at `turn-end` 4). Eating rather than striking is the fall's own decision (14.4's "eat it,
//   burn it, or leave it to the hunt").
// None states `lands`: each count's work shows on the step it moves, or on the foes' turn right after.

import type { CountDef, EncSim, EnemyUid } from "../../../../packages/core/src/index.ts";
import { changeStacks, enemyByUid } from "../../../../packages/core/src/index.ts";
import { STATUS } from "../../content/keys.ts";
import type { FallState, Source } from "../types.ts";
import { COLOURS } from "../types.ts";
import { isKin } from "./round.ts";
import { theHunter } from "./floor.ts";
import { fallTuning } from "./tuning.ts";

/** The core mechanics the counts belong to, by the plan's words (LN2078: mana and the fall; Bold and the inks none). */
export const CORE_MECHANICS = ["mana", "the fall"] as const;

/** The counts' ids, in 14.4's order. */
export const FALL_COUNT_IDS = ["mana", "fall", "grown", "put-down", "bold"] as const;

/** The sources whose mana is not in the pool: a seam stands ready until a cost spends it (mana.ts). */
const openSeams = (s: FallState): Source[] => s.sources.filter((x) => !x.rested && x.colours.length > 1);

/**
 * The mana she may spend now: the pool, and each seam that stands ready while it is her turn. Once her turn has ended
 * the pool is gone (round.ts) and a seam left ready gives nothing more: the next turn's start readies every source again.
 */
export function manaNow(es: EncSim, s: FallState): number {
  const pool = s.mana.glow + s.mana.drift + s.mana.heat + s.mana.any;
  return pool + (es.enc.phase === "player" ? openSeams(s).length : 0);
}

/** Mana set to `n`, as a card or a rule would: more comes as mana of any colour; less takes `any`, then the pool's colours, then rests the seams laid last. */
function setMana(es: EncSim, s: FallState, n: number): void {
  let over = manaNow(es, s) - Math.max(0, n);
  if (over < 0) {
    s.mana.any += -over;
    return;
  }
  const take = (have: number): number => {
    const t = Math.min(have, over);
    over -= t;
    return have - t;
  };
  s.mana.any = take(s.mana.any);
  for (const c of COLOURS) s.mana[c] = take(s.mana[c]);
  for (const seam of [...openSeams(s)].reverse()) {
    if (over <= 0) break;
    seam.rested = true;
    over -= 1;
  }
}

/** Each standing foe's number by uid, for a count on each foe. */
function perFoe(es: EncSim, of: (uid: EnemyUid) => number): Record<number, number> {
  const out: Record<number, number> = {};
  for (const e of es.enc.enemies) if (e.hp > 0) out[e.uid as number] = of(e.uid);
  return out;
}

/** A foe's Grown set to `n`: its strikes by the status, and a kin's toughness (its health and most health) with it. */
function setGrown(es: EncSim, s: FallState, n: number, foe: EnemyUid): void {
  const e = enemyByUid(es, foe);
  if (e === null) return;
  const was = s.grown[String(foe)] ?? 0;
  const to = Math.max(0, n);
  const delta = to - was;
  if (delta === 0) return;
  if (to === 0) delete s.grown[String(foe)];
  else s.grown[String(foe)] = to;
  changeStacks(es, { unit: "enemy", uid: foe }, STATUS.grown, delta);
  if (isKin(es, e)) {
    // A kin grows +1/+1 a bite (foes.ts): its toughness is its health. It keeps at least 1, as the bites took none.
    (e as { maxHp: number }).maxHp = Math.max(1, e.maxHp + delta);
    e.hp = Math.max(1, Math.min(e.maxHp, e.hp + delta));
  }
}

/** The rises of Bold whose sum is `n`: under `rising` the k-th rise is k, so the most k with k(k+1)/2 at most `n`; under `flat`, `n`. */
export function boldTimes(rising: boolean, n: number): number {
  if (!rising) return Math.max(0, n);
  let k = 0;
  while (((k + 1) * (k + 2)) / 2 <= n) k += 1;
  return k;
}

/** The hunter's Bold set to `n`, the sum of its rises: its strikes by the status, and the rises it took to come to it. */
function setBold(es: EncSim, s: FallState, n: number, foe: EnemyUid): void {
  if (theHunter(es) !== foe) return;
  const to = Math.max(0, n);
  const delta = to - s.boldSum;
  if (delta === 0) return;
  s.boldSum = to;
  s.bold = boldTimes(fallTuning(es.game).bold === "rising", to);
  changeStacks(es, { unit: "enemy", uid: foe }, STATUS.bold, delta);
}

const COUNTS: readonly CountDef<FallState>[] = [
  {
    id: "mana",
    name: "mana",
    on: "fight",
    read: (es, s) => manaNow(es, s),
    set: (es, s, n) => setMana(es, s, n),
    says: "Each source gives me one of its colour a turn; what I don't spend is gone.",
    claims: { raisedBy: ["turn", "card"], loweredBy: ["card", "turn"], does: [{ move: "play", when: "card" }] },
    mechanic: "mana",
    empties: "turn-end",
  },
  {
    id: "fall",
    name: "the fall",
    on: "fight",
    read: (_es, s) => s.fall,
    set: (_es, s, n) => {
      s.fall = Math.max(0, n);
    },
    says: "What died sinks here; whoever eats first grows.",
    claims: {
      raisedBy: ["turn", "card"],
      loweredBy: ["turn", "card"],
      does: [
        { move: "hurts", when: "turn-end" },
        { move: "hurts", when: "card" },
        { move: "count", when: "foes" },
        { move: "play", when: "turn-end" },
        { move: "objective", when: "turn-end" },
      ],
    },
    mechanic: "the fall",
  },
  {
    id: "grown",
    name: "Grown",
    on: "foe",
    read: (es, s) => perFoe(es, (uid) => s.grown[String(uid)] ?? 0),
    set: (es, s, n, foe) => {
      if (foe !== undefined) setGrown(es, s, n, foe);
    },
    says: "What it ate, and the hunter's Grow, make it that much bigger till the fight ends.",
    claims: {
      raisedBy: ["turn"],
      loweredBy: [],
      does: [
        { move: "costs", when: "foes" },
        { move: "keeps", when: "turn-end" },
      ],
    },
    mechanic: "the fall",
  },
  {
    id: "put-down",
    name: "put down by you this turn",
    on: "fight",
    read: (_es, s) => s.putDown,
    set: (_es, s, n) => {
      s.putDown = Math.max(0, n);
    },
    says: "What my side put into the fall this turn, my dead and my food: the Keeper vents that much.",
    claims: { raisedBy: ["card"], loweredBy: ["turn"], does: [{ move: "hurts", when: "turn-end" }, { move: "out", when: "turn-end" }] },
    mechanic: "the fall",
    empties: "turn-end",
  },
  {
    id: "bold",
    name: "Bold",
    on: "foe",
    read: (es, s) => {
      const hunter = theHunter(es);
      return hunter === null ? {} : { [hunter as number]: s.boldSum };
    },
    set: (es, s, n, foe) => {
      if (foe !== undefined) setBold(es, s, n, foe);
    },
    says: "A turn that costs it no health, while one of mine that could strike did not eat, makes it braver, and braver faster each time.",
    claims: { raisedBy: ["turn"], loweredBy: [], does: [{ move: "costs", when: "foes" }] },
  },
];

export function fallCounts(): readonly CountDef<FallState>[] {
  return COUNTS;
}
