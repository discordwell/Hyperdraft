// Walking the beat (rules 111, 122, 149): the 8 street cases of part 1
// section 5, scaled for Act 1, with their street leads. Each is one shape the
// other acts reuse with their own enemies and numbers; each has its own turn
// (talk one man away, clear a swarm, a clock with no enemies, outlast, race a
// meter, pick the right enemy, a heal on the side, a step that grows). They
// set no flags, because a street case can be played more than once.
//
// Act 1 numbers (section 3.3, normal, later cases): enemy HP 28-53, incoming
// 4-8 a turn, single hits 2-8, 4-7 symbols in 2-4 steps or Defeat.

import type { CaseDef, EnemyId, EnemySlot, LeadDef, NonEmpty } from "@yard/core";
import { caseId, leadId, stepKey } from "@yard/core";
import { LAST_WAVE_TURN, action, always, cycle, damage, defeat, fleeAll, placeholderLastWave, player, rewrite, rewritten, inOrder, step, summon, symbols, ownPlate, wave } from "../dsl.ts";
import { E } from "./cases.ts";

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });
const quiet = action("quiet", "Quiet", []);

export const SHELL_GAME = caseId("shell_game_act1");
export const COAL_CELLAR = caseId("rats_in_the_coal_cellar_act1");
export const TRUCK_OFF_THE_PIER = caseId("a_truck_off_pier_nine_act1");
export const TWO_DRUNKS = caseId("two_drunks_swinging_act1");
export const PADDY_WAGON = caseId("the_paddy_wagon_act1");
export const RAGMANS_CART = caseId("the_ragmans_cart_act1");
export const JUNGLE_COFFEE = caseId("coffee_in_the_jungle_act1");
export const TROLLEY_DIPS = caseId("dips_on_the_trolley_act1");

/** Talk one man away: filling step 1 sends the Pickpocket off, and the Mugger is left. Incoming 4, 4, 8. */
export const shellGame: CaseDef = {
  id: SHELL_GAME, name: "The Shell Game", act: 1, tier: "normal", street: true,
  place: ownPlate(SHELL_GAME), opening: null, people: [],
  enemies: [slot(E.pickpocket), slot(E.mugger)],
  waves: [placeholderLastWave("normal", [slot(E.pickpocket), slot(E.mugger)])],
  scene: { name: "Cable and Ninth", pattern: null },
  beats: inOrder(
    step("watch_his_hands", "Watch his hands", [symbols(2, "lens", "key")], { onFill: [fleeAll(E.pickpocket)] }),
    step("the_muscle", "The muscle", [symbols(3, "lips", "key")]),
  ),
  optional: null, rival: null, onClose: [], followUps: [],
};

/** A swarm: a rat comes up the chute every turn while fewer than 4 are out, so killing them all at once is a race. Incoming 6, 8, 8. */
export const coalCellar: CaseDef = {
  id: COAL_CELLAR, name: "Rats in the Coal Cellar", act: 1, tier: "normal", street: true,
  place: ownPlate(COAL_CELLAR), opening: null, people: [],
  enemies: [slot(E.sewerRat), slot(E.sewerRat), slot(E.sewerRat)],
  waves: [placeholderLastWave("normal", [slot(E.sewerRat), slot(E.sewerRat), slot(E.sewerRat)], 4)],
  // The chute empties onto the coal heap in the middle of the cellar, and the rats come up out of the heap.
  scene: { name: "The Coal Chute", pattern: always("rats", "Rats", [summon(E.sewerRat, 1, 4)]), at: { x: 0.4, lift: 0.06 } },
  beats: inOrder(
    step("the_furnace", "The furnace", [symbols(2, "boot", "key")]),
    step("clear_the_cellar", "Clear the cellar", [symbols(3, "boot", "lips")]),
  ),
  optional: null, rival: null, onClose: [], followUps: [],
};

/** A clock with no enemies: the cold water costs 4 a turn (rule 71: only untargeted cards play), and the glovebox pays. Incoming 4, 4, 4. */
export const truckOffThePier: CaseDef = {
  id: TRUCK_OFF_THE_PIER, name: "A Truck Off Pier Nine", act: 1, tier: "normal", street: true,
  place: ownPlate(TRUCK_OFF_THE_PIER), opening: null, people: [],
  enemies: [],
  waves: [],
  // The cold water of the harbour, at the waterline where the ship floats behind the quay wall (the mock r-rain).
  scene: { name: "The Cold Water", pattern: always("cold_water", "Cold water", [damage(4, { target: player })], "water"), at: { x: 0.56, lift: 0.36 } },
  beats: inOrder(
    step("the_cab_door", "The cab door", [symbols(2, "boot", "key")]),
    step("the_drivers_belt", "The driver's belt", [symbols(2, "lens", "lips")]),
    step("up_the_ladder", "Up the ladder", [symbols(2, "boot", "book")]),
  ),
  optional: { key: stepKey("the_glovebox"), name: "The glovebox", goal: symbols(1, "book"), reward: [{ op: "reward", grant: { grant: "gold", amount: 10 } }] },
  rival: null, onClose: [], followUps: [],
};

