// Pelagic's statuses (T4 unit pack, round 1, 2026-12-19; docs/yard/pelagic/mechanic/synthesis.md 8.4): the eight a
// fight's screen shows, each applied and read. Five stand on a chassis unit (Maren, a foe) and are the pack's status
// table (`Game.statuses`); New, Tapped and Glowing stand on what the fall keeps itself (a follower, a kin, the floor) and are
// the fall's own view of its state (mechanics/fall/observe.ts), never a chassis status.
//
// Each of the five takes a behaviour from core's list only so the chassis can carry its stacks. Grown is
// `hitBonus`: a foe's shown strike is the strike that comes (promise 8; the architect's choice). The other four are
// marks the fall and the ink read, and do nothing in core's hit: they are `takesMore`, which the pack's tuning holds
// at no change (`exposedBps` 10000, content/index.ts). Each says what it does in its own note, so the text game never
// words it from that stand-in behaviour.

import type { StatusDef, StatusTable } from "../../../packages/core/src/index.ts";
import { FALL_TUNING } from "../mechanics/fall/tuning.ts";
import { STATUS, STATUSES_SHOWN } from "./keys.ts";

/** Grown's note under the built tuning: what a foe ate, and for the hunter its Grow and a long fight's growth. */
const GROWN_NOTE =
  FALL_TUNING.late === null
    ? "How much this one has eaten this fight, and for the hunter its Grow too: that much bigger till the fight ends."
    : `How much this one has eaten this fight, and for the hunter its Grow and ${FALL_TUNING.late.grow} a turn from turn ${FALL_TUNING.late.from} too: that much bigger till the fight ends.`;

/** Where each status of 8.4 stands: on a chassis unit (the table's), or in the fall's own state (its view's). */
export type ShownOn = "chassis" | "fall";

const mark = (id: string, name: string, ticks: StatusDef["ticks"], note: string): StatusDef => ({ id, behaviour: "takesMore", ticks, name, note });
const bonus = (id: string, name: string, note: string): StatusDef => ({ id, behaviour: "hitBonus", ticks: "never", name, note });

/**
 * The pack's status table, in 8.4's order. Grown is the one `hitBonus` status, so core's `hitBonusStatus` (a foe's own
 * growth) is Grown. Dazzled and Grabbed last the round: they drop as the hunt's side ends its turn.
 */
export const STATUSES: StatusTable = [
  bonus(STATUS.grown, "Grown", GROWN_NOTE),
  mark(STATUS.dazzled, "Dazzled", "sideEnd", "This kin cannot block this round."),
  mark(STATUS.grabbed, "Grabbed", "sideEnd", "This kin neither acts nor blocks this round."),
  mark(STATUS.inked, "Inked", "never", "How many times Maren has inked this fight: her cards that count inks read it, and so does the next bill."),
  mark(STATUS.away, "Away", "never", "The next hit that reaches Maren this round is stopped."),
];

/** The eight of 8.4 (content/keys.ts `STATUSES_SHOWN`), each with where it stands. */
export const SHOWN: Readonly<Record<(typeof STATUSES_SHOWN)[number], ShownOn>> = {
  new: "fall",
  tapped: "fall",
  grown: "chassis",
  dazzled: "chassis",
  grabbed: "chassis",
  glowing: "fall",
  inked: "chassis",
  away: "chassis",
};
