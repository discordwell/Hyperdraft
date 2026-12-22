// Act 2's street (act2-staged.md section 8, "The street cases, scaled for Act 2"): Act 1's shapes with Act 2's people,
// places and numbers. Three of them have a rule of their own now and are in the act's pool; the other five are the beat
// with nobody left on the board. Their ids end `_act2`; none of them sets a flag.

import type { CardDef, CaseDef, EnemyDef, EnemyId, EnemySlot, LeadDef, NonEmpty, Place } from "@yard/core";
import { cardId, caseId, enemyId, leadId, stepKey, wayId } from "@yard/core";
import { DRIVER, MOTORMAN } from "../act1/people.ts";
import { LAST_WAVE_TURN, action, also, attack, block, call, cycle, damage, face, gainBlock, gainEnergy, inOrder, later, player, rewrite, rewritten, says, self, step, summon, symbols, together, wave } from "../dsl.ts";
import { GOON } from "../act1/enemies.ts";
import { SPECIAL_POLICE, STRIKE_BROKEN } from "./flags.ts";
import { COFFEE_WAGON, OLD_SANDHOG, ROSA } from "./people.ts";
import { BOOTLEGGER, BOUNCER, BOURBON, FLATFOOT, PRECINCT_DICK, SANDHOG, TORPEDO } from "./enemies.ts";

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });
const cast = (enemy: EnemyId, name: string): EnemySlot => ({ enemy, cast: { cast: "fixed", name }, ownStep: null });
const day9Torpedo = wave([later(STRIKE_BROKEN, TORPEDO)], 2);

export const POLICY_WRITER = caseId("the_policy_writer_act2");
export const TUNNEL_MOUTH = caseId("the_tunnel_mouth_act2");
export const RYE_UNDER_THE_BREAD = caseId("rye_under_the_bread_act2");
export const WAKE_AT_THE_ANCHOR = caseId("the_wake_at_the_anchor_act2");
export const RAID_WAGON = caseId("the_raid_wagon_act2");
export const BAG_MAN = caseId("the_bag_man_act2");
export const PICKET_COFFEE = caseId("coffee_on_the_picket_line_act2");
export const RYE_ON_THE_TROLLEY = caseId("rye_on_the_trolley_act2");

const NUMBERS_MAN = enemyId("the_numbers_man");
const CARRIER = enemyId("man_with_a_bag");
const lanternRowMirrored: Place = { plate: "bg/case/the_policy_writer_act2", mirror: false, ways: [] };

/** What falls out of him, for how much damage, how much there is of it, and the turn he leaves on. */
const NICKELS = { pays: 4, every: 10, most: 40, on: 4 } as const;
const outTheDoor = action("out_the_door", "Out the Door", [{ op: "flee", target: self }]);
const numbersMan: EnemyDef = {
  id: NUMBERS_MAN, name: "The Numbers Man", named: true, acts: [2], role: "nuisance", hp: 90, triggers: [],
  pattern: also(cycle([], [action("takes_a_swing", "Swats You with the Book", [attack(6)], "club"), action("takes_a_bet", "Takes a Bet", [gainBlock(8)])]), outTheDoor),
};

/** Everybody is here when you walk in, and the one worth hitting is the one who does you no harm. */
export const policyWriter: CaseDef = {
  id: POLICY_WRITER, name: "The Numbers Man", act: 2, tier: "normal", street: false,
  mech: says(`He's full of nickels: ${NICKELS.pays} gold for each ${NICKELS.every} damage you do him, up to ${NICKELS.most}. He leaves on turn ${NICKELS.on}.`, "Nickels fall out of him", { rule: { id: "nickels", who: NUMBERS_MAN, out: outTheDoor.id, ...NICKELS } }),
  place: lanternRowMirrored,
  opening: { who: { by: "enemy", enemy: NUMBERS_MAN }, says: "Play a number, mister. Nickel gets you sixty." },
  people: [],
  enemies: [slot(NUMBERS_MAN), cast(BOOTLEGGER, "his muscle"), cast(PRECINCT_DICK, "the lookout"), cast(FLATFOOT, "the beat cop"), later(SPECIAL_POLICE, PRECINCT_DICK)],
  waves: [day9Torpedo],
  scene: { name: "Lantern Row", pattern: null },
  beats: inOrder(
    step("spot_the_slips", "Find the betting slips", [symbols(4, "lens", "key")], { at: 0.34, pose: "look" }),
    step("the_days_take", "The day's take", [symbols(4, "lips", "key")], { at: 0.3, pose: "lips" }),
  ),
  optional: null, rival: null, onClose: [], followUps: [],
};

