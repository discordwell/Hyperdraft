// The counts the line keeps on a fight's screen (unit line-value; 13.6; BRIEF 5.33, LN172, LN174, LN177): `line`,
// `ridden`, `hold` and `spin`, each with how to read and set it, the sentence from 13.6, what that sentence
// claims, and its core mechanic ("the line", "spin"; 13.1); and `sand`, the lord's mark on her next landing, which the
// screen shows and no core mechanic owns (the T4 verifier's finding 21: it was a number on the screen with no count). The probes stage reads them in play
// (`content.counts-explained`, `content.count-twice`); test/counts.test.ts shows each claim on a fight.
//
// Each count reads what the screen shows (observe.ts `LineView`): the line's count before spin, readers read now
// (`landing.ts` `lineCount`); Ridden; Hold left and Hold spent; the half turns the line lands with, Wind Ups in them
// (`landingHalf`; the screen says them in degrees). Each `set` leaves a state the rules reach, as a card or a rule
// makes it:
// - the line to 0 is a new empty line (`freshLine`), as a polish or a heave that takes the last trick leaves it (its
//   spin, Ridden and closing in go with its tricks); lower, its last tricks go, as a polish takes them; higher, a plain
//   trick held by no card joins it with the rest (as Wire Pads keeps a bailed line's third, ride.ts);
// - Ridden moves closing in with it on every foe (13.4: closing in is Ridden, drawn on the foe), as a ride sets it;
// - spin to fewer half turns takes the Wind Ups first, as a landing counts them last.
//
// The line is emptied at the turn's end by the turn's own rule, land or ride: a landing spends it, and only a ride keeps
// it. So it states `empties` (T5: the reading of fights that cannot end read her own landing, turn after turn, as her
// work undone, and called a lost boss fight a soft lock; promise 22 keeps a line she can always land). Ridden, Hold and
// spin go with a landing too, but a ride keeps them, and no turn's end empties them by rule.
//
// This file does not import index.ts: index.ts reads `lineCounts()` as the engine asks, and a cycle through it would
// read the list before this file has run.

import type { CountDef, EncSim } from "../../../../packages/core/src/index.ts";
import type { LineState } from "../types.ts";
import { landingHalf, lineCount } from "./landing.ts";
import { closeIn, closingFor } from "./ride.ts";
import { freshLine } from "./state.ts";
import { lineTuning } from "./tuning.ts";

/** The line's core mechanics, by the names its counts give them (13.1): the line, and spin. */
export const CORE_MECHANICS = ["the line", "spin"] as const;
export type CoreMechanic = (typeof CORE_MECHANICS)[number];

/** The ids of the counts the line declares, in 13.6's order. */
export const LINE_COUNT_IDS = ["line", "ridden", "hold", "spin", "sand"] as const;
export type LineCountId = (typeof LINE_COUNT_IDS)[number];

/** A trick a count's `set` adds to the line: plain, held by no card (card uids count from 1). */
const SET_UID = 0;
const SET_KEY = "line";

const whole = (n: number): number => Math.max(0, Math.round(n));

/** The line's count set to `n`: its last tricks go while it is over, then a plain trick makes up what it lacks; 0 is a new empty line. */
export function setLine(es: EncSim, s: LineState, n: number): void {
  const want = whole(n);
  while (s.tricks.length > 0 && lineCount(es, s) > want) s.tricks.pop();
  if (s.tricks.length === 0) freshLine(es, s);
  const now = lineCount(es, s);
  if (now < want) s.tricks.push({ uid: SET_UID, key: SET_KEY, tier: 0, kind: null, adds: want - now });
}

/** Ridden set to `n`, every foe's closing in with it, as a ride sets it (ride.ts `closeIn`). */
export function setRidden(es: EncSim, s: LineState, n: number): void {
  s.ridden = whole(n);
  closeIn(es, closingFor(lineTuning(es.game), s.ridden));
}

/** The half turns the line lands with set to `n`: the Wind Ups that count go first when it is lower, the wound half turns take the rest. */
export function setSpin(s: LineState, n: number): void {
  const want = whole(n);
  const wound = landingHalf(s) - s.half;
  if (want < wound) {
    s.windUps = want;
    s.half = 0;
    return;
  }
  s.half = want - wound;
}

export function lineCounts(): readonly CountDef<LineState>[] {
  return [
    {
      id: "line",
      name: "the line",
      on: "fight",
      read: (es, s) => lineCount(es, s),
      set: (es, s, n) => setLine(es, s, n),
      says: "Everything I've done is in the air until I land it.",
      claims: { raisedBy: ["card"], loweredBy: ["turn"], does: [{ move: "hurts", when: "turn-end" }] },
      mechanic: "the line",
      empties: "turn-end",
    },
    {
      id: "ridden",
      name: "ridden",
      on: "fight",
      read: (_es, s) => s.ridden,
      set: (es, s, n) => setRidden(es, s, n),
      says: "The longer I hold it, the harder they hit.",
      claims: { raisedBy: ["turn"], loweredBy: ["turn"], does: [{ move: "costs", when: "foes" }] },
      mechanic: "the line",
    },
    {
      id: "hold",
      name: "Hold",
      on: "fight",
      read: (_es, s) => s.hold,
      set: (_es, s, n) => {
        s.hold = whole(n);
        s.gripHold = Math.min(s.gripHold, s.hold);
      },
      says: "A grab keeps my line through their turn when a hit gets through, and with Grip that hit is smaller.",
      // 13.6 says a card raises it (a grab). Play shows the turn too: with Grip or Slate Grip Tape a line that spent its
      // Hold lands and the new line starts with one (the pack's 12 dev Hard runs: the turn in 3 fights, no grab played).
      // T5 (counts-explained): play shows Grip's cut of the held hit saving her health, so the sentence says it.
      claims: {
        raisedBy: ["card", "turn"],
        loweredBy: ["turn"],
        does: [
          { move: "count", when: "foes" },
          { move: "guards", when: "foes" },
        ],
      },
      mechanic: "the line",
    },
    {
      id: "spin",
      name: "spin",
      on: "fight",
      read: (_es, s) => landingHalf(s),
      set: (_es, s, n) => setSpin(s, n),
      says: "Every half turn adds a quarter. Land a 720 and it's four times, and the gods let one go.",
      claims: {
        raisedBy: ["card"],
        loweredBy: ["turn"],
        does: [
          { move: "hurts", when: "turn-end" },
          { move: "count", when: "turn-end" },
        ],
      },
      mechanic: "spin",
    },
    {
      id: "sand",
      name: "sand",
      on: "fight",
      read: (_es, s) => s.sand,
      set: (_es, s, n) => void (s.sand = whole(n)),
      says: "Sand in my wheels takes that much off my next landing.",
      // Thrown in their turn, gone with the landing it takes from; taken away, the landing takes more of the fight.
      claims: { raisedBy: ["turn"], loweredBy: ["turn"], does: [{ move: "objective", when: "turn-end" }] },
    },
  ] satisfies readonly (CountDef<LineState> & { readonly id: LineCountId; readonly mechanic?: CoreMechanic })[];
}
