// Act 3's street (act3-staged.md section 3.11): Act 1's eight shapes, each keeping its one idea and turned strange, on
// its Act 1 plate under the Act 3 grade. Each is ordinary, reads the calendar (league_knows: one more in the first wave
// and one in the last; tenants_out: a Tenant on turn 2), sets no flag, and can be passed by fighting unless it has no
// enemies. Ids end `_act3`. Three show a find for the kit (story v2 C9, rule 190): the coal cellar's candle, the
// jungle's chalk and the last car's bell. Each tells one event, its own person and night (C9: the laundry truck has its
// own driver), so each is `once` (rule 122): it comes back only when no street case of the act is left unplayed (the
// Her Mark 4c look, finding 3: the same truck went off the same pier on days 5 and 11).

import type { CardDef, CaseDef, EnemyId, EnemySlot, LeadDef, NonEmpty, Place } from "@yard/core";
import { cardId, caseId, leadId, stepKey, wayId } from "@yard/core";
import { DRIFTER, MOTORMAN, SUPER, TUESDAY } from "../act1/people.ts";
import { LAUNDRY_DRIVER, MARKED_MAN } from "../act2/people.ts";
import { SNEAKY_PETE } from "../act1/cards.ts";
import { LAST_WAVE_TURN, action, allEnemies, apply, chosen, cycle, damage, defeat, face, fleeCast, inOrder, later, player, says, self, step, summon, symbols, together, wave } from "../dsl.ts";
import { SEWER_RAT } from "../act1/enemies.ts";
import { LEAGUE_KNOWS, TENANTS_OUT } from "./flags.ts";
import { CART_PASSENGER, CHORISTER, GUEST_FROM_BELOW, LAMPLIGHTER, MASKED_GUEST, PALE_CRAWLER, USHER } from "./enemies.ts";

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });
const cast = (enemy: EnemyId, name: string): EnemySlot => ({ enemy, cast: { cast: "fixed", name }, ownStep: null });
const tenantOut = wave([later(TENANTS_OUT, GUEST_FROM_BELOW)], 2);
/** Rule 185 from day 5: one more in the first wave and one in the last, a Lamplighter and an Usher unless a case says otherwise. */
const leagueFirst = later(LEAGUE_KNOWS, LAMPLIGHTER);
const leagueLast = later(LEAGUE_KNOWS, USHER);

export const SHELL_GAME_3 = caseId("the_shell_game_act3");
export const COAL_CELLAR_3 = caseId("rats_in_the_coal_cellar_act3");
export const TRUCK_3 = caseId("a_truck_off_pier_nine_act3");
export const TWO_DRUNKS_3 = caseId("two_drunks_swinging_act3");
export const PADDY_WAGON_3 = caseId("the_paddy_wagon_act3");
export const DEAD_CART = caseId("the_dead_cart_act3");
export const JUNGLE_COFFEE_3 = caseId("coffee_in_the_jungle_act3");
export const LAST_CAR = caseId("the_last_car_up_the_hill_act3");

const SHELL_MAN = "the shell man";

/** Talk one man away: the pea is a chalk pellet, and whoever loses goes home with a chalked palm. */
export const shellGame3: CaseDef = {
  id: SHELL_GAME_3, name: "The Shell Game", act: 3, tier: "normal", street: true, once: true,
  place: { plate: "bg/case/shell_game_act1", mirror: true, ways: [] },
  opening: null,
  people: [],
  enemies: [cast(MASKED_GUEST, SHELL_MAN), cast(USHER, "the muscle"), leagueFirst],
  waves: [tenantOut, wave([slot(LAMPLIGHTER), slot(USHER), leagueLast], LAST_WAVE_TURN.normal, undefined, { waits: 0.93 })],
  scene: { name: "Crown Hill Steps", pattern: null },
  beats: inOrder(
    step("watch_the_shells", "Watch the shells", [symbols(5, "lens", "key")], { at: 0.34, pose: "look", onFill: [fleeCast(MASKED_GUEST, SHELL_MAN)] }),
    step("the_chalked_hands", "Stop the game", [symbols(5, "lips", "key")], { at: 0.3, pose: "lips" }),
  ),
  optional: null, rival: null, onClose: [], followUps: [],
};