const tunnelUp = action("up_the_tunnel", "Up the Shaft", [summon(BOOTLEGGER, 1, 3)]);
const stacked = action("crates_stacked", "Crates Stacked", []);
const TUNNEL: Place = { plate: "bg/case/the_tunnel_mouth_act2", mirror: false, ways: [] };

/** A swarm stopped at its source: Bootleggers come up the tunnel until the gate drops (rule 139) or the night's load is up. */
export const tunnelMouth: CaseDef = {
  id: TUNNEL_MOUTH, name: "The Pit Mouth", act: 2, tier: "normal", street: true,
  place: TUNNEL,
  opening: null,
  people: [],
  // One Bootlegger up top and the cop paid to watch (section 8 said two Bootleggers): beside the tunnel's two more, two
  // left an attack-only deck short (lint 1), each Bottle's Drunk turning its Jabs to misses, and lint 8 over its top.
  enemies: [slot(BOOTLEGGER), cast(FLATFOOT, "the company cop"), later(SPECIAL_POLICE, PRECINCT_DICK)],
  waves: [day9Torpedo, wave([cast(BOOTLEGGER, "the night boss"), slot(TORPEDO), later(SPECIAL_POLICE, GOON)], LAST_WAVE_TURN.normal)],
  scene: {
    name: "The Pithead",
    // Two more come up, on turns 2 and 4, and then the night's load is up (section 8 said one each turn while fewer
    // than 3 stand): a Bootlegger has 30 HP and pours, and lint 1's fighting half (an attack-only deck passes every
    // ordinary case) failed against an endless tunnel. Dropping the gate first still stops them.
    pattern: cycle([stacked, tunnelUp, stacked, tunnelUp], [action("the_loads_up", "The Load's Up", [])], [{ when: { swap: "stepFilled", step: stepKey("drop_the_gate") }, from: tunnelUp, to: action("gate_down", "Gate Down", []) }]),
    at: { x: 0.45, lift: 0.1 },
  },
  beats: inOrder(
    step("drop_the_gate", "Drop the gate", [symbols(4, "boot", "key")], { at: 0.3, pose: "force", subject: { thing: "the timber gate", at: { x: 0.45, lift: 0.1 } } }),
    step("the_crates", "The crates", [symbols(5, "boot", "lens")], { at: 0.26, pose: "boot" }),
  ),
  optional: null, rival: null, onClose: [], followUps: [],
};

const quay: Place = { plate: "bg/case/a_truck_off_pier_nine_act1", mirror: false, ways: [] };
const IN_THE_CAB = { x: 0.495, lift: 0.16 } as const;
// First pass: 9 then 12 (section 8's 7 then 10 sat under Act 2's floor of 9, lint 8).
const coldWater = action("cold_water_act2", "Cold water", [damage(9, { target: player })], "water");

/** Cold water and a greed: the bakery truck was running rye under the loaves. No enemies, so no calendar. */
export const ryeUnderTheBread: CaseDef = {
  id: RYE_UNDER_THE_BREAD, name: "Rye Under the Bread", act: 2, tier: "normal", street: true,
  place: quay,
  opening: null,
  people: [{ who: DRIVER, at: IN_THE_CAB }],
  enemies: [],
  waves: [],
  scene: { name: "The Lake", at: 0.75, pattern: cycle([], [coldWater], [{ when: { swap: "stepFilled", step: stepKey("the_cab_door") }, from: coldWater, to: action("the_water_floods_in_act2", "Rising water", [damage(12, { target: player })], "water") }]) },
  beats: [
    together(step("the_cab_door", "Force the cab door", [symbols(3, "boot", "key")], { at: 0.38, pose: "force", subject: { thing: "the cab door", at: { x: 0.49, lift: 0.1 } } })),
    { steps: [step("the_drivers_belt", "Haul the driver out", [symbols(3, "lens", "lips")], { at: 0.4, pose: "lens", subject: { person: DRIVER } })], people: [{ who: DRIVER, at: IN_THE_CAB }] },
    { steps: [step("up_the_ladder", "Up the ladder", [symbols(3, "boot", "book")], { at: 0.16, pose: "lips", subject: { person: DRIVER } })], people: [{ who: DRIVER, at: 0.3 }] },
  ],
  optional: { key: stepKey("a_case_of_rye"), name: "A case of rye", goal: symbols(1, "book"), reward: [{ op: "reward", grant: { grant: "gold", amount: 15 } }] },
  rival: null, onClose: [], followUps: [],
};

