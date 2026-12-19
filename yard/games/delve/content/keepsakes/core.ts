// The keepsakes core carries (A3 r1; part P-keepsakes): each as core's passives, built from the numbers the course keeps
// (mechanics/course/keepsakes.ts `KEEP`), so a keepsake's words (`KEEPSAKE_WORDS`) and what it does move together. The
// skeleton's `core:` hooks are here, and so are four whose effect core can carry whole or in part, though the skeleton
// names a course point for them: Hobnail Boots' first-turn card (a draw as the fight opens, before the first turn's
// draw), Heavy Pack's two cards a turn (core's drawPerTurn, which the course's draw adds), Sun-Stone's Rise on every foe,
// and Every Colour of Stone (a foe gaining Cracks or Blinded while it holds the other). Nothing then waits on a course
// point to call it.

import type { Passives, StatusId, Trigger } from "../../../../packages/core/src/index.ts";
import type { CourseKeepsake } from "../../mechanics/course/keepsakes.ts";
import { KEEP } from "../../mechanics/course/keepsakes.ts";
import { BLINDED, CRACKS, RISE, UNDERMINED } from "../statuses.ts";

const ALL = { sel: "allEnemies" } as const;
const YOU = { sel: "player" } as const;

/** Passives of triggers alone. */
const on = (...triggers: Trigger[]): Passives => ({ triggers, statics: [] });

/** As each fight opens (rule 95: after the course is laid out, before the first turn). */
const atStart = (effect: Trigger["effect"]): Trigger => ({ on: "encounterStart", when: null, effect });

/**
 * Every Colour of Stone: when a foe gains one of Cracks and Blinded while it holds the other, it gains Undermined. Each
 * trigger is narrowed to the status it hears, so the Undermined it gives sets off neither.
 */
function colours(): Passives {
  const holds = (status: StatusId) => ({ cond: "compare", of: { count: "statusStacks", status, target: { sel: "subject" } }, atLeast: 1 }) as const;
  const gains = (status: StatusId, other: StatusId): Trigger => ({
    on: "statusApplied",
    to: "enemy",
    status,
    when: holds(other),
    effect: [{ op: "applyStatus", status: UNDERMINED, stacks: KEEP.colours.undermined, target: { sel: "subject" } }],
  });
  return on(gains(CRACKS, BLINDED), gains(BLINDED, CRACKS));
}

/** Each keepsake core carries, by its key, with its passives. */
export const CORE_PASSIVES: Readonly<Partial<Record<CourseKeepsake, Passives>>> = {
  crock: on({ on: "caseClosed", when: null, effect: [{ op: "heal", amount: KEEP.crock.mend }] }),
  vest: on(atStart([{ op: "block", amount: KEEP.vest.guard }])),
  wedgebag: on(atStart([{ op: "applyStatus", status: CRACKS, stacks: KEEP.wedgebag.cracks, target: ALL }])),
  gloves: on(atStart([{ op: "applyStatus", status: RISE, stacks: KEEP.gloves.rise, target: YOU }])),
  coldchisel: on(atStart([{ op: "applyStatus", status: UNDERMINED, stacks: KEEP.coldchisel.undermined, target: ALL }])),
  glowglass: on(atStart([{ op: "applyStatus", status: BLINDED, stacks: KEEP.glowglass.blinded, target: ALL }])),
  saddle: { triggers: [], statics: [{ mod: "economy", field: "offerSize", delta: KEEP.saddle.cards }] },
  tooth: on({ on: "enemyDefeated", when: null, effect: [{ op: "applyStatus", status: RISE, stacks: KEEP.tooth.rise, target: YOU }] }),
  coin: on({ on: "caseClosed", when: null, effect: [{ op: "reward", grant: { grant: "gold", amount: KEEP.coin.gold } }] }),
  hobnails: on(atStart([{ op: "draw", n: KEEP.hobnails.cards }])),
  heavypack: { triggers: [], statics: [{ mod: "drawPerTurn", delta: KEEP.heavypack.cards }] },
  sunstone: on(atStart([{ op: "applyStatus", status: RISE, stacks: KEEP.sunstone.rise, target: ALL }])),
  colours: colours(),
};