const CHUTE = wayId("chute");
const COAL = wayId("coal");
const CHUTE_MOUTH = { x: 0.04, lift: 0.12 } as const;
const coalCellarPlace: Place = { plate: "bg/case/rats_in_the_coal_cellar_act1", mirror: true, ways: [{ id: CHUTE, at: CHUTE_MOUTH }, { id: COAL, at: 0.62 }] };
const ratsUp = action("rats_up_the_chute", "Rats", [summon(SEWER_RAT, 1, 4)]);

/** Block the swarm at its source: the rats are running from the Crawlers come up the Crown Line. */
export const coalCellar3: CaseDef = {
  id: COAL_CELLAR_3, name: "Rats in the Coal Cellar", act: 3, tier: "normal", street: true, once: true,
  place: coalCellarPlace,
  opening: { who: { by: "person", person: SUPER }, says: "I saw something long and white down there this morning. I ain't going back down." },
  people: [],
  enemies: [slot(SEWER_RAT), slot(SEWER_RAT), slot(SEWER_RAT), slot(PALE_CRAWLER), leagueFirst],
  waves: [tenantOut, wave([slot(PALE_CRAWLER), slot(PALE_CRAWLER), leagueLast], LAST_WAVE_TURN.normal, undefined, { via: COAL })],
  scene: {
    name: "The Coal Chute",
    pattern: cycle([], [ratsUp], [{ when: { swap: "stepFilled", step: stepKey("block_the_chute") }, from: ratsUp, to: action("chute_quiet", "Boarded up", []) }]),
    at: CHUTE_MOUTH,
  },
  beats: inOrder(
    step("block_the_chute", "Block the chute", [symbols(5, "boot", "key")], { at: 0.15, pose: "force", faces: "left", subject: { thing: "the chute", at: CHUTE_MOUTH } }),
    step("the_furnace", "Light the furnace", [symbols(5, "boot", "key")], { at: 0.26, pose: "force", subject: { thing: "the furnace", at: 0.33 } }),
  ),
  optional: null, rival: null, onClose: [], followUps: [],
  find: { kind: "candle", name: "A tallow candle", picture: "piece/tallow" },
};

const IN_THE_CAB = { x: 0.495, lift: 0.16 } as const;
const coldWater = action("cold_water_act3", "Cold water", [damage(10, { target: player })], "water");

/**
 * Cold water and a glovebox to be greedy for; the driver's palms are chalked: he was being delivered. No enemies. Story
 * v2 C9 (the split's ruling 13): the laundry truck's own driver on his own figure, not Act 1's.
 */
export const truck3: CaseDef = {
  id: TRUCK_3, name: "A Truck Off Pier Nine", act: 3, tier: "normal", street: true, once: true,
  place: { plate: "bg/case/a_truck_off_pier_nine_act1", mirror: false, ways: [] },
  opening: null,
  people: [{ who: LAUNDRY_DRIVER, at: IN_THE_CAB }],
  enemies: [],
  waves: [],
  scene: { name: "The Lake", at: 0.75, pattern: cycle([], [coldWater], [{ when: { swap: "stepFilled", step: stepKey("the_cab_door") }, from: coldWater, to: action("the_water_floods_in_act3", "Rising water", [damage(14, { target: player })], "water") }]) },
  beats: [
    together(step("the_cab_door", "Force the cab door", [symbols(3, "boot", "key")], { at: 0.38, pose: "force", subject: { thing: "the cab door", at: { x: 0.49, lift: 0.1 } } })),
    { steps: [step("the_drivers_belt", "Haul the driver out", [symbols(3, "lens", "lips")], { at: 0.4, pose: "lens", subject: { person: LAUNDRY_DRIVER } })], people: [{ who: LAUNDRY_DRIVER, at: IN_THE_CAB }] },
    { steps: [step("up_the_ladder", "Up the ladder", [symbols(4, "boot", "book")], { at: 0.16, pose: "lips", subject: { person: LAUNDRY_DRIVER } })], people: [{ who: LAUNDRY_DRIVER, at: 0.3 }] },
  ],
  optional: { key: stepKey("the_glovebox"), name: "Search the glovebox", goal: symbols(1, "book"), reward: [{ op: "reward", grant: { grant: "gold", amount: 15 } }] },
  rival: null, onClose: [], followUps: [],
};