/**
 * Talk them apart. Its outlast way (Survive 2 enemy turns) went with Survive steps and its
 * Defeat-all way with "all" (encounter v2, 2026-12-04); Break it up takes encounter-v2 6.6's 3 of
 * lips or boot. Incoming 0, 8, 8.
 */
export const twoDrunks: CaseDef = {
  id: TWO_DRUNKS, name: "Two Drunks Swinging", act: 1, tier: "normal", street: true,
  place: ownPlate(TWO_DRUNKS), opening: null, people: [],
  enemies: [slot(E.mugger), slot(E.mugger)],
  waves: [placeholderLastWave("normal", [slot(E.mugger), slot(E.mugger)])],
  scene: { name: "Outside the Anchor", pattern: null },
  beats: inOrder(
    step("get_between_them", "Get between them", [symbols(2, "lips", "key")]),
    step("break_it_up", "Break it up", [symbols(3, "boot", "lips")]),
  ),
  optional: null, rival: null, onClose: [], followUps: [],
};

/**
 * A race: the wagon pulls up and another Yard Bull comes. It was a rival meter of 3 the Scene
 * filled by 1 a turn; a meter is filled only by enemies now (encounter v2, 2026-12-04), so the
 * wagon is the last wave (A2: the Scene's arrival on enemy turn 3, the turn the meter filled,
 * becomes the last wave's turn 4 or 5). Incoming 5, 8, 5.
 */
export const paddyWagon: CaseDef = {
  id: PADDY_WAGON, name: "The Paddy Wagon", act: 1, tier: "normal", street: true,
  place: ownPlate(PADDY_WAGON), opening: null, people: [],
  enemies: [slot(E.yardBull), slot(E.pickpocket)],
  waves: [wave([slot(E.yardBull)], LAST_WAVE_TURN.normal)],
  scene: { name: "The Wagon", pattern: null },
  beats: inOrder(
    step("the_drifters_story", "The drifter's story", [symbols(2, "lens", "lips")]),
    step("out_past_the_boxcars", "Out past the boxcars", [symbols(3, "boot", "key")]),
  ),
  optional: null, rival: null, onClose: [], followUps: [],
};

/** Pick the right enemy: the last step names the Ragpicker, so the Yard Bull can be left standing. Incoming 5, 8, 5. */
export const ragmansCart: CaseDef = {
  id: RAGMANS_CART, name: "The Ragman's Cart", act: 1, tier: "normal", street: true,
  place: ownPlate(RAGMANS_CART), opening: null, people: [],
  enemies: [slot(E.ragpicker), slot(E.yardBull)],
  waves: [placeholderLastWave("normal", [slot(E.yardBull)])],
  scene: { name: "Pier Nine", pattern: null },
  beats: inOrder(
    step("which_cart", "Which cart", [symbols(2, "lens", "book")]),
    step("the_good_coat", "The good coat", [defeat(E.ragpicker), symbols(3, "lips", "book")]),
  ),
  optional: null, rival: null, onClose: [], followUps: [],
};

/** A heal on the side: the optional step shares the coffee. A rat gets into the bindles, wave 2 on turn 3 (it was the Scene's on enemy turn 2). Incoming 4, 7, 6. */
export const jungleCoffee: CaseDef = {
  id: JUNGLE_COFFEE, name: "Coffee in the Jungle", act: 1, tier: "normal", street: true,
  place: ownPlate(JUNGLE_COFFEE), opening: null, people: [],
  enemies: [slot(E.jungleBuzzard), slot(E.pickpocket)],
  waves: [wave([slot(E.sewerRat)], 3), placeholderLastWave("normal", [slot(E.jungleBuzzard), slot(E.pickpocket)])],
  scene: { name: "The Jungle", pattern: null },
  beats: inOrder(
    step("ask_after_the_new_man", "Ask after the new man", [symbols(2, "lips", "book")]),
    step("off_his_bindle", "Off his bindle", [symbols(3, "boot", "lens")]),
  ),
  optional: { key: stepKey("share_the_coffee"), name: "Share the coffee", goal: symbols(1, "lips"), reward: [{ op: "heal", amount: 4 }] },
  rival: null, onClose: [], followUps: [],
};

