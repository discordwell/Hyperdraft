// Act 3's street (act3-staged.md section 3.11): Act 1's eight shapes, each keeping its one idea and turned strange, on
// its Act 1 plate under the Act 3 grade. Each is ordinary, reads the calendar (league_knows: one more in the first wave
// and one in the last; tenants_out: a Tenant on turn 2), sets no flag, and can be passed by fighting unless it has no
// enemies. Ids end `_act3`.

import type { CaseDef, EnemyId, EnemySlot, LeadDef, NonEmpty, Place } from "@yard/core";
import { caseId, leadId, stepKey, wayId } from "@yard/core";
import { DRIFTER, DRIVER, MOTORMAN, SUPER, TUESDAY } from "../people.ts";
import { SNEAKY_PETE } from "../cards/given.ts";
import { LAST_WAVE_TURN, action, cycle, damage, defeat, fleeCast, inOrder, later, player, rewrite, rewritten, step, summon, symbols, together, wave } from "../dsl.ts";
import { SEWER_RAT } from "../act1/enemies.ts";
import { LEAGUE_KNOWS, TENANTS_OUT } from "./flags.ts";
import { CHORISTER, GUEST_FROM_BELOW, LAMPLIGHTER, MASKED_GUEST, PALE_CRAWLER, USHER } from "./enemies.ts";

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });
const cast = (enemy: EnemyId, name: string): EnemySlot => ({ enemy, cast: { cast: "fixed", name }, ownStep: null });
/** Rule 142: an Usher's Hush aims at its case's last step, and one who arrives later takes the first Usher's. */
const aimed = (enemy: EnemyId, step: string, name: string | null = null): EnemySlot => ({ enemy, cast: name === null ? null : { cast: "fixed", name }, ownStep: stepKey(step) });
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
  id: SHELL_GAME_3, name: "The Shell Game", act: 3, tier: "normal", street: true,
  place: { plate: "bg/case/shell_game_act1", mirror: true, ways: [] },
  opening: { who: { by: "enemy", enemy: MASKED_GUEST, cast: SHELL_MAN }, says: "Find the chalk, sir. Everybody plays tonight." },
  people: [],
  enemies: [cast(MASKED_GUEST, SHELL_MAN), aimed(USHER, "the_chalked_hands", "the muscle"), leagueFirst],
  waves: [tenantOut, wave([cast(LAMPLIGHTER, "the corner's lamplighter"), slot(USHER), leagueLast], LAST_WAVE_TURN.normal, undefined, { waits: 0.93 })],
  scene: { name: "Crown Hill Steps", pattern: null },
  beats: inOrder(
    step("watch_the_shells", "Watch the shells", [symbols(5, "lens", "key")], { at: 0.34, pose: "look", onFill: [fleeCast(MASKED_GUEST, SHELL_MAN)] }),
    step("the_chalked_hands", "The chalked hands", [symbols(6, "lips", "key")], { at: 0.3, pose: "lips" }),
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
  id: COAL_CELLAR_3, name: "Rats in the Coal Cellar", act: 3, tier: "normal", street: true,
  place: coalCellarPlace,
  opening: { who: { by: "person", person: SUPER }, says: "Rats come up the chute like something's behind 'em." },
  people: [],
  enemies: [slot(SEWER_RAT), slot(SEWER_RAT), slot(SEWER_RAT), slot(PALE_CRAWLER), leagueFirst],
  waves: [tenantOut, wave([slot(PALE_CRAWLER), slot(PALE_CRAWLER), leagueLast], LAST_WAVE_TURN.normal, undefined, { via: COAL })],
  scene: {
    name: "The Coal Chute",
    pattern: cycle([], [ratsUp], [{ when: { swap: "stepFilled", step: stepKey("block_the_chute") }, from: ratsUp, to: action("chute_quiet", "Scratching", []) }]),
    at: CHUTE_MOUTH,
  },
  beats: inOrder(
    step("block_the_chute", "Block the chute", [symbols(5, "boot", "key")], { at: 0.15, pose: "force", faces: "left", subject: { thing: "the chute", at: CHUTE_MOUTH } }),
    step("the_furnace", "The furnace", [symbols(6, "boot", "key")], { at: 0.26, pose: "force", subject: { thing: "the furnace", at: 0.33 } }),
  ),
  optional: null, rival: null, onClose: [], followUps: [],
};