const BIG_ONE = "the big one";

/** A crowd that stands you drinks: the League's mourners drinking a pauper's burial fee. */
export const twoDrunks3: CaseDef = {
  id: TWO_DRUNKS_3, name: "Two Drunks Swinging", act: 3, tier: "normal", street: true, once: true,
  place: { plate: "bg/case/two_drunks_swinging_act1", mirror: false, ways: [] },
  opening: { who: { by: "enemy", enemy: USHER, cast: BIG_ONE }, says: "Buried a nobody today. Drinks on the League!" },
  people: [],
  enemies: [cast(USHER, BIG_ONE), cast(USHER, "the little one"), leagueFirst],
  waves: [tenantOut, wave([cast(USHER, "the undertaker's man"), slot(USHER), slot(LAMPLIGHTER), leagueLast], LAST_WAVE_TURN.normal)],
  scene: { name: "The Crowd", pattern: cycle([], [action("a_round_on_the_league", "A drink for you", [{ op: "addCard", card: SNEAKY_PETE, upgraded: false, temporary: true }]), action("bets_act3", "Laying bets", [])]) },
  beats: inOrder(
    step("get_between_them", "Get between them", [symbols(4, "lips", "key")], { at: 0.34, pose: "lips" }),
    step("break_it_up", "Break it up", [symbols(4, "boot", "lips")], { at: 0.32, pose: "boot" }),
  ),
  optional: null, rival: null, onClose: [], followUps: [],
};

const WAGON = wayId("wagon");

/** Get a man clear before the wagon's men climb down; the wagon is the League's black one. */
export const paddyWagon3: CaseDef = {
  id: PADDY_WAGON_3, name: "The Paddy Wagon", act: 3, tier: "normal", street: true, once: true,
  place: { plate: "bg/case/the_paddy_wagon_act1", mirror: false, ways: [{ id: WAGON, at: { x: 0.76, lift: 0.1 } }] },
  opening: { who: { by: "person", person: DRIFTER }, says: "Sloane! They chalked my hand! Don't let 'em take me!" },
  people: [{ who: DRIFTER, at: 0.07 }],
  enemies: [cast(USHER, "the hearse man"), cast(LAMPLIGHTER, "the chalker"), leagueFirst],
  waves: [tenantOut, wave([slot(USHER), slot(USHER), leagueLast], LAST_WAVE_TURN.normal, undefined, { via: WAGON })],
  scene: { name: "The Black Wagon", pattern: null },
  beats: [
    together(step("the_drifters_story", "Hear him out", [symbols(4, "lens", "lips")], { at: 0.2, pose: "lips", faces: "left", subject: { person: DRIFTER } })),
    { steps: [step("get_him_clear", "Get him clear", [symbols(4, "boot", "key")], { at: 0.18, pose: "key", subject: { person: DRIFTER } })], people: [{ who: DRIFTER, at: 0.32 }] },
  ],
  optional: null, rival: null, onClose: [], followUps: [],
};

const CARTER = "the cart driver";

/** The last of those on the cart, in the picture. */
const CART_TAIL = { x: 0.6, lift: 0.28 } as const;

/** What a body pays, on Regular and on Hard alike, and how many are on the cart as it stops at the pier. */
const A_BODY = 10;
const ABOARD = 4;