const BROTHER = "the brother";

/** A room that stands you drinks: a sandhog's wake, the wake pouring a Bourbon every other turn. */
export const wakeAtTheAnchor: CaseDef = {
  id: WAKE_AT_THE_ANCHOR, name: "The Wake at the Anchor", act: 2, tier: "normal", street: true,
  place: { plate: "bg/case/the_wake_at_the_anchor_act2", mirror: false, ways: [] },
  opening: { who: { by: "enemy", enemy: SANDHOG, cast: BROTHER }, says: "He drank your gin, Feeney. Now he's dead." },
  people: [],
  enemies: [cast(SANDHOG, BROTHER), cast(BOOTLEGGER, "Feeney"), later(SPECIAL_POLICE, FLATFOOT)],
  waves: [day9Torpedo, wave([cast(SANDHOG, "the widow's brother"), slot(GOON), later(SPECIAL_POLICE, BOOTLEGGER)], LAST_WAVE_TURN.normal)],
  scene: { name: "The Wake", pattern: cycle([], [action("a_round_for_the_dead", "A Round for the Dead", [{ op: "addCard", card: BOURBON, upgraded: false, temporary: true }]), action("a_toast", "A Toast", [])]) },
  beats: inOrder(
    step("get_between_them", "Get between them", [symbols(4, "lips", "key")], { at: 0.34, pose: "lips" }),
    step("break_it_up", "Break it up", [symbols(5, "boot", "lips")], { at: 0.32, pose: "boot" }),
  ),
  optional: null, rival: null, onClose: [], followUps: [],
};

const WAGON = wayId("wagon");
const wagonStreet: Place = { plate: "bg/case/the_paddy_wagon_act1", mirror: false, ways: [{ id: WAGON, at: { x: 0.76, lift: 0.1 } }] };

/** A person to get clear before the wagon's men climb down: Rosa against the dry squad's wagon. */
export const raidWagon: CaseDef = {
  id: RAID_WAGON, name: "The Raid Wagon", act: 2, tier: "normal", street: true,
  place: wagonStreet,
  opening: { who: { by: "person", person: ROSA }, says: "Sloane! Tell him I only pour the stuff!" },
  people: [{ who: ROSA, at: 0.07 }],
  // Lint 8: the dry squad is two Precinct Dicks; a Flatfoot's opening Hesitate left section 8's pair under the floor.
  enemies: [slot(PRECINCT_DICK), cast(PRECINCT_DICK, "the dry squad dick"), later(SPECIAL_POLICE, FLATFOOT)],
  waves: [day9Torpedo, wave([cast(PRECINCT_DICK, "the wagon cop"), slot(TORPEDO), later(SPECIAL_POLICE, FLATFOOT)], LAST_WAVE_TURN.normal, undefined, { via: WAGON })],
  scene: { name: "The Wagon", pattern: null },
  beats: [
    together(step("rosas_story", "Back up Rosa's story", [symbols(4, "lens", "lips")], { at: 0.2, pose: "lips", faces: "left", subject: { person: ROSA } })),
    { steps: [step("get_her_clear", "Get her clear", [symbols(5, "boot", "key")], { at: 0.18, pose: "key", subject: { person: ROSA } })], people: [{ who: ROSA, at: 0.32 }] },
  ],
  optional: null, rival: null, onClose: [], followUps: [],
};

const WHICH = stepKey("which_bag");
const TAKE = stepKey("the_bag");
const walksOff = action("walks_off_with_it", "Walks Off with It", [{ op: "flee", target: self }]);
const carrier: EnemyDef = {
  id: CARRIER, name: "Man with a Bag", acts: [2], role: "bruiser", hp: 28, triggers: [],
  pattern: also(cycle([], [action("swings_the_bag", "Swings the Bag", [attack(8)], "club"), action("looks_behind_him", "Looks behind Him", [gainBlock(8)])]), walksOff),
};
const withTheMoney = [{ cond: "compare", of: { count: "mech", id: "case", of: "bag" }, atLeast: 1 }] as const;

