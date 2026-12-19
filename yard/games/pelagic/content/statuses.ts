// Pelagic's statuses (T4 unit pack, round 1, 2026-12-19; docs/yard/pelagic/mechanic/synthesis.md 8.4): the nine a
// fight's screen shows, each applied and read. Six stand on a chassis unit (Maren, a foe) and are the pack's status
// table (`Game.statuses`); New, Rested and Glowing stand on what the fall keeps itself (a follower, the floor) and are
// the fall's own view of its state (mechanics/fall/observe.ts), never a chassis status.
//
// Each of the six takes a behaviour from core's list only so the chassis can carry its stacks. Grown and Bold are
// `hitBonus`: a foe's shown strike is the strike that comes (promises 8, 13; the architect's choice). The other four are
// marks the fall and the ink read, and do nothing in core's hit: they are `takesMore`, which the pack's tuning holds
// at no change (`exposedBps` 10000, content/index.ts). Each says what it does in its own note, so the text game never
// words it from that stand-in behaviour.

import type { StatusDef, StatusTable } from "../../../packages/core/src/index.ts";
import { STATUS, STATUSES_SHOWN } from "./keys.ts";

/** Where each status of 8.4 stands: on a chassis unit (the table's), or in the fall's own state (its view's). */
export type ShownOn = "chassis" | "fall";

const mark = (id: string, name: string, ticks: StatusDef["ticks"], note: string): StatusDef => ({ id, behaviour: "takesMore", ticks, name, note });
const bonus = (id: string, name: string, note: string): StatusDef => ({ id, behaviour: "hitBonus", ticks: "never", name, note });

/**
 * The pack's status table, in 8.4's order. Grown comes first of the two `hitBonus` statuses, so core's `hitBonusStatus`
 * (a foe's own growth) is Grown. Dazzled and Grabbed last the round: they drop as the hunt's side ends its turn.
 */
export const STATUSES: StatusTable = [
  bonus(STATUS.grown, "Grown", "How much this one has eaten this fight, and for the hunter its Grow too: that much bigger till the fight ends."),
  mark(STATUS.dazzled, "Dazzled", "sideEnd", "This kin cannot block this round."),
  mark(STATUS.grabbed, "Grabbed", "sideEnd", "This kin neither acts nor blocks this round."),
  bonus(STATUS.bold, "Bold", "The hunter's strikes are this much bigger."),
  mark(STATUS.inked, "Inked", "never", "How many times Maren has inked this fight: her cards that count inks read it, and so does the next bill."),
  mark(STATUS.away, "Away", "never", "The next hit that reaches Maren this round is stopped."),
];

/** The nine of 8.4 (content/keys.ts `STATUSES_SHOWN`), each with where it stands. */
export const SHOWN: Readonly<Record<(typeof STATUSES_SHOWN)[number], ShownOn>> = {
  new: "fall",
  rested: "fall",
  grown: "chassis",
  dazzled: "chassis",
  grabbed: "chassis",
  glowing: "fall",
  bold: "chassis",
  inked: "chassis",
  away: "chassis",
};