/**
 * The League pays by the body, and the driver doesn't mind whose: while he is up, one of the dead gets off his cart every
 * turn, and whoever you put down is loaded, never stands again and pays you. Put him down first and her husband is back
 * sooner, nobody else gets off, and that is the end of the money.
 */
export const deadCart: CaseDef = {
  id: DEAD_CART, name: "The Dead Cart", act: 3, tier: "normal", street: false,
  mech: says(`While the driver is up, one gets off his cart every turn. Put anybody on it, and you get ${A_BODY} gold.`, `Back on the cart: ${A_BODY} gold`, { rule: { id: "cart", driver: { enemy: LAMPLIGHTER, cast: CARTER }, pays: A_BODY, off: CART_PASSENGER, aboard: ABOARD, from: CART_TAIL } }),
  place: { plate: "bg/case/the_dead_cart_act3", mirror: false, ways: [] },
  opening: { who: { by: "enemy", enemy: LAMPLIGHTER, cast: CARTER }, says: "League pays a dollar a body. Finders keepers." },
  people: [],
  enemies: [cast(LAMPLIGHTER, CARTER), cast(MASKED_GUEST, "a masked gentleman")],
  // The gentleman rings for a Lamplighter of his own, so nobody else comes in on turn 2 (the owner, BRIEF 5.13: "It's more
  // like there was one guy who was calling two dudes").
  waves: [tenantOut, wave([cast(USHER, "the undertaker"), leagueFirst], LAST_WAVE_TURN.normal, undefined, { waits: 0.9 })],
  scene: { name: "Pier Nine", pattern: null },
  beats: inOrder(
    step("which_body", "Find her husband", [symbols(5, "lens", "book")], { at: 0.28, pose: "look" }),
    step("the_widows_man", "Get her husband back", [defeat({ cast: CARTER }), symbols(4, "lips", "book")], { at: 0.34, pose: "lips", names: { cast: CARTER } }),
  ),
  optional: null, rival: null, onClose: [], followUps: [],
};

const NEW_MAN = "the new man";
const morningJungle: Place = { plate: "bg/case/coffee_in_the_jungle_act1", mirror: false, ways: [] };

/** Coffee on the side; the new man at Tuesday's fire is a Tenant, and his bindle holds a vanished man's boots. */
export const jungleCoffee3: CaseDef = {
  id: JUNGLE_COFFEE_3, name: "Coffee in the Jungle", act: 3, tier: "normal", street: true, once: true,
  place: morningJungle,
  opening: null,
  people: [{ who: TUESDAY, at: 0.07 }],
  enemies: [cast(GUEST_FROM_BELOW, NEW_MAN), slot(LAMPLIGHTER), leagueFirst],
  waves: [wave([slot(SEWER_RAT), slot(SEWER_RAT), later(TENANTS_OUT, GUEST_FROM_BELOW)], 2), wave([slot(GUEST_FROM_BELOW), slot(USHER), leagueLast], LAST_WAVE_TURN.normal)],
  scene: { name: "The Jungle", pattern: null },
  beats: [
    together(step("ask_tuesday_about_him", "Ask Tuesday about him", [symbols(4, "lips", "book")], { at: 0.16, pose: "lips", faces: "left", subject: { person: TUESDAY } })),
    { steps: [step("off_his_bindle", "Off his bindle", [symbols(4, "boot", "lens")], { at: 0.24, pose: "lens" })], place: { ...morningJungle, mirror: true }, people: [] },
  ],
  optional: { key: stepKey("share_the_coffee"), name: "Share the coffee", goal: symbols(1, "lips"), reward: [{ op: "heal", amount: 6 }] },
  rival: null, onClose: [], followUps: [],
  find: { kind: "chalk", name: "Tuesday's chalk", picture: "piece/tuesday_chalk" },
};