/** Three men, and you do not know which to hit. The first step tells you, and brings the one who minds them. */
export const bagMan: CaseDef = {
  id: BAG_MAN, name: "The Bag Man", act: 2, tier: "normal", street: false,
  mech: says("Three men, three bags, and one has the money. Put the wrong man down, and the right one walks off.", "One of them has the money", { rule: { id: "bags", who: CARRIER, out: walksOff.id, tells: WHICH, takes: TAKE } }),
  place: { plate: "bg/case/the_bag_man_act2", mirror: false, ways: [] },
  opening: null,
  people: [],
  enemies: [slot(CARRIER), slot(CARRIER), slot(CARRIER), later(SPECIAL_POLICE, FLATFOOT)],
  waves: [day9Torpedo, wave([slot(BOUNCER)], null)],
  scene: { name: "Lantern Row", pattern: null },
  beats: inOrder(
    step(WHICH, "Find the right bag", [symbols(4, "lens", "book")], { at: 0.28, pose: "look", onFill: [call] }),
    step(TAKE, "Take the bag", [symbols(4, "lips", "book")], { at: 0.34, pose: "lips" }),
  ),
  optional: null, rival: null, onClose: [], followUps: [],
  pays: [
    { when: withTheMoney, says: "With the money", gold: { min: 34, max: 44 }, card: true },
    { when: [], says: "Without it", gold: { min: 6, max: 10 }, card: true },
  ],
};

const picketLine: Place = { plate: "bg/case/coffee_on_the_picket_line_act2", mirror: false, ways: [] };
const SPECIAL_POLICEMAN = "the special policeman";

/** Cups in the pot; the energy in one you drink, and what one handed to a picket blocks as he stands by you; and how many left loosen a tongue. */
const CUPS = 5;
const WAKES = 1;
const LINKED = 5;
const ENOUGH = 3;
const CUP = cardId("cup_of_coffee");
const cup = { ...face(0, [gainEnergy(WAKES)], ["exhaust"]), once: true, spent: [block(LINKED)] } as const;
const coffee: CardDef = { id: CUP, name: "Cup of Coffee", rarity: "special", archetype: "neutral", type: "skill", symbols: ["lips"], oneForm: true, base: cup, upgraded: cup };

/**
 * Coffee on the side: the old miner at his barrel, on his own figure; the special policeman who took the strikers' coffee
 * stands on a Torpedo and speaks as one (story v2 C6); the strikers' urn up on the scabs' wagon is a thing staged as a
 * bystander, so Off the scabs' wagon is worked at it.
 */
export const picketCoffee: CaseDef = {
  id: PICKET_COFFEE, name: "Coffee on the Picket Line", act: 2, tier: "normal", street: false,
  mech: says(`${CUPS} cups in the pot, one a turn: drink it for ${WAKES} energy, or spend it for ${LINKED} Block. A turn that hurts you spills one. Leave ${ENOUGH} for a hot tip.`, `${CUPS} cups in the pot`, { rule: { id: "pot", cup: CUP, cups: CUPS } }),
  place: picketLine,
  opening: { who: { by: "enemy", enemy: TORPEDO, cast: SPECIAL_POLICEMAN }, says: "Coffee's for working men. You working?" },
  people: [{ who: OLD_SANDHOG, at: 0.07, figure: "person.old_miner" }],
  enemies: [cast(TORPEDO, SPECIAL_POLICEMAN), slot(PRECINCT_DICK), slot(GOON)],
  waves: [day9Torpedo, wave([slot(SANDHOG), slot(FLATFOOT)], null)],
  scene: { name: "The Picket Line", pattern: null },
  beats: [
    together(step("ask_the_old_man", "Ask the old man", [symbols(4, "lips", "book")], { at: 0.16, pose: "lips", faces: "left", subject: { person: OLD_SANDHOG }, onFill: [call] })),
    {
      // The urn on the wagon at the left, Augie facing it: behind the special policeman, where the art run staged it
      // (games/four-dollars/art/acts.ts), the fighters and the told last wave stood on it. The room is seen from its other
      // side, so the wagon stands before the works' gate.
      steps: [step("off_the_scabs_wagon", "Off the scabs' wagon", [symbols(4, "boot", "lens")], { at: 0.26, pose: "lens", faces: "left", subject: { person: COFFEE_WAGON } })],
      place: { ...picketLine, mirror: true },
      people: [{ who: COFFEE_WAGON, at: 0.1 }],
    },
  ],
  optional: null, rival: null,
  onClose: [{ op: "if", cond: { cond: "compare", of: { count: "mech", id: "case", of: "cups" }, atLeast: ENOUGH }, then: [{ op: "tip" }], else: [] }],
  followUps: [],
};

