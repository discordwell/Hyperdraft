// The probe pack's statuses (T4 unit pack; synthesis 7.5, 11.1): the two the pen writes, each a behaviour from core's
// list (core statuses.ts).
//
// - Shaken: a thing at half its nerve or more hits a quarter softer (core's `dealsLess` at the content's `shakenBps`,
//   7500). It never ticks: the pen sets and clears it by each thing's Fright, at a turn's start and again at the press.
// - Riled: a thing a burst lets out hits harder that turn (`hitBonus`, stacks of half its shown hit for each burst of the
//   fight so far, set by the pen's port: S21). It never ticks: the pen takes it off whole at the next turn's start (T5
//   r3, S13 and N10: ticking at its side's end it read "3 Riled", then "2 Riled" after the hit, then none, a count that
//   moved for no reason). Its note says what a burst at the press will do, since a player sees Riled only as an intent's
//   forecast ("counts its Riled 3 by then") before the burst, and says what the count is (T5 r4, S24 and M11).
//
// Hype and Hiding are the pen's own counts, not statuses (7.5: they have no behaviour of their own). Jumpy, Jitters and
// Netted come with A3's cards that apply them.
//
// The classic Grit, Exposed and Bleeding follow, applied by nothing in this game: the turn search's leaf still reads a
// unit's statuses by the classic four's keys (packages/sim/src/eval.ts `statusValue`), and a table without one makes
// every leaf value NaN, where the greedy and searching players lose every fight in a turn (ask T4-leaf-statuses).
// Shaken is this game's own under the classic key. Nothing puts Bleeding on a thing, which the pen's check holds
// (pen/data.ts `penCheck`).

import type { StatusDef, StatusTable } from "../../../packages/core/src/index.ts";
import { CLASSIC_STATUSES } from "../../../packages/core/src/index.ts";
import { COUNTED, RILED, SHAKEN } from "./keys.ts";

const OWN: readonly StatusDef[] = [
  // Each note opens with its status's name, so two notes under one thing can be told apart.
  { id: SHAKEN, behaviour: "dealsLess", ticks: "never", name: "Shaken", note: "Shaken: with its Fright at half its nerve or more, it hits a quarter softer" },
  { id: RILED, behaviour: "hitBonus", ticks: "never", name: "Riled", note: "Riled: a burst at the press lets it out riled, and each of its hits that turn lands harder by the count; each burst of a fight riles more than the last" },
  // The Counting Man's count (T5 r1, F3; LN74: the last boss threatens on his own turns and ramps, never idles).
  { id: COUNTED, behaviour: "hitBonus", ticks: "never", name: "Counted", note: "Counted: every hit lands harder by the count, which never comes down" },
];

/** The game's status table: the pen's two, then the classic keys the search's leaf reads. */
export const STATUSES: StatusTable = [...OWN, ...CLASSIC_STATUSES.filter((d) => !OWN.some((o) => o.id === d.id))];

/** The pen's own statuses, before the leaf's stand-ins. */
export const OWN_STATUSES: readonly StatusDef[] = OWN;