/** His hat, chalked: on one of them it draws the others, and still in your hand it draws them all. It is no use to the case. */
const CHALKED_HAT = cardId("chalked_hat");
const hat = face(2, [{ op: "mech", id: "case", ev: "hat", n: 1, target: chosen }], [], [apply("shaken", 2, self), apply("grit", 2, allEnemies)]);
export const act3StreetCards: readonly CardDef[] = [
  { id: CHALKED_HAT, name: "The Chalked Hat", rarity: "special", archetype: "neutral", type: "skill", symbols: [], oneForm: true, base: hat, upgraded: hat },
];

/**
 * Everybody is on the car when you get on, and nobody gets on later. The marked man pushes his hat on you every turn, and
 * they swing at whoever wears it. Story v2 C9 (the split's ruling 14): the marked man stands at the front of the car, the chalk on his hat band,
 * and Spot the marked man is worked on him.
 */
export const lastCar: CaseDef = {
  id: LAST_CAR, name: "The Last Car Up the Hill", act: 3, tier: "normal", street: false,
  mech: says("The marked man wants you to have his hat, every turn. They swing at whoever wears it.", "They swing at the hat", { rule: { id: "hat", hat: CHALKED_HAT } }),
  place: { plate: "bg/case/dips_on_the_trolley_act1", mirror: false, ways: [] },
  opening: null,
  people: [{ who: MARKED_MAN, at: 0.08 }],
  enemies: [cast(CHORISTER, "the hymn-singer"), slot(USHER), slot(LAMPLIGHTER)],
  waves: [tenantOut],
  scene: { name: "The Last Car", pattern: null },
  beats: inOrder(
    step("spot_the_marked_man", "Spot the marked man", [symbols(5, "lens", "lips")], { at: 0.24, pose: "look", faces: "left", subject: { person: MARKED_MAN } }),
    step("before_the_hill_stop", "Keep him on the car", [symbols(5, "key", "book")], { at: 0.3, pose: "key" }),
  ),
  optional: null, rival: null, onClose: [], followUps: [],
  find: { kind: "bell", name: "A trolley bell", picture: "piece/trolley_bell" },
};

export const act3StreetCases: readonly CaseDef[] = [shellGame3, coalCellar3, truck3, twoDrunks3, paddyWagon3, deadCart, jungleCoffee3, lastCar];

const streetLead = (id: string, title: string, c: CaseDef["id"], reads: LeadDef["reads"] = [LEAGUE_KNOWS, TENANTS_OUT]): LeadDef => ({
  id: leadId(id), act: 3, kind: "street", title, lifespan: 2, cold: { cold: "vanish" }, target: { kind: "case", case: c }, reads,
});

/** Act 1 scenes with this act's people in them: what you walk into on the beat with the whole board gone, and at no other time. */
export const act3StreetLeads: NonEmpty<LeadDef> = [
  streetLead("street_shell_game_act3", "The Shell Game", SHELL_GAME_3),
  streetLead("street_coal_cellar_act3", "Rats in the Coal Cellar", COAL_CELLAR_3),
  streetLead("street_truck_off_the_pier_act3", "A Truck Off Pier Nine", TRUCK_3, []),
  streetLead("street_two_drunks_act3", "Two Drunks Swinging", TWO_DRUNKS_3),
  streetLead("street_paddy_wagon_act3", "The Paddy Wagon", PADDY_WAGON_3),
  streetLead("street_jungle_coffee_act3", "Coffee in the Jungle", JUNGLE_COFFEE_3),
];

/** Two of them stayed, each a fight of its own in the act's pool (docs/yard/four-dollars/fights.md 6). */
export const act3StayedLeads: readonly LeadDef[] = [
  { ...streetLead("street_dead_cart_act3", "The Dead Cart", DEAD_CART), kind: "pool", lifespan: 4 },
  { ...streetLead("street_last_car_act3", "The Last Car Up the Hill", LAST_CAR, [TENANTS_OUT]), kind: "pool", lifespan: 4 },
];
