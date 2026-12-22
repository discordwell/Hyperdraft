// Nobody Touches Him (fights.md 8): a dead man in the rail yards, and his dog. She bites whoever reaches for him: you,
// on a turn you spend, or a railroad man, on a turn he tries to carry the body off. Talk to her, and she
// lets you near. She never lets them.

import type { Condition } from "@yard/core";
import { caseId, enemyId, leadId, personId, relicId, stepKey } from "@yard/core";
import { action, also, apply, attack, cycle, damage, gainBlock, player, says, self, step, symbols, together, until, wave } from "../../dsl.ts";
import type { Fight } from "./fight.ts";
import { GROWS, slot } from "./fight.ts";

const DUCHESS = enemyId("duchess");
const BULL = enemyId("gate_bull");
/** The one she guards: he lies there from first to last. */
const WATCHMAN = personId("dead_watchman");
const CASE = caseId("nobody_touches_him");
const POCKET = "his_coat_pocket";
const HOME = "carry_him_home";

/** Her bite, on you or on them. */
const BITE = 9;

const there: Condition = { cond: "compare", of: { count: "enemiesNamed", enemy: DUCHESS }, atLeast: 1 };

const bite = action("bites_you", "Bites You", [attack(BITE)], "bite");
const guards = until({ reach: [stepKey(POCKET), stepKey(HOME)] }, bite, action("guards_him", "Guards Him", []));
const letsYou = action("lets_you_near", "Lets You Near", []);
const reaches = action("reaches_for_him", "Reaches for Him", [{ op: "if", cond: there, then: [damage(BITE, { target: self })], else: [gainBlock(8)] }], "bite");
const club = action("yard_club", "Club", [attack(12), apply("shaken", 1, player)], "club");

export const duchess: Fight = {
  enemies: [
    {
      id: DUCHESS, name: "Duchess", named: true, acts: [1], role: "minion", hp: 40, triggers: [],
      pattern: also(cycle([], [guards]), bite, letsYou),
    },
    {
      id: BULL, name: "Gate Bull", acts: [1], role: "bruiser", hp: 26, triggers: [],
      pattern: cycle([], [reaches, club]),
    },
  ],
  people: [{ id: WATCHMAN, name: "The Night Watchman" }],
  relics: [{
    // She bites as they come through the door.
    id: relicId("duchess"), name: "Duchess", rarity: "uncommon", place: { at: "none" },
    passives: { triggers: [{ on: "enemyArrived", when: null, effect: [damage(6, { target: { sel: "subject" } })] }], statics: [] },
  }],
  case: {
    id: CASE, name: "Nobody Touches Him", act: 1, tier: "normal", street: false,
    grows: GROWS,
    mech: says(`She bites whoever reaches for him: ${BITE}. This turn that's the bull; from the next, you, if you spend a card.`, `Spend, and she bites: ${BITE}`),
    place: { plate: "bg/case/chalk_on_the_water_tower", mirror: false, ways: [] },
    opening: { who: { by: "enemy", enemy: BULL }, says: "Company property, pal. So's he. Hold the dog." },
    people: [{ who: WATCHMAN, at: { x: 0.47, lift: 0.05 } }],
    enemies: [slot(DUCHESS), slot(BULL)],
    waves: [wave([slot(BULL)], 4)],
    scene: { name: "The Rail Yards", pattern: null },
    beats: [
      together(step(POCKET, "His coat pocket", [symbols(4, "lens", "key")], { at: 0.33, pose: "lens", subject: { person: WATCHMAN } })),
      together(step(HOME, "Carry him home", [symbols(5, "boot", "key")], { at: 0.35, pose: "boot", subject: { person: WATCHMAN }, onFill: [{ op: "if", cond: there, then: [{ op: "reward", grant: { grant: "namedRelic", relic: relicId("duchess") } }], else: [] }] })),
    ],
    optional: { key: stepKey("talk_to_her"), name: "Talk to her", goal: symbols(3, "lips"), reward: [{ op: "swapAction", actor: { actor: "enemy", enemy: DUCHESS }, from: guards.id, to: letsYou.id }] },
    rival: null, onClose: [], followUps: [],
  },
  lead: {
    id: leadId("a1_nobody_touches_him"), act: 1, kind: "pool", title: "Nobody Touches Him",
    lifespan: 3, cold: { cold: "vanish" }, target: { kind: "case", case: CASE }, reads: [],
  },
  card: { says: "The night watchman's dead in the yards, with a pawn ticket on him. Nobody can get near. His dog won't have it.", by: "bust/drifter" },
  where: { district: "flats", spot: [0.12, 0.27] },
  close: {
    speaker: "bust/drifter", knows: ["street"],
    cracked: ["The ticket was for his own watch. She walked you to the gate, did you see? She's still there."],
    passed: ["You put them all down for a pawn ticket. It was for his own watch."],
    hands: {},
  },
  comes: { channel: "paper", circles: ["street"] },
};
