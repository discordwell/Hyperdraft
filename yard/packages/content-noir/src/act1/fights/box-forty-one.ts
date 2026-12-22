// Box Forty-One (fights.md 1): a cold open. Two men paid by the box are burying Dot Pruitt, and there is nobody in the
// box. They dig and mind their work: each shovelful goes on the lid, and the lid gets harder to lift. Hit one,
// and that turn he puts the shovel to you.

import { caseId, enemyId, flagId, stepKey } from "@yard/core";
import { action, advance, also, attack, cycle, says, setFlag, step, symbols, together, until, wave } from "../../dsl.ts";
import { RAGPICKER } from "../enemies.ts";
import type { BossFight } from "./fight.ts";
import { slot } from "./fight.ts";

export const BOX_FORTY_ONE = caseId("box_forty_one");
/** The slip that says when she was buried and who signed for her: an exhibit. */
export const BURIAL_SLIP = flagId("burial_slip");

const DIGGER = enemyId("gravedigger");
const LID = "get_the_lid_up";
const DIRT = 6;
const HEAVIER = 2;
const SHOVEL = 9;

const shovel = action("the_shovel", "The Shovel", [attack(SHOVEL)], "club");
const earth = until("hit", shovel, action("earth_on_the_lid", "Earth on the Lid", [advance(1)]));

const digger = (name: string) => ({ enemy: DIGGER, cast: { cast: "fixed", name }, ownStep: null }) as const;

export const boxFortyOne: BossFight = {
  enemies: [{
    id: DIGGER, name: "Gravedigger", acts: [1], role: "rival", hp: 24, triggers: [],
    pattern: also(cycle([], [earth]), shovel),
  }],
  flags: [{ id: BURIAL_SLIP, name: "The burial slip", meaning: "Dot Pruitt was signed into the ground a day before she ran." }],
  case: {
    id: BOX_FORTY_ONE, name: "Box Forty-One", act: 1, tier: "normal", street: false,
    mech: says(`They only dig, till you hit one. ${DIRT} shovelfuls and the lid asks ${HEAVIER} more.`, `Hit a digger and he hits you: ${SHOVEL}`),
    place: { plate: "bg/case/coffee_in_the_jungle_act1", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: DIGGER }, says: "Forty-one. Forty-two's by the fence." },
    people: [],
    enemies: [digger("Dominic"), digger("Cap")],
    waves: [wave([slot(RAGPICKER)], 3), wave([slot(RAGPICKER)], 5)],
    scene: { name: "Potter's Field", pattern: null },
    beats: [
      together(
        step("down_in_the_hole", "Down in the hole", [symbols(3, "boot", "key")], { at: 0.4, pose: "boot" }),
        step("what_the_list_says", "What the list says", [symbols(2, "lens", "book")], { at: 0.24, pose: "lens", onFill: [setFlag(BURIAL_SLIP)] }),
      ),
      together(step(LID, "Get the lid up", [symbols(4, "key", "boot")], { at: 0.4, pose: "force", subject: { thing: "the lid of a pine box", at: 0.46 } })),
    ],
    optional: null,
    rival: { name: "The dirt goes back on", meter: DIRT, advancedBy: [DIGGER], result: [{ op: "rewriteStep", step: { step: "key", key: stepKey(LID) }, to: { grow: HEAVIER } }] },
    onClose: [], followUps: [],
  },
  where: { district: "flats", spot: [0.05, 0.36] },
  close: {
    speaker: "bust/sandhog", knows: ["street", "flats"],
    cracked: ["Boots. That's all that's in there, a pair of boots. And the slip's signed the day before you say she ran."],
    passed: ["All right, all right! It's boots, mister. Some fella in gray gloves signed for her. We only dig."],
    hands: {},
  },
};