const IN_THE_CAB = { x: 0.495, lift: 0.16 } as const;
const coldWater = action("cold_water_act3", "Cold water", [damage(10, { target: player })], "water");

/** Cold water and a glovebox to be greedy for; the driver's palms are chalked: he was being delivered. No enemies. */
export const truck3: CaseDef = {
  id: TRUCK_3, name: "A Truck Off Pier Nine", act: 3, tier: "normal", street: true,
  place: { plate: "bg/case/a_truck_off_pier_nine_act1", mirror: false, ways: [] },
  opening: null,
  people: [{ who: DRIVER, at: IN_THE_CAB }],
  enemies: [],
  waves: [],
  scene: { name: "The Cold Water", at: 0.75, pattern: cycle([], [coldWater], [{ when: { swap: "stepFilled", step: stepKey("the_cab_door") }, from: coldWater, to: action("the_water_floods_in_act3", "Cold water", [damage(14, { target: player })], "water") }]) },
  beats: [
    together(step("the_cab_door", "The cab door", [symbols(4, "boot", "key")], { at: 0.38, pose: "force", subject: { thing: "the cab door", at: { x: 0.49, lift: 0.1 } } })),
    { steps: [step("the_drivers_belt", "The driver's belt", [symbols(4, "lens", "lips")], { at: 0.4, pose: "lens", subject: { person: DRIVER } })], people: [{ who: DRIVER, at: IN_THE_CAB }] },
    { steps: [step("up_the_ladder", "Up the ladder", [symbols(4, "boot", "book")], { at: 0.16, pose: "lips", subject: { person: DRIVER } })], people: [{ who: DRIVER, at: 0.3 }] },
  ],
  optional: { key: stepKey("the_glovebox"), name: "The glovebox", goal: symbols(1, "book"), reward: [{ op: "reward", grant: { grant: "gold", amount: 15 } }] },
  rival: null, onClose: [], followUps: [],
};

const BIG_ONE = "the big one";

/** A crowd that stands you drinks: the League's mourners drinking a pauper's burial fee. */
export const twoDrunks3: CaseDef = {
  id: TWO_DRUNKS_3, name: "Two Drunks Swinging", act: 3, tier: "normal", street: true,
  place: { plate: "bg/case/two_drunks_swinging_act1", mirror: false, ways: [] },
  opening: { who: { by: "enemy", enemy: USHER, cast: BIG_ONE }, says: "Buried a nobody today. Drinks on the League!" },
  people: [],
  enemies: [aimed(USHER, "break_it_up", BIG_ONE), aimed(USHER, "break_it_up", "the little one"), leagueFirst],
  waves: [tenantOut, wave([cast(USHER, "the undertaker's man"), slot(USHER), slot(LAMPLIGHTER), leagueLast], LAST_WAVE_TURN.normal)],
  scene: { name: "The Crowd", pattern: cycle([], [action("a_round_on_the_league", "A Round", [{ op: "addCard", card: SNEAKY_PETE, upgraded: false, temporary: true }]), action("bets_act3", "Bets", [])]) },
  beats: inOrder(
    step("get_between_them", "Get between them", [symbols(5, "lips", "key")], { at: 0.34, pose: "lips" }),
    step("break_it_up", "Break it up", [symbols(6, "boot", "lips")], { at: 0.32, pose: "boot" }),
  ),
  optional: null, rival: null, onClose: [], followUps: [],
};

const WAGON = wayId("wagon");

/** Get a man clear before the wagon's men climb down; the wagon is the League's black one. */
export const paddyWagon3: CaseDef = {
  id: PADDY_WAGON_3, name: "The Paddy Wagon", act: 3, tier: "normal", street: true,
  place: { plate: "bg/case/the_paddy_wagon_act1", mirror: false, ways: [{ id: WAGON, at: { x: 0.76, lift: 0.1 } }] },
  opening: { who: { by: "person", person: DRIFTER }, says: "Sloane! They chalked my hand! Don't let 'em take me!" },
  people: [{ who: DRIFTER, at: 0.07 }],
  enemies: [aimed(USHER, "get_him_clear", "the hearse man"), cast(LAMPLIGHTER, "the chalker"), leagueFirst],
  waves: [tenantOut, wave([slot(USHER), slot(USHER), leagueLast], LAST_WAVE_TURN.normal, undefined, { via: WAGON })],
  scene: { name: "The Black Wagon", pattern: null },
  beats: [
    together(step("the_drifters_story", "The drifter's story", [symbols(5, "lens", "lips")], { at: 0.2, pose: "lips", faces: "left", subject: { person: DRIFTER } })),
    { steps: [step("get_him_clear", "Get him clear", [symbols(6, "boot", "key")], { at: 0.18, pose: "key", subject: { person: DRIFTER } })], people: [{ who: DRIFTER, at: 0.32 }] },
  ],
  optional: null, rival: null, onClose: [], followUps: [],
};

