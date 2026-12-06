// Act 2's street (act2-staged.md section 8, "The street cases, scaled for Act 2"): Act 1's eight shapes, each keeping
// its one idea (act1/street.ts), restaged with Act 2's people, places and numbers. Each asks 9 symbols in two steps,
// since a street case is met late in its act, reads the calendar and sets no flag (a street case can be played more
// than once). Their ids end `_act2`. The last wave comes on turn 4 or 5 and holds at least the first wave's HP or hits
// harder (lint 25).

import type { CaseDef, EnemyId, EnemySlot, LeadDef, NonEmpty, Place } from "@yard/core";
import { caseId, leadId, stepKey, wayId } from "@yard/core";
import { DRIVER, MOTORMAN } from "../people.ts";
import { LAST_WAVE_TURN, action, cycle, damage, defeat, fleeCast, inOrder, later, player, rewrite, rewritten, step, summon, symbols, together, wave } from "../dsl.ts";
import { GOON } from "../act1/enemies.ts";
import { COYLE_ASKING, DUNNE_PAYING } from "./flags.ts";
import { OLD_SANDHOG, ROSA } from "./people.ts";
import { BOOKKEEPER, BOOTLEGGER, BOUNCER, BOURBON, FLATFOOT, PICKET_CAPTAIN, PRECINCT_DICK, SANDHOG, TORPEDO } from "./enemies.ts";

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });
const cast = (enemy: EnemyId, name: string): EnemySlot => ({ enemy, cast: { cast: "fixed", name }, ownStep: null });
const dunnesTorpedo = wave([later(DUNNE_PAYING, TORPEDO)], 2);

export const POLICY_WRITER = caseId("the_policy_writer_act2");
export const TUNNEL_MOUTH = caseId("the_tunnel_mouth_act2");
export const RYE_UNDER_THE_BREAD = caseId("rye_under_the_bread_act2");
export const WAKE_AT_THE_ANCHOR = caseId("the_wake_at_the_anchor_act2");
export const RAID_WAGON = caseId("the_raid_wagon_act2");
export const BAG_MAN = caseId("the_bag_man_act2");
export const PICKET_COFFEE = caseId("coffee_on_the_picket_line_act2");
export const RYE_ON_THE_TROLLEY = caseId("rye_on_the_trolley_act2");

const POLICY_WRITER_NAME = "the policy writer";
const lanternRowMirrored: Place = { plate: "bg/district/lantern_row", mirror: true, ways: [] };

/** Talk one man away: the writer's Cook the Books aims at the slips, and his running fills it either way (rule 58). */
export const policyWriter: CaseDef = {
  id: POLICY_WRITER, name: "The Policy Writer", act: 2, tier: "normal", street: true,
  place: lanternRowMirrored,
  opening: { who: { by: "enemy", enemy: BOOKKEEPER, cast: POLICY_WRITER_NAME }, says: "Play a number, mister. Nickel gets you sixty." },
  people: [],
  // Lint 8: a lookout (a Precinct Dick) beside the writer and his muscle; the two alone sat under Act 2's floor of 9.
  enemies: [{ enemy: BOOKKEEPER, cast: { cast: "fixed", name: POLICY_WRITER_NAME }, ownStep: stepKey("spot_the_slips") }, cast(BOOTLEGGER, "his muscle"), cast(PRECINCT_DICK, "the lookout"), later(COYLE_ASKING, PRECINCT_DICK)],
  waves: [dunnesTorpedo, wave([cast(FLATFOOT, "the beat cop"), slot(PRECINCT_DICK), cast(BOOTLEGGER, "Coyle's collector"), later(COYLE_ASKING, BOOTLEGGER)], LAST_WAVE_TURN.normal, undefined, { waits: 0.93 })],
  scene: { name: "Lantern Row", pattern: null },
  beats: inOrder(
    step("spot_the_slips", "Spot the slips", [symbols(4, "lens", "key")], { at: 0.34, pose: "look", onFill: [fleeCast(BOOKKEEPER, POLICY_WRITER_NAME)] }),
    step("the_days_take", "The day's take", [symbols(5, "lips", "key")], { at: 0.3, pose: "lips" }),
  ),
  optional: null, rival: null, onClose: [], followUps: [],
};

