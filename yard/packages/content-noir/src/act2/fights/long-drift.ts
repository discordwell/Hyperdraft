// The Long Drift (docs/yard/four-dollars/fights.md, 41): a mile in, nobody about, and the boots of five men who will be here
// on turn 4 and not before. What do you do with three quiet turns?

import type { ActionId, EnemyId, EnemySlot } from "@yard/core";
import { caseId, leadId } from "@yard/core";
import { says, step, symbols, together, wave } from "../../dsl.ts";
import { DEEP_SHIFT, HUM, SANDHOG, SHORE_UP } from "../enemies.ts";
import type { Fight } from "../fight.ts";
import { OLD_SANDHOG } from "../people.ts";

const DRIFT = caseId("the_long_drift");
/** The turn they are here on. */
const HERE = 4;

const slot = (enemy: EnemyId, opensOn?: ActionId): EnemySlot => ({ enemy, cast: null, ownStep: null, ...(opensOn === undefined ? {} : { opensOn }) });

export const longDrift: Fight = {
  kase: {
    id: DRIFT, name: "The Long Drift", act: 2, tier: "normal", street: false,
    mech: says(`Nobody until turn ${HERE}. Then five men at once.`, "They're coming", { pic: "clock" }, { rule: { id: "far_off" } }),
    place: { plate: "bg/case/the_long_drift", mirror: false, ways: [] },
    opening: null,
    people: [{ who: OLD_SANDHOG, at: 0.08 }],
    enemies: [],
    // Not all five at once: one props the roof and one hums as they come, and those two swing the turn after.
    waves: [wave([slot(SANDHOG), slot(DEEP_SHIFT), slot(SANDHOG, SHORE_UP.id), slot(DEEP_SHIFT, HUM.id), slot(SANDHOG)], HERE, undefined, { onItsTurn: true })],
    scene: { name: "Number Nine, a Mile In", pattern: null },
    beats: [
      together(
        step("shore_it", "Shore it", [symbols(4, "boot", "key")], { at: 0.24, pose: "key", subject: { thing: "the pit prop", at: 0.28 } }),
        step("find_the_seam", "Find the seam", [symbols(4, "lens", "lips")], { at: 0.32, pose: "lens" }),
        step("copy_the_marks", "Copy the marks", [symbols(3, "book", "lens")], { at: 0.36, pose: "book", subject: { thing: "the chalk mark on the beam", at: { x: 0.645, lift: 0.5 } } }),
      ),
    ],
    optional: null, rival: null, onClose: [], followUps: [],
    pays: [
      { when: [{ cond: "compare", of: { count: "turn" }, atLeast: HERE }], says: "Out", mark: { pic: "clock", atLeast: HERE }, gold: { min: 14, max: 24 }, card: true },
      { when: [], says: "Out before they come", mark: { pic: "clock", atMost: HERE - 1 }, gold: { min: 14, max: 24 }, card: true, gives: [{ grant: "card", tier: "elite" }] },
    ],
  },
  leads: [
    {
      def: { id: leadId("a2_41_the_long_drift"), act: 2, kind: "pool", title: "The Long Drift", lifespan: 4, cold: { cold: "vanish" }, target: { kind: "case", case: DRIFT }, reads: [] },
      says: "There's a drift off Number Nine that isn't on the map. The shift walks it once a night.",
      by: "bust/sandhog",
      story: { channel: "door", circles: ["cut"] },
    },
  ],
  spot: { district: "cut", spot: [0.61, 0.73] },
  story: {
    speaker: "bust/sandhog", knows: ["cut"],
    cracked: ["A mile of props down there, and no payroll for it. Somebody's digging for free."],
    hands: {},
  },
};