const CARTER = "the carter";

/** Pick the right enemy: kill the carter and the undertaker steps in at once; a widow's husband is on the League's cart. */
export const deadCart: CaseDef = {
  id: DEAD_CART, name: "The Dead Cart", act: 3, tier: "normal", street: true,
  place: { plate: "bg/case/the_ragmans_cart_act1", mirror: false, ways: [] },
  opening: { who: { by: "enemy", enemy: LAMPLIGHTER, cast: CARTER }, says: "League pays a dollar a body. Finders keepers." },
  people: [],
  enemies: [cast(LAMPLIGHTER, CARTER), cast(MASKED_GUEST, "the gentleman"), leagueFirst],
  // The Masked Guest keeps one Lamplighter now (2026-12-07, the join; the owner, BRIEF 5.13: "It's more like there was
  // one guy who was calling two dudes"), so the one he rang in on turn 1 comes in the turn-2 wave instead, at the same
  // time (rule 177): the first three turns stay in lint 8's band (they fell to 6.7 of 10). The whole-run tune
  // measures it.
  waves: [wave([slot(LAMPLIGHTER), later(TENANTS_OUT, GUEST_FROM_BELOW)], 2), wave([cast(USHER, "the undertaker"), slot(LAMPLIGHTER), leagueLast], LAST_WAVE_TURN.normal, undefined, { waits: 0.9 })],
  scene: { name: "Pier Nine", pattern: null },
  beats: inOrder(
    step("which_body", "Which body", [symbols(6, "lens", "book")], { at: 0.28, pose: "look" }),
    step("the_widows_man", "The widow's man", [defeat({ cast: CARTER }), symbols(4, "lips", "book")], { at: 0.34, pose: "lips", names: { cast: CARTER } }),
  ),
  optional: null, rival: null, onClose: [], followUps: [],
};

const NEW_MAN = "the new man";
const morningJungle: Place = { plate: "bg/case/coffee_in_the_jungle_act1", mirror: false, ways: [] };

/** Coffee on the side; the new man at Tuesday's fire is a Tenant, and his bindle holds a vanished man's boots. */
export const jungleCoffee3: CaseDef = {
  id: JUNGLE_COFFEE_3, name: "Coffee in the Jungle", act: 3, tier: "normal", street: true,
  place: morningJungle,
  opening: { who: { by: "person", person: TUESDAY }, says: "Sits at my fire. Drinks the coffee. Got no face." },
  people: [{ who: TUESDAY, at: 0.07 }],
  enemies: [cast(GUEST_FROM_BELOW, NEW_MAN), slot(LAMPLIGHTER), leagueFirst],
  waves: [wave([slot(SEWER_RAT), slot(SEWER_RAT), later(TENANTS_OUT, GUEST_FROM_BELOW)], 2), wave([slot(GUEST_FROM_BELOW), slot(USHER), leagueLast], LAST_WAVE_TURN.normal)],
  scene: { name: "The Jungle", pattern: null },
  beats: [
    together(step("ask_tuesday_about_him", "Ask Tuesday about him", [symbols(5, "lips", "book")], { at: 0.16, pose: "lips", faces: "left", subject: { person: TUESDAY } })),
    { steps: [step("off_his_bindle", "Off his bindle", [symbols(6, "boot", "lens")], { at: 0.24, pose: "lens" })], place: { ...morningJungle, mirror: true }, people: [] },
  ],
  optional: { key: stepKey("share_the_coffee"), name: "Share the coffee", goal: symbols(1, "lips"), reward: [{ op: "heal", amount: 6 }] },
  rival: null, onClose: [], followUps: [],
};

const TROLLEY_DOOR = wayId("trolley_door");

