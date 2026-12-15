// The probe pack's statuses (T4 unit pack, round 2; synthesis 8.5, 13.1; content/keys.ts): the three the cage writes,
// each a behaviour from core's list (core statuses.ts).
//
// - Cornered: a thing that got out of the cage hits harder for each time it got out, until it is caged (2.6). Core's
//   `hitBonus`, never ticking: the cage's port sets its stacks from the thing's shown hit at `cornerBps` for each time,
//   and it goes with the thing into its cell.
// - Starstruck: its next attack lands softer (Selfie). Core's `dealsLess` at the content's `shakenBps`; it ticks at its
//   side's end with a cap of 1, so it lasts the thing's next move and no longer, however many Selfies land (promise 25:
//   no status lasts a number of turns).
// - The Counting Man's count: every hit after a move he makes or loses lands harder (12.4). Core's `hitBonus`, never
//   ticking, under the classic Grit key, so the turn search's leaf reads it as the hit bonus it is (sim eval.ts
//   `statusValue`).
//
// Spooked, a prize and Hiding are the cage's marks, not statuses (types.ts `CageState`): core's four behaviours hold
// none that only marks. Round 1's Shaken and Riled are the pen's, under the tag beast-v0.5, and the classic Exposed and
// Bleeding it kept for the leaf are gone: the leaf reads a missing key as none (ask T4-leaf-statuses, closed).
//
// Each note opens with its status's name, so two notes under one thing can be told apart, and says what the status does
// in the numbers the pack's tuning states.

import type { StatusDef, StatusTable } from "../../../packages/core/src/index.ts";
import { CAGE_TUNING } from "../mechanics/cage/tuning.ts";
import { COUNTED, CORNERED, STARSTRUCK } from "./keys.ts";

/** The share a basis-point factor says, as a person says it: "half again", "a quarter". */
function share(bps: number): string {
  const said: Readonly<Record<number, string>> = { 2500: "a quarter", 5000: "half", 7500: "three quarters" };
  return said[bps] ?? `${bps / 100}%`;
}

/** The pack's Starstruck factor (`tuning.shakenBps` in content/index.ts): what a Starstruck thing's hit keeps. */
export const STARSTRUCK_BPS = 7500;

const OWN: readonly StatusDef[] = [
  {
    id: CORNERED,
    behaviour: "hitBonus",
    ticks: "never",
    name: "Cornered",
    note: `Cornered: it got out of your cage, and each of its hits lands ${share(CAGE_TUNING.cornerBps)} again as hard for each time, until it is caged`,
  },
  {
    id: STARSTRUCK,
    behaviour: "dealsLess",
    ticks: "sideEnd",
    cap: 1,
    name: "Starstruck",
    // T5 r7, looker-first-timer F12: it softens every hit of the next attack. T5 r9, looker-screen S4: it lasts the
    // thing's next turn whatever it does then (a move lost to a prize spends it), so the note says its turn.
    note: `Starstruck: its hits next turn are ${share(10000 - STARSTRUCK_BPS)} softer`,
  },
  // The Counting Man's count (12.4; LN74: the last boss threatens on his own turns and ramps, never idles).
  { id: COUNTED, behaviour: "hitBonus", ticks: "never", name: "Counted", note: "Counted: every hit lands harder by the count, which never comes down" },
];

/** The game's status table: the cage's three. */
export const STATUSES: StatusTable = OWN;
