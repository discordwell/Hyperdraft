// The Eleventh Day of the Dance (fights.md 2): Act 1's other midpoint, a dance marathon Dot hid in for nine days as Number
// Thirty-One. The band's tune makes one symbol a turn count twice, what you do not use stays in your hand for the next
// one (mechanics case/rooms/act1/tune.ts), and the floor judge hits you harder for every card you hold.

import { caseId, enemyId, leadId, personId, stepKey } from "@yard/core";
import { action, always, attack, says, step, symbols, together, wave } from "../../dsl.ts";
import { MUGGER, PICKPOCKET } from "../enemies.ts";
import { FIRE_UNANSWERED } from "../flags.ts";
import type { Fight } from "./fight.ts";
import { GROWS, slot } from "./fight.ts";

const FARRELL = enemyId("major_farrell");
const EDDIE = personId("eddie_marsh");
const CASE = caseId("the_eleventh_day_of_the_dance");

/** His ruler, and what each card still in your hand puts on it. */
const RULER = 8;
const EACH = 3;

export const dance: Fight = {
  enemies: [
    {
      id: FARRELL, name: "Major Farrell", named: true, acts: [1], role: "bruiser", hp: 60, triggers: [],
      pattern: always("the_ruler", "The Ruler", [attack({ base: RULER, per: EACH, of: { count: "held" } })], "club"),
    },
  ],
  people: [{ id: EDDIE, name: "Eddie Marsh" }],
  case: {
    id: CASE, name: "The Eleventh Day of the Dance", act: 1, tier: "normal", street: false,
    grows: GROWS,
    // The sign wears his ruler, for the +3 is on his blow. The note is the band's own: its tune, that counts twice.
    mech: says(`The band calls a symbol, and it counts twice this turn. Cards you don't use stay in your hand, and he hits you ${EACH} harder for each one.`, `${EACH} harder for each card you hold`, { pic: "club", n: `+${EACH}` }, { rule: { id: "the_tune" } }),
    place: { plate: "bg/case/the_eleventh_day_of_the_dance", mirror: false, ways: [] },
    opening: null,
    people: [{ who: EDDIE, at: 0.5 }],
    enemies: [slot(FARRELL)],
    // Nobody here leaves you Exposed: the ruler would then hit harder than the screen says a card costs.
    waves: [wave([slot(MUGGER)], 4), wave([slot(PICKPOCKET), { ...slot(PICKPOCKET), ifFlag: FIRE_UNANSWERED }], 6)],
    scene: { name: "The Starlight Ballroom", pattern: null },
    beats: [
      together(
        step("number_thirty_ones_locker", "Dot's locker", [symbols(5, "key", "lens")], { at: 0.16, pose: "lens", faces: "left", subject: { thing: "the bench along the wall", at: 0.06 } }),
        step("wake_eddie", "Wake Eddie without stopping him", [symbols(5, "lips", "boot")], { at: 0.4, pose: "lips", subject: { person: EDDIE } }),
      ),
      together(step("off_the_floor", "Off the floor", [symbols(4, "boot", "key")], { at: 0.3, pose: "boot", subject: { thing: "the bench along the wall", at: 0.38 } })),
    ],
    optional: { key: stepKey("let_him_sit_down"), name: "Let him sit down", goal: symbols(1, "lips"), reward: [{ op: "heal", amount: 6 }] },
    rival: null, onClose: [], followUps: [],
  },
  lead: {
    id: leadId("a1_midpoint_the_eleventh_day_of_the_dance"), act: 1, kind: "midpoint", title: "The Eleventh Day of the Dance",
    lifespan: 6, cold: { cold: "vanish" }, target: { kind: "case", case: CASE }, reads: [FIRE_UNANSWERED],
  },
  card: { says: "Your redhead danced nine days at the Starlight. Her partner's still on the floor.", by: "bust/nightbird" },
  where: { district: "lantern_row", spot: [0.49, 0.54] },
  close: {
    speaker: "bust/eddie_marsh", head: "bust/major_farrell", knows: ["lantern", "street"],
    cracked: ["The Ragman taught her pockets. \"That's for the lucky ones,\" she told me. \"The rest go up Crown Hill.\""],
    hands: {},
  },
  comes: { channel: "phone" },
};