/** A step that grows at a story stop: the passenger they mark is getting off at the Hill for good (ruling 27: people, not a turn). */
export const lastCar: CaseDef = {
  id: LAST_CAR, name: "The Last Car Up the Hill", act: 3, tier: "normal", street: true,
  place: { plate: "bg/case/dips_on_the_trolley_act1", mirror: false, ways: [{ id: TROLLEY_DOOR, at: { x: 0.86, lift: 0.12 } }] },
  opening: { who: { by: "person", person: MOTORMAN }, says: "Next stop, Crown Hill. End of the line." },
  people: [],
  enemies: [cast(CHORISTER, "the hymn-singer"), aimed(USHER, "before_the_hill_stop"), leagueFirst],
  waves: [
    tenantOut,
    {
      ...wave([cast(USHER, "an usher boarding"), slot(USHER), leagueLast], LAST_WAVE_TURN.normal, undefined, { via: TROLLEY_DOOR }),
      onIn: [rewrite("before_the_hill_stop", rewritten("Off at Crown Hill", [symbols(7, "key", "book")]))],
    },
  ],
  scene: { name: "The Last Car", pattern: null },
  beats: inOrder(
    step("spot_the_marked_man", "Spot the marked man", [symbols(5, "lens", "lips")], { at: 0.24, pose: "look" }),
    step("before_the_hill_stop", "Before the Hill stop", [symbols(6, "key", "book")], { at: 0.3, pose: "key" }),
  ),
  optional: null, rival: null, onClose: [], followUps: [],
};

export const act3StreetCases: readonly CaseDef[] = [shellGame3, coalCellar3, truck3, twoDrunks3, paddyWagon3, deadCart, jungleCoffee3, lastCar];

const streetLead = (id: string, title: string, c: CaseDef["id"], text: string, reads: LeadDef["reads"] = [LEAGUE_KNOWS, TENANTS_OUT]): LeadDef => ({
  id: leadId(id), act: 3, kind: "street", title, text, lifespan: 2, cold: { cold: "vanish" }, target: { kind: "case", case: c }, reads,
});

export const act3StreetLeads: NonEmpty<LeadDef> = [
  streetLead("street_shell_game_act3", "The Shell Game", SHELL_GAME_3,
    "A gentleman in a white mask is running a shell game on the steps by the Athenaeum, and the swells are lining up to lose. Whoever loses goes home with chalk on his palm. Nobody has asked what the pea is made of."),
  streetLead("street_coal_cellar_act3", "Rats in the Coal Cellar", COAL_CELLAR_3,
    "The super at 40 Tar Street says the rats are pouring up out of his coal chute, all of them at once, like the cellar's on fire. It isn't. Something long and white was down there this morning, and he isn't going back."),
  streetLead("street_truck_off_the_pier_act3", "A Truck Off Pier Nine", TRUCK_3,
    "A laundry truck went off the end of Pier Nine before dawn with the driver still in the cab. It was bound up the Hill with a load of linen and no linen in it. The harbor police are coming after lunch.", []),
  streetLead("street_two_drunks_act3", "Two Drunks Swinging", TWO_DRUNKS_3,
    "Two of the League's ushers buried a pauper at the potter's field this morning and drank his burial money at the Anchor. Now they're in the street swinging at each other, and they're buying the crowd rounds to watch."),
  streetLead("street_paddy_wagon_act3", "The Paddy Wagon", PADDY_WAGON_3,
    "A drifter off the morning freight is up against a boxcar at the Kessler yards with chalk on his palm, and a black wagon with no markings is backing up to him. He says he knew you at the Fourth."),
  streetLead("street_dead_cart_act3", "The Dead Cart", DEAD_CART,
    "A widow on Pier Nine says a cart came for her husband before the morgue wagon could, with a man in League livery driving and a gentleman walking beside it. They pay a dollar a body. She wants him buried in his own name."),
  streetLead("street_jungle_coffee_act3", "Coffee in the Jungle", JUNGLE_COFFEE_3,
    "Old Tuesday came back to the jungle to keep the fire lit, and something has been sitting at it every night since. It drinks the coffee. It has no face, just a window. Tuesday would like a word said to it, by somebody else."),
  streetLead("street_last_car_act3", "The Last Car Up the Hill", LAST_CAR,
    "The last trolley up Crown Hill runs empty but for whoever two men in black have picked out at the bottom. The motorman sees it every night. The passenger they mark gets off at the top and doesn't ride back down."),
];