/** A step that grows: on turn 3 the trolley reaches the car barn and step 2 asks for 4. Incoming 8, 0, 8. */
export const trolleyDips: CaseDef = {
  id: TROLLEY_DIPS, name: "Dips on the Trolley", act: 1, tier: "normal", street: true,
  place: ownPlate(TROLLEY_DIPS), opening: null, people: [],
  enemies: [slot(E.pickpocket), slot(E.pickpocket)],
  waves: [placeholderLastWave("normal", [slot(E.pickpocket), slot(E.pickpocket)])],
  scene: {
    name: "The Trolley",
    pattern: cycle([quiet, quiet, action("the_car_barn", "The car barn", [rewrite("before_the_next_stop", rewritten("Off at the car barn", [symbols(4, "key", "book")]))])], [quiet]),
  },
  beats: inOrder(
    step("spot_the_dips", "Spot the dips", [symbols(2, "lens", "lips")]),
    step("before_the_next_stop", "Before the next stop", [symbols(3, "key", "book")]),
  ),
  optional: null, rival: null, onClose: [], followUps: [],
};

export const streetCases: readonly CaseDef[] = [shellGame, coalCellar, truckOffThePier, twoDrunks, paddyWagon, ragmansCart, jungleCoffee, trolleyDips];

const streetLead = (id: string, title: string, c: CaseDef["id"], text: string): LeadDef => ({
  id: leadId(id), act: 1, kind: "street", title, text, lifespan: 2, cold: { cold: "vanish" }, target: { kind: "case", case: c }, reads: [],
});

/** Street leads (rule 149), written in story part 2 section 8's voice. */
export const streetLeads: NonEmpty<LeadDef> = [
  streetLead("street_shell_game_act1", "The Shell Game", SHELL_GAME,
    "There's a shell game on the corner of Cable and Ninth with a crowd around it that never seems to win. The man moving the shells has fast hands and a friend with a length of pipe. The beat cop gets a dollar a day to like card tricks."),
  streetLead("street_coal_cellar_act1", "Rats in the Coal Cellar", COAL_CELLAR,
    "The super at 40 Tar Street can't light the furnace, because the coal cellar is full of rats and he won't go down. The tenants are burning their chairs. He's offered a dollar to anybody who will, and the dollar is still in his pocket."),
  streetLead("street_truck_off_the_pier_act1", "A Truck Off Pier Nine", TRUCK_OFF_THE_PIER,
    "A bakery truck went off the end of Pier Nine before dawn with the driver still in the cab. The water is cold enough to stop a heart in ten minutes. The harbor police are coming by launch, which means they're coming after lunch."),
  streetLead("street_two_drunks_act1", "Two Drunks Swinging", TWO_DRUNKS,
    "Two stevedores came out of the Anchor swinging at each other over a woman neither of them has met. They're big enough that the crowd is betting instead of stepping in. Sooner or later one of them is going to kill the other by accident."),
  streetLead("street_paddy_wagon_act1", "The Paddy Wagon", PADDY_WAGON,
    "A yard bull has a drifter off the morning freight up against a boxcar at the Kessler yards, and somebody has called the wagon. The drifter says he knew you at the Fourth, back when you had a badge. The wagon doesn't stop for old times."),
  streetLead("street_ragmans_cart_act1", "The Ragman's Cart", RAGMANS_CART,
    "A widow on Pier Nine says one of the Ragman's pickers lifted her husband's good coat off the bench where he died, before the morgue wagon came. It's the coat he was to be buried in. The picker's cart is two streets over, and the yard bulls don't trouble him."),
  streetLead("street_jungle_coffee_act1", "Coffee in the Jungle", JUNGLE_COFFEE,
    "There's a new man in the jungle under the Viaduct who won't share his fire or give his name. Old Tuesday says the coffee has gone short since he came, and the coffee was most of what they had. Tuesday would like a word said to him, by somebody else."),
  streetLead("street_trolley_dips_act1", "Dips on the Trolley", TROLLEY_DIPS,
    "Two dips work the Cable Street trolley at the shift change, one to jostle and one to lift. The motorman sees it every night and gets a quarter for every stop he doesn't look back at. The next stop is the car barn, and nobody gets off there but them."),
];