const tunnelUp = action("up_the_tunnel", "Up the Tunnel", [summon(BOOTLEGGER, 1, 3)]);
const stacked = action("crates_stacked", "Crates Stacked", []);
const TUNNEL: Place = { plate: "bg/district/cut", mirror: false, ways: [] };

/** A swarm stopped at its source: Bootleggers come up the tunnel until the gate drops (rule 139) or the night's load is up. */
export const tunnelMouth: CaseDef = {
  id: TUNNEL_MOUTH, name: "The Tunnel Mouth", act: 2, tier: "normal", street: true,
  place: TUNNEL,
  opening: null,
  people: [],
  // One Bootlegger up top and the cop paid to watch (section 8 said two Bootleggers): beside the tunnel's two more, two
  // left an attack-only deck short (lint 1), each Bottle's Drunk turning its Jabs to misses, and lint 8 over its top.
  enemies: [slot(BOOTLEGGER), cast(FLATFOOT, "the tunnel cop"), later(COYLE_ASKING, PRECINCT_DICK)],
  waves: [dunnesTorpedo, wave([cast(BOOTLEGGER, "the night foreman"), slot(TORPEDO), later(COYLE_ASKING, GOON)], LAST_WAVE_TURN.normal)],
  scene: {
    name: "The Crown Line's Mouth",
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
  scene: { name: "The Cold Water", at: 0.75, pattern: cycle([], [coldWater], [{ when: { swap: "stepFilled", step: stepKey("the_cab_door") }, from: coldWater, to: action("the_water_floods_in_act2", "Cold water", [damage(12, { target: player })], "water") }]) },
  beats: [
    together(step("the_cab_door", "The cab door", [symbols(3, "boot", "key")], { at: 0.38, pose: "force", subject: { thing: "the cab door", at: { x: 0.49, lift: 0.1 } } })),
    { steps: [step("the_drivers_belt", "The driver's belt", [symbols(3, "lens", "lips")], { at: 0.4, pose: "lens", subject: { person: DRIVER } })], people: [{ who: DRIVER, at: IN_THE_CAB }] },
    { steps: [step("up_the_ladder", "Up the ladder", [symbols(3, "boot", "book")], { at: 0.16, pose: "lips", subject: { person: DRIVER } })], people: [{ who: DRIVER, at: 0.3 }] },
  ],
  optional: { key: stepKey("a_case_of_rye"), name: "A case of rye", goal: symbols(1, "book"), reward: [{ op: "reward", grant: { grant: "gold", amount: 15 } }] },
  rival: null, onClose: [], followUps: [],
};

const BROTHER = "the brother";

/** A room that stands you drinks: a sandhog's wake, the wake pouring a Bourbon every other turn. */
export const wakeAtTheAnchor: CaseDef = {
  id: WAKE_AT_THE_ANCHOR, name: "The Wake at the Anchor", act: 2, tier: "normal", street: true,
  place: { plate: "bg/case/closing_time_at_the_anchor", mirror: false, ways: [] },
  opening: { who: { by: "enemy", enemy: SANDHOG, cast: BROTHER }, says: "He drank your gin, Feeney. Now he's dead." },
  people: [],
  enemies: [cast(SANDHOG, BROTHER), cast(BOOTLEGGER, "Feeney"), later(COYLE_ASKING, FLATFOOT)],
  waves: [dunnesTorpedo, wave([cast(SANDHOG, "the widow's brother"), slot(GOON), later(COYLE_ASKING, BOOTLEGGER)], LAST_WAVE_TURN.normal)],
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
  enemies: [slot(PRECINCT_DICK), cast(PRECINCT_DICK, "the dry squad dick"), later(COYLE_ASKING, FLATFOOT)],
  waves: [dunnesTorpedo, wave([cast(PRECINCT_DICK, "the wagon cop"), slot(TORPEDO), later(COYLE_ASKING, FLATFOOT)], LAST_WAVE_TURN.normal, undefined, { via: WAGON })],
  scene: { name: "The Wagon", pattern: null },
  beats: [
    together(step("rosas_story", "Rosa's story", [symbols(4, "lens", "lips")], { at: 0.2, pose: "lips", faces: "left", subject: { person: ROSA } })),
    { steps: [step("get_her_clear", "Get her clear", [symbols(5, "boot", "key")], { at: 0.18, pose: "key", subject: { person: ROSA } })], people: [{ who: ROSA, at: 0.32 }] },
  ],
  optional: null, rival: null, onClose: [], followUps: [],
};

const BAG_MAN_NAME = "the bag man";

/** Pick the right enemy: take the bag man early, knowing the night man steps in the moment the street is clear. */
export const bagMan: CaseDef = {
  id: BAG_MAN, name: "The Bag Man", act: 2, tier: "normal", street: true,
  place: { plate: "bg/district/lantern_row", mirror: false, ways: [] },
  opening: { who: { by: "enemy", enemy: PRECINCT_DICK, cast: BAG_MAN_NAME }, says: "Coyle's money, pal. Walk around." },
  people: [],
  enemies: [cast(PRECINCT_DICK, BAG_MAN_NAME), slot(BOOTLEGGER), later(COYLE_ASKING, FLATFOOT)],
  waves: [dunnesTorpedo, wave([cast(BOUNCER, "the night man"), slot(GOON), later(COYLE_ASKING, PRECINCT_DICK)], LAST_WAVE_TURN.normal, undefined, { waits: 0.9 })],
  scene: { name: "Lantern Row", pattern: null },
  beats: inOrder(
    step("which_bag", "Which bag", [symbols(5, "lens", "book")], { at: 0.28, pose: "look" }),
    step("the_bag", "The bag", [defeat({ cast: BAG_MAN_NAME }), symbols(4, "lips", "book")], { at: 0.34, pose: "lips", names: { cast: BAG_MAN_NAME } }),
  ),
  optional: null, rival: null, onClose: [], followUps: [],
};

const picketLine: Place = { plate: "bg/district/cut", mirror: true, ways: [] };

/** Coffee on the side: the old sandhog at his barrel, the scabs who took the strikers' coffee. */
export const picketCoffee: CaseDef = {
  id: PICKET_COFFEE, name: "Coffee on the Picket Line", act: 2, tier: "normal", street: true,
  place: picketLine,
  opening: { who: { by: "enemy", enemy: PICKET_CAPTAIN, cast: "the scab foreman" }, says: "Coffee's for working men. You working, mister?" },
  people: [{ who: OLD_SANDHOG, at: 0.07 }],
  // Lint 8: the scab foreman is a Picket Captain whose Call the Line brings the Sandhog the scabs brought (section 8's
  // Goon beside a Dick, and a Sandhog on turn 2, showed 25), and the last wave a Goon, a Flatfoot and a Sandhog.
  enemies: [cast(PICKET_CAPTAIN, "the scab foreman"), slot(PRECINCT_DICK), later(COYLE_ASKING, FLATFOOT)],
  waves: [dunnesTorpedo, wave([slot(GOON), slot(FLATFOOT), slot(SANDHOG), later(COYLE_ASKING, BOOTLEGGER)], LAST_WAVE_TURN.normal)],
  scene: { name: "The Picket Line", pattern: null },
  beats: [
    together(step("ask_the_old_man", "Ask the old man", [symbols(4, "lips", "book")], { at: 0.16, pose: "lips", faces: "left", subject: { person: OLD_SANDHOG } })),
    { steps: [step("off_the_scabs_wagon", "Off the scabs' wagon", [symbols(5, "boot", "lens")], { at: 0.24, pose: "lens" })], place: { ...picketLine, mirror: false }, people: [] },
  ],
  optional: { key: stepKey("share_the_coffee"), name: "Share the coffee", goal: symbols(1, "lips"), reward: [{ op: "heal", amount: 5 }] },
  rival: null, onClose: [], followUps: [],
};

const TROLLEY_DOOR = wayId("trolley_door");
const trolleyStop: Place = { plate: "bg/case/dips_on_the_trolley_act1", mirror: false, ways: [{ id: TROLLEY_DOOR, at: { x: 0.86, lift: 0.12 } }] };

/** A step that grows at a story stop: the dry agents board at the car barn (ruling 27: tied to people, never to a turn). */
export const ryeOnTheTrolley: CaseDef = {
  id: RYE_ON_THE_TROLLEY, name: "Rye on the Trolley", act: 2, tier: "normal", street: true,
  place: trolleyStop,
  opening: { who: { by: "person", person: MOTORMAN }, says: "Next stop, the car barn. End of the line." },
  people: [],
  enemies: [cast(BOOTLEGGER, "the one with the suitcase"), slot(BOOTLEGGER), later(COYLE_ASKING, PRECINCT_DICK)],
  waves: [
    dunnesTorpedo,
    {
      // Lint 25: three dry agents board (section 8 named two), so the last wave outweighs the two Bootleggers.
      ...wave([cast(PRECINCT_DICK, "the dry agent"), slot(FLATFOOT), slot(FLATFOOT), later(COYLE_ASKING, FLATFOOT)], LAST_WAVE_TURN.normal, undefined, { via: TROLLEY_DOOR }),
      onIn: [rewrite("before_the_next_stop", rewritten("Off at the car barn", [symbols(6, "key", "book")]))],
    },
  ],
  scene: { name: "The Trolley", pattern: null },
  beats: inOrder(
    step("which_suitcases", "Which suitcases", [symbols(4, "lens", "lips")], { at: 0.24, pose: "look" }),
    step("before_the_next_stop", "Before the next stop", [symbols(5, "key", "book")], { at: 0.3, pose: "key" }),
  ),
  optional: null, rival: null, onClose: [], followUps: [],
};

export const act2StreetCases: readonly CaseDef[] = [policyWriter, tunnelMouth, ryeUnderTheBread, wakeAtTheAnchor, raidWagon, bagMan, picketCoffee, ryeOnTheTrolley];

const streetLead = (id: string, title: string, c: CaseDef["id"], text: string, reads: LeadDef["reads"] = [COYLE_ASKING, DUNNE_PAYING]): LeadDef => ({
  id: leadId(id), act: 2, kind: "street", title, text, lifespan: 2, cold: { cold: "vanish" }, target: { kind: "case", case: c }, reads,
});

export const act2StreetLeads: NonEmpty<LeadDef> = [
  streetLead("street_policy_writer_act2", "The Policy Writer", POLICY_WRITER,
    "A policy writer on Lantern Row pays sixty to one on the number, and nobody on the Row has ever collected. He keeps the day's slips in his hat and a Coyle man at his elbow. The beat cop hasn't decided whose side he's on."),
  streetLead("street_tunnel_mouth_act2", "The Tunnel Mouth", TUNNEL_MOUTH,
    "Crates come up out of the Crown Line dig every night, carried by men who aren't sandhogs. They come up faster than anybody can count them. There's a timber gate on the tunnel mouth that nobody ever drops."),
  streetLead("street_rye_under_the_bread_act2", "Rye Under the Bread", RYE_UNDER_THE_BREAD,
    "A bakery truck went off the end of Pier Nine before dawn, heavy for a load of bread, with the driver still in the cab. The water is cold enough to stop a heart. The cases in the back clink.", []),
  streetLead("street_wake_at_the_anchor_act2", "The Wake at the Anchor", WAKE_AT_THE_ANCHOR,
    "A sandhog died of bathtub gin, and his wake at the Anchor has found the man who sold it. The brother has him by the collar, and the whole room is standing rounds. Somebody is going to swing before the toast is done."),
  streetLead("street_raid_wagon_act2", "The Raid Wagon", RAID_WAGON,
    "The dry squad has Rosa Quill up against the wagon in the rain, and the wagon's men are climbing down. She says she only pours the stuff. They'd like her to say it to a judge."),
  streetLead("street_bag_man_act2", "The Bag Man", BAG_MAN,
    "Coyle's bag man walks Friday's money down Lantern Row with a bootlegger for company, and the Bell's night man waits under the bell sign to take it in. Only one of the bags is the money."),
  streetLead("street_picket_coffee_act2", "Coffee on the Picket Line", PICKET_COFFEE,
    "Scabs took the strikers' coffee off the picket line at the Cut, and the old sandhog at the burn barrel watched them do it. Somebody ought to say something. The scabs came on a wagon, and the wagon has more of them."),
  streetLead("street_rye_on_the_trolley_act2", "Rye on the Trolley", RYE_ON_THE_TROLLEY,
    "Two men ride the Cable Street trolley with suitcases that clink. The motorman says the dry agents board at the car barn, end of the line. Whatever is in the suitcases had better be gone by then."),
];