const TROLLEY_DOOR = wayId("trolley_door");
const trolleyStop: Place = { plate: "bg/case/dips_on_the_trolley_act1", mirror: false, ways: [{ id: TROLLEY_DOOR, at: { x: 0.86, lift: 0.12 } }] };

/** A step that grows at a story stop: the dry agents board at the car barn (ruling 27: tied to people, never to a turn). */
export const ryeOnTheTrolley: CaseDef = {
  id: RYE_ON_THE_TROLLEY, name: "Rye on the Trolley", act: 2, tier: "normal", street: true,
  place: trolleyStop,
  opening: null,
  people: [],
  enemies: [cast(BOOTLEGGER, "the one with the suitcase"), slot(BOOTLEGGER), later(SPECIAL_POLICE, PRECINCT_DICK)],
  waves: [
    day9Torpedo,
    {
      // Lint 25: three dry agents board (section 8 named two), so the last wave outweighs the two Bootleggers.
      ...wave([cast(PRECINCT_DICK, "the dry agent"), slot(FLATFOOT), slot(FLATFOOT), later(SPECIAL_POLICE, FLATFOOT)], LAST_WAVE_TURN.normal, undefined, { via: TROLLEY_DOOR }),
      onIn: [rewrite("before_the_next_stop", rewritten("Off at the car barn", [symbols(6, "key", "book")]))],
    },
  ],
  scene: { name: "The Trolley", pattern: null },
  beats: inOrder(
    step("which_suitcases", "Find the rye", [symbols(4, "lens", "lips")], { at: 0.24, pose: "look" }),
    step("before_the_next_stop", "Before the next stop", [symbols(5, "key", "book")], { at: 0.3, pose: "key" }),
  ),
  optional: null, rival: null, onClose: [], followUps: [],
};

export const act2StreetCases: readonly CaseDef[] = [policyWriter, tunnelMouth, ryeUnderTheBread, wakeAtTheAnchor, raidWagon, bagMan, picketCoffee, ryeOnTheTrolley];

const streetLead = (id: string, title: string, c: CaseDef["id"], reads: LeadDef["reads"] = [SPECIAL_POLICE, STRIKE_BROKEN]): LeadDef => ({
  id: leadId(id), act: 2, kind: "street", title, lifespan: 2, cold: { cold: "vanish" }, target: { kind: "case", case: c }, reads,
});

/** Act 1 scenes with this act's people in them: what you walk into on the beat with the whole board gone, and at no other time. */
export const act2StreetLeads: NonEmpty<LeadDef> = [
  streetLead("street_tunnel_mouth_act2", "The Pit Mouth", TUNNEL_MOUTH),
  streetLead("street_rye_under_the_bread_act2", "Rye Under the Bread", RYE_UNDER_THE_BREAD, []),
  streetLead("street_wake_at_the_anchor_act2", "The Wake at the Anchor", WAKE_AT_THE_ANCHOR),
  streetLead("street_raid_wagon_act2", "The Raid Wagon", RAID_WAGON),
  streetLead("street_rye_on_the_trolley_act2", "Rye on the Trolley", RYE_ON_THE_TROLLEY),
];

const stayed = (l: LeadDef): LeadDef => ({ ...l, kind: "pool", lifespan: 4 });
/** Three of them stayed, each a fight of its own in the act's pool (docs/yard/four-dollars/fights.md 6). */
export const act2StayedLeads: readonly LeadDef[] = [
  stayed(streetLead("street_policy_writer_act2", "The Numbers Man", POLICY_WRITER)),
  stayed(streetLead("street_bag_man_act2", "The Bag Man", BAG_MAN)),
  stayed(streetLead("street_picket_coffee_act2", "Coffee on the Picket Line", PICKET_COFFEE, [STRIKE_BROKEN])),
];

/** Who and what only they have. */
export const act2StreetEnemies: readonly EnemyDef[] = [numbersMan, carrier];
export const act2StreetCards: readonly CardDef[] = [coffee];
