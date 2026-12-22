// Walking the beat (rules 111, 122, 149): the 8 street cases of part 1
// section 5, scaled for Act 1, with their street leads. Each is one shape the
// other acts reuse with their own enemies and numbers, and each keeps its own
// idea (encounter v2 6.6): talk one man away, block a swarm at its source, cold
// water with a glovebox to be greedy for, a crowd that stands you drinks, a
// drifter to get clear before the wagon's men climb down, pick the right enemy,
// coffee on the side, a step that grows at a story stop. They set no flags,
// because a street case can be played more than once.
//
// Batch B4 staged all eight by hand (2026-12-04). A street lead comes up once the
// act's pool leads are spent or collide (rule 149), and a free day with no lead
// walks the beat (rule 111), so they are met late in the act (the expert's median
// day 6 to 11): they are Act 1's harder pool, as Slay the Spire's hallway fights
// after the first three are, and their numbers are the retuning's later tier
// (encounter v2 2.4). Each asks 7 symbols: at encounter v2's 5 or 6 the
// expert closed them in a median of 2 turns, the Ragman's Cart in 1 (measured,
// game2-b3 notes), since a late deck spends about 4 symbols a turn and held
// symbols (rule 28) lose none between steps in order.

import type { CaseDef, EnemyId, EnemySlot, LeadDef, Mark, NonEmpty, Place } from "@yard/core";
import { caseId, leadId, stepKey, wayId } from "@yard/core";
import { DRIFTER, DRIVER, MOTORMAN, SUPER, TUESDAY } from "./people.ts";
import { SNEAKY_PETE } from "./cards.ts";
import { LAST_WAVE_TURN, action, cycle, damage, defeat, fleeCast, later, player, rewrite, rewritten, inOrder, says, step, summon, symbols, together, wave } from "../dsl.ts";
import { RAGMAN_PAYING, WORD_OUT } from "./flags.ts";
import { E } from "./cases.ts";
import { BINDLE_STIFF, BULLS_PRICE, BULL_ON_THE_TAKE, COMES_CLEAN, GOON, HITS_BACK, MUGGER, NEW_MAN, PARTNER, ROAD_KID, SWIG, WAGON_COP, YARD_BULL } from "./enemies.ts";
import { GROWS } from "./fights/fight.ts";
import { DEBTOR } from "./boss.ts";

const slot = (enemy: EnemyId): EnemySlot => ({ enemy, cast: null, ownStep: null });
const cast = (enemy: EnemyId, name: string): EnemySlot => ({ enemy, cast: { cast: "fixed", name }, ownStep: null });
const quiet = action("quiet", "Quiet", []);

export const SHELL_GAME = caseId("shell_game_act1");
export const COAL_CELLAR = caseId("rats_in_the_coal_cellar_act1");
export const TRUCK_OFF_THE_PIER = caseId("a_truck_off_pier_nine_act1");
export const TWO_DRUNKS = caseId("two_drunks_swinging_act1");
export const PADDY_WAGON = caseId("the_paddy_wagon_act1");
export const RAGMANS_CART = caseId("the_ragmans_cart_act1");
export const JUNGLE_COFFEE = caseId("coffee_in_the_jungle_act1");
export const TROLLEY_DIPS = caseId("dips_on_the_trolley_act1");

const SHELL_MAN = "the shell man";

/**
 * Talk one man away. Encounter v2 6.6, staged by hand (batch B4, 2026-12-04): the corner of Cable and Ninth, the
 * shell man working a crate at the corner with his muscle (a Mugger) beside him, and the beat cop, who takes a dollar a
 * day to like card tricks, leaning on the lamp post: a waiting figure (rule 184) and the last wave on turn 4 or 5, or at
 * once if the corner is cleared. Watch the shells (encounter v2's Watch his hands; the shells are on the crate whether
 * or not the man is standing) and the shell man runs, leaving the muscle; then the crowd's money back off him, by talk
 * or by the lock on the cash box. Incoming 4, 4, 8. The way through by fighting is all three.
 */
const shellCorner: Place = { plate: "bg/case/shell_game_act1", mirror: true, ways: [] };
/** What the crowd has lost to him as you walk up, and how much of it is gone each turn after. */
const TAKE = 36, LESS = 6;

export const shellGame: CaseDef = {
  id: SHELL_GAME, name: "The Shell Game", act: 1, tier: "normal", street: true,
  place: shellCorner,
  opening: { who: { by: "enemy", enemy: E.pickpocket, cast: SHELL_MAN }, says: "Find the pea, mister. Two bits a look." },
  people: [],
  // Everybody is on the corner as he walks up: the shell man, his muscle and the beat cop who takes a dollar a day.
  grows: GROWS,
  mech: says(`His take is your pay: ${TAKE} gold now, and ${LESS} less every turn.`, `His take: ${LESS} gold less every turn`, { rule: { id: "the_take", opens: TAKE, less: LESS } }),
  enemies: [cast(E.pickpocket, SHELL_MAN), cast(MUGGER, "the muscle"), cast(E.yardBull, "the beat cop")],
  waves: [],
  scene: { name: "Cable and Ninth", pattern: null },
  // The owner, 2026-12-04 (BRIEF 5.4): "For each case you have to decide also whether the actions need to be done
  // concurrently or they can be done in parallel." In order: the game is shown crooked before the crowd will take its
  // money back.
  beats: inOrder(
    // In the room: Augie watches the shells on the crate until he sees the pea palmed, and the shell man bolts (screen
    // A4, 2026-12-05: `look`, standing and watching, art top-up 3).
    step("watch_the_shells", "Watch the shells", [symbols(3, "lens", "key")], { at: 0.36, pose: "look", onFill: [fleeCast(E.pickpocket, SHELL_MAN)] }),
    // In the room: the muscle sits on the cash box, the crowd behind Augie, the beat cop looking on from the lamp post.
    step("the_crowds_money", "The crowd's money", [symbols(5, "lips", "key")], { at: 0.3, pose: "lips" }),
  ),
  optional: null, rival: null, onClose: [], followUps: [],
  pays: [{ when: [], says: "His take", gold: { min: 0, max: TAKE }, counts: { base: 0, per: 1, of: { count: "mech", id: "case", of: "gold in his take" } }, card: true }],
};

/** The coal cellar, mirrored: the furnace at the left, the coal chute's wooden bin at the far left, the coal heaped across the floor. */
const CHUTE = wayId("chute");
/** The bin's mouth at the left edge: its chip and tail stand clear of Augie at the bin (screen M3). */
const CHUTE_MOUTH: Mark = { x: 0.04, lift: 0.12 };
const coalCellarPlace: Place = { plate: "bg/case/rats_in_the_coal_cellar_act1", mirror: true, ways: [{ id: CHUTE, at: CHUTE_MOUTH }] };
const ratsUpTheChute = action("rats", "Rats", [summon(E.sewerRat, 1, 4)]);

/**
 * A swarm stopped at its source. Encounter v2 6.6, staged by hand (batch B4, 2026-12-04): the super's voice opens it from
 * the stairs; three rats are on the coal, and a rat comes up the chute every turn while fewer than 4 are out. Block the
 * chute and they stop coming (rule 139 swaps the Scene's rats for nothing), then light the furnace. Encounter v2 had the
 * furnace first; with the chute first the case's question is the owner's swarm: block the chute or out-kill it. Each rat
 * bites for as many as there are, so four of them bite for 16 and two for 4: the rats before the squatter, and the chute
 * before there are four again. No more than 4 at once (the owner's BRIEF 5.13 on numbers out of hand). The plate is
 * mirrored so the furnace and the chute are on Augie's side.
 */
export const coalCellar: CaseDef = {
  id: COAL_CELLAR, name: "Rats in the Coal Cellar", act: 1, tier: "normal", street: true,
  place: coalCellarPlace,
  opening: { who: { by: "person", person: SUPER }, says: "Dollar's yours if you light it. I ain't going down." },
  people: [],
  // Three rats, and a squatter who has the warm corner.
  grows: GROWS,
  mech: says("A rat bites for as many rats as there are. One more comes up the chute every turn, until you block it.", "They bite for as many as they are", { rule: { id: "the_pack", who: E.sewerRat } }),
  enemies: [slot(E.sewerRat), slot(E.sewerRat), slot(E.sewerRat), slot(GOON)],
  waves: [],
  scene: {
    name: "The Coal Chute",
    pattern: cycle([], [ratsUpTheChute], [{ when: { swap: "stepFilled", step: stepKey("block_the_chute") }, from: ratsUpTheChute, to: action("chute_blocked", "Boarded up", []) }]),
    // The room acts at the chute: its chips stand there and its rats come up out of it.
    at: CHUTE_MOUTH,
  },
  // In order: no more come up once the chute is blocked, and then the furnace can be lit with the rats that are left.
  beats: inOrder(
    // In the room: rats boil out of the chute while Augie shoulders the coal bin's boards across its mouth.
    // The coal bin's chute is at his left (the plate is mirrored): he shoulders its boards across the mouth.
    step("block_the_chute", "Block the chute", [symbols(4, "boot", "key")], { at: 0.15, pose: "force", faces: "left", subject: { thing: "the chute", at: CHUTE_MOUTH } }),
    // In the room: the chute boarded, Augie kicks the furnace's grate free and lights it among what is left of them.
    step("the_furnace", "Light the furnace", [symbols(3, "boot", "key")], { at: 0.26, pose: "force", subject: { thing: "the furnace", at: 0.33 } }),
  ),
  optional: null, rival: null, onClose: [], followUps: [],
};

/**
 * The quay wall in the rain, seen from the harbour (art top-up 2's plate): the lamp and the iron ladder at the left, the
 * crane on the quay, the bakery truck hung nose-down off the quay into the water with its cab window at 0.47 to 0.52, a
 * ship beyond. Augie is in the water at the wall's foot.
 */
const quay: Place = { plate: "bg/case/a_truck_off_pier_nine_act1", mirror: false, ways: [] };
/** In the cab, seen through its window (the art manifest's `cab_window`, a clipped draw: screen A4, 2026-12-05). */
const IN_THE_CAB: Mark = { x: 0.495, lift: 0.16 };
/** How much higher the water is each turn, and so how much more it costs. */
const RISES = 4;
/** What a bottle of the rye under the bread fetches, and how many of them came loose. */
const BOTTLE = 3, BOTTLES = 8;
const risingWater = action("rising_water", "Rising water", [damage({ base: 0, per: RISES, of: { count: "turn" } }, { target: player })], "water");

/**
 * Cold water and a glovebox. Encounter v2 6.6, staged by hand (batch B4, 2026-12-04): no enemies, so attacks cannot be
 * played (rule 71); the cold water costs health every turn, and more once the cab door is open and it floods in (rule 139). The
 * driver is in the cab, a bystander (rule 184), and comes up the ladder with Augie. The glovebox's ten dollars take a
 * book the ladder also wants, and there was rye under the bread: whatever he spends that nothing asks for comes up as a
 * bottle, so that every turn he can be out of the water he can stay in it for more. No fight path (lint 19).
 */
export const truckOffThePier: CaseDef = {
  id: TRUCK_OFF_THE_PIER, name: "A Truck Off Pier Nine", act: 1, tier: "normal", street: true,
  place: quay,
  opening: null,
  // In the cab, seen through its window until he is out (screen A4, 2026-12-05; screen M3: a standing figure at the
  // cab stood over Augie's hat).
  people: [{ who: DRIVER, at: IN_THE_CAB }],
  enemies: [],
  waves: [],
  // The cold water of the harbour Augie stands in, at the foot of the quay wall right of the truck, clear of it and of
  // him (screen A4, 2026-12-05: art top-up 2's plate puts the water in front of the wall, not by the ship's hull).
  scene: { name: "The Lake", at: 0.75, pattern: cycle([], [risingWater]) },
  mech: says(`The water costs you ${RISES} more every turn. Each symbol no step takes fishes a bottle out of it: ${BOTTLE} gold, ${BOTTLES} bottles.`, "A spare symbol is a bottle", {
    rule: { id: "the_bottles", pays: BOTTLE, bottles: BOTTLES },
  }),
  // In order: the door before the man inside it, and the man before the ladder.
  beats: [
    // In the room: Augie wrenches at the cab door against the water, the driver slumped in the cab's window at his right.
    together(step("the_cab_door", "Force the cab door", [symbols(3, "boot", "key")], { at: 0.38, pose: "force", subject: { thing: "the cab door", at: { x: 0.49, lift: 0.1 } } })),
    // In the room: the cab flooding, Augie finds the jammed belt buckle on the driver by feel and talks him awake,
    // crouched in the water to reach in at the cab's window: the driver still in the cab, at his right.
    // tune-attrition (2026-12-05): 3 (was 2): the expert closed it in two turns in 40% of its fights.
    { steps: [step("the_drivers_belt", "Haul the driver out", [symbols(4, "lens", "lips")], { at: 0.4, pose: "lens", subject: { person: DRIVER } })], people: [{ who: DRIVER, at: IN_THE_CAB }] },
    // In the room: in the water by the iron ladder, Augie talks the half-drowned driver, out of the cab now, to it, the
    // driver at his right. Screen look 3, defect 7 (2026-12-05): with the driver at 0.14 the two were drawn as one figure.
    // Screen A4: art top-up 2 painted the ladder at 0.07, so Augie stands clear of it.
    { steps: [step("up_the_ladder", "Up the ladder", [symbols(2, "boot", "book")], { at: 0.16, pose: "lips", subject: { person: DRIVER } })], people: [{ who: DRIVER, at: 0.3 }] },
  ],
  optional: { key: stepKey("the_glovebox"), name: "Search the glovebox", goal: symbols(1, "book"), reward: [{ op: "reward", grant: { grant: "gold", amount: 10 } }] },
  rival: null, onClose: [], followUps: [],
};

/** Outside the Anchor in the rain: the bar's door and window at the left, its anchor sign hung over the street. */
const anchorFront: Place = { plate: "bg/case/two_drunks_swinging_act1", mirror: false, ways: [] };
const BIG_ONE = "the big one";

/**
 * A crowd that stands you drinks. Encounter v2 6.6, staged by hand (batch B4, 2026-12-04): two stevedores out of the
 * Anchor, a big one (a Mugger) and a little one who ducks (a Pickpocket), swinging over a woman neither has met; the big
 * one's line opens it. The crowd is betting, and every other enemy turn it stands Augie a drink: a temporary Sneaky Pete
 * into his hand (rule 144), energy now and Drunk later (BRIEF 5.3: "pay, play now, pay later"), his to drink or not.
 * Its Survive way went with Survive steps (encounter v2 A1). The crowd's champion, a Mugger, is the last wave on turn 4
 * or 5 (tune-attrition, 2026-12-05: the Mugger swings from his first turn, so the big one and the little one both hit on
 * turn 1).
 */
export const twoDrunks: CaseDef = {
  id: TWO_DRUNKS, name: "Two Drunks Swinging", act: 1, tier: "normal", street: true,
  place: anchorFront,
  opening: { who: { by: "enemy", enemy: MUGGER, cast: BIG_ONE }, says: "Nobody talks about Rosie like that. Nobody!" },
  people: [],
  // Rule 185 (tune-attrition, 2026-12-05): from day 5 a stevedore wades in with them and another comes with the champion;
  // from day 9 a harbor cop pushes through on turn 2. A sore loser comes with the champion, so the last wave is more than
  // the first (ruling 25).
  enemies: [cast(MUGGER, BIG_ONE), cast(E.pickpocket, "the little one"), later(WORD_OUT, GOON)],
  waves: [
    wave([later(RAGMAN_PAYING, YARD_BULL)], 2),
    wave([cast(MUGGER, "the crowd's champion"), slot(E.pickpocket), later(WORD_OUT, GOON)], LAST_WAVE_TURN.normal),
  ],
  scene: {
    name: "The Crowd",
    pattern: cycle([], [action("a_round", "A drink for you", [{ op: "addCard", card: SNEAKY_PETE, upgraded: false, temporary: true }]), action("bets", "Laying bets", [])]),
  },
  // In order: he has to be between them before either will listen.
  beats: inOrder(
    // In the room: Augie steps in between the two of them under the Anchor's sign, the crowd laying bets.
    // tune-attrition (2026-12-05): 0.34 (was 0.44), clear of a row of four (lint 20).
    step("get_between_them", "Get between them", [symbols(3, "lips", "key")], { at: 0.34, pose: "lips" }),
    // In the room: between them now, he talks them apart or knocks it out of them.
    step("break_it_up", "Break it up", [symbols(4, "boot", "lips")], { at: 0.32, pose: "boot" }),
  ),
  optional: null, rival: null, onClose: [], followUps: [],
};

/** A Flats street in the rain: the lamp and the fire escape at the left, stoops along the row, the paddy wagon at the right. */
const wagonStreet: Place = { plate: "bg/case/the_paddy_wagon_act1", mirror: false, ways: [] };

/**
 * A drifter to get clear before the wagon's men climb down. Encounter v2 6.6, staged by hand (batch B4, 2026-12-04): a
 * yard bull has a drifter off the morning freight against the wall, a stoolie beside him who called the wagon, and the
 * wagon stands at the kerb. The drifter is a bystander (rule 184), and his line opens it. The wagon's men climb down as the last wave on turn 4 or 5, by its back door: a cop (a
 * Yard Bull) and the driver (a Mugger), whose club and swing line up for 12. The wagon is there in the picture, so
 * encounter v2's Out past the boxcars is Get him clear. Incoming 4, 8, 4.
 */
export const paddyWagon: CaseDef = {
  id: PADDY_WAGON, name: "The Paddy Wagon", act: 1, tier: "normal", street: true,
  place: wagonStreet,
  opening: { who: { by: "person", person: DRIFTER }, says: "Sloane! Tell him you know me! Tell him I'm all right!" },
  // The drifter at Augie's left, his hands up to him and the bull (screen A4, 2026-12-05: his own figure, art top-up 2,
  // faces right; Augie turns to him in the lips pose painted facing left). Screen look 3, defect 7: at 0.06 the Jungle
  // Buzzard's figure stood half behind Augie's coat.
  people: [{ who: DRIFTER, at: 0.07 }],
  // The bull who has him against the wall, the stoolie who called it, and the wagon's cop and driver.
  grows: GROWS,
  mech: says(`Two bulls with their hands out: ${BULLS_PRICE} gold stops a swing.`, `${BULLS_PRICE} gold stops a bull's swing`),
  enemies: [slot(BULL_ON_THE_TAKE), cast(E.pickpocket, "the stoolie"), slot(WAGON_COP), cast(MUGGER, "the wagon driver")],
  waves: [],
  scene: { name: "The Wagon", pattern: null },
  // In order: he is heard out before Augie vouches for him and takes him off.
  beats: [
    // In the room: Augie hears who the drifter is while the bull lanterns him; the drifter at his left.
    together(step("the_drifters_story", "Hear him out", [symbols(3, "lens", "lips")], { at: 0.2, pose: "lips", faces: "left", subject: { person: DRIFTER } })),
    // In the room: the drifter steps up to the bull with his hands out, and Augie works the cuffs off him from behind
    // (the key pose is painted facing right only): the drifter at his right.
    { steps: [step("get_him_clear", "Get him clear", [symbols(5, "boot", "key")], { at: 0.18, pose: "key", subject: { person: DRIFTER } })], people: [{ who: DRIFTER, at: 0.32 }] },
  ],
  optional: null, rival: null, onClose: [], followUps: [],
};

/** The pier at night: the lamp at the left, the rag cart heaped with clothes, a warehouse at the right. */
const pierNine: Place = { plate: "bg/case/the_ragmans_cart_act1", mirror: false, ways: [] };

/**
 * Pick the right enemy. Encounter v2 6.6, staged by hand (batch B4, 2026-12-04): the picker who lifted a dead man's good
 * coat, and a man who owes the Ragman pushing his cart (a Debtor, wearing a face this run met, rule 146). The yard bull
 * leans on the warehouse wall, a waiting figure, the last wave on turn 4 or 5 or the moment the cart is clear ("the
 * yard bulls don't trouble him"). The good coat fills on the picker put down, before or after its beat opens (rules 35,
 * 37), so take the picker early and keep the Debtor standing, and the bull stays on his wall. Encounter v2 had the
 * picker alone, 5, 0, 5, under the band's bottom of 4 (lint 8); with the Debtor 8, 3, 8. Which cart asks 5 and
 * the coat's symbol way 2: with the picker put down on turn 1, a 4 closed it in a median of 2 turns (measured).
 */
export const ragmansCart: CaseDef = {
  id: RAGMANS_CART, name: "The Ragman's Cart", act: 1, tier: "normal", street: true,
  place: pierNine,
  opening: { who: { by: "enemy", enemy: E.ragpicker }, says: "Finders keepers. Dead man don't need a coat." },
  people: [],
  // Rule 185 (tune-attrition, 2026-12-05): from day 5 the picker's partner is at the cart and another comes with the bull;
  // from day 9 a second bull comes on turn 2. The bull brings a dock thief, so the last wave is more than the first
  // (ruling 25); a second picker would make the coat's Defeat way name two (lint 15).
  enemies: [slot(E.ragpicker), slot(DEBTOR), later(WORD_OUT, GOON)],
  waves: [
    wave([later(RAGMAN_PAYING, YARD_BULL)], 2),
    wave([cast(E.yardBull, "the yard bull"), slot(E.pickpocket), later(WORD_OUT, GOON)], LAST_WAVE_TURN.normal, undefined, { waits: 0.9 }),
  ],
  scene: { name: "Pier Nine", pattern: null },
  // In order: the right cart is found before the coat in it.
  beats: inOrder(
    // In the room: Augie goes through the cart's heap for the widow's description while the picker hooks at him. The
    // heap stands over his head on the cart's bed: he stands and reads it (screen A4, 2026-12-05: `look`, art top-up 3).
    step("which_cart", "Which cart", [symbols(5, "lens", "book")], { at: 0.28, pose: "look" }),
    // In the room: the coat in his hands, Augie talks the picker out of it, or the picker is put down.
    step("the_good_coat", "The good coat", [defeat(E.ragpicker), symbols(2, "lips", "book")], { at: 0.34, pose: "lips" }),
  ),
  optional: null, rival: null, onClose: [], followUps: [],
};

/** The jungle at morning: the viaduct's stone pier at the left, the lean-tos and their bindles under the girders at the right. */
const morningJungle: Place = { plate: "bg/case/coffee_in_the_jungle_act1", mirror: false, ways: [] };

/** What each cup you pour gives the new man, who calls it his. */
const A_CUP = 3;

/**
 * Coffee in the Jungle (fights.md 6): Old Tuesday's fire by the pier, his coffee on it, and four men who came off a
 * freight. The new man has been taking the coffee and passes you his bottle; the other three want a cup, and one lips
 * card sits a man down with it. The same card would ask Tuesday, or warm you. Ask Tuesday, then off the new man's
 * bindle, which is the reverse shot onto the lean-tos. Whoever you have hit fights on, and harder, and each cup angers the new man
 * until nobody is left standing by him: pour for all three, or for none.
 */
export const jungleCoffee: CaseDef = {
  id: JUNGLE_COFFEE, name: "Coffee in the Jungle", act: 1, tier: "normal", street: true,
  place: morningJungle,
  opening: { who: { by: "person", person: TUESDAY }, says: "That's him, Sloane. He won't listen to me, but he might listen to you." },
  // The owner, 2026-12-04 (BRIEF 5.4): "If someone's mentioned in the background ... they should have slight
  // animation ... while still being clear that they're not interactable with."
  people: [{ who: TUESDAY, at: 0.07 }],
  grows: GROWS,
  mech: says(`Spend a lips on a man you haven't hit, and he sits down with a cup. For each, the new man gains ${A_CUP} Grit.`, "A lips sits a man down", {
    rule: { id: "the_coffee", host: NEW_MAN, grit: A_CUP, pours: SWIG, clean: COMES_CLEAN, men: [ROAD_KID, PARTNER, BINDLE_STIFF], swings: HITS_BACK },
  }),
  enemies: [slot(NEW_MAN), slot(ROAD_KID), slot(PARTNER), slot(BINDLE_STIFF)],
  waves: [],
  scene: { name: "The Jungle", pattern: null },
  // In order: Tuesday says which bindle is the new man's before Augie goes through it.
  beats: [
    // In the room: by Tuesday's fire, Augie asks after the new man while he and his kid square up.
    // Tuesday is at his fire, at his left.
    // 5, so that a deck cannot ask him and put the new man down before anybody has wanted his coffee.
    together(step("ask_tuesday_about_him", "Ask Tuesday about him", [symbols(5, "lips", "book")], { at: 0.16, pose: "lips", faces: "left", subject: { person: TUESDAY } })),
    // In the room: the camera turns round to the lean-tos, and Augie goes through the new man's bindle for the coffee.
    { steps: [step("off_his_bindle", "Off his bindle", [defeat(NEW_MAN), symbols(5, "boot", "lens")], { at: 0.24, pose: "lens" })], place: { ...morningJungle, mirror: true }, people: [] },
  ],
  optional: { key: stepKey("share_the_coffee"), name: "Share the coffee", goal: symbols(1, "lips"), reward: [{ op: "heal", amount: 4 }] },
  rival: null, onClose: [], followUps: [],
};

/** A Cable Street stop: the shelter and the lamp at the left, the trolley along the brick shop fronts, its front door at the right. */
const trolleyStop: Place = { plate: "bg/case/dips_on_the_trolley_act1", mirror: false, ways: [] };

/** What a point of theirs that gets past your Block costs you in gold. */
const A_POINT = 2;

/**
 * A step that grows at a story stop. Encounter v2 6.6, staged by hand (batch B4, 2026-12-04): the motorman calls the
 * next stop as it opens, a voice; two dips work the car, one to jostle and one to lift. The motorman's friend, a Goon,
 * gets on at the car barn as the last wave on turn 4 or 5 (or at once if the dips are down, rule 180), and as he boards
 * Before the next stop becomes Off at the car barn, 5 of key or book: the stop is where he gets on. The maintainer's
 * ruling 27, 2026-12-04: "Nothing in a case moves on a turn number alone. The car barn ... is tied to the motorman's
 * friend boarding (the last wave) instead" (it was the Scene's Rewrite at the end of turn 3). Incoming 8, 0, 8.
 */
export const trolleyDips: CaseDef = {
  id: TROLLEY_DIPS, name: "Dips on the Trolley", act: 1, tier: "normal", street: true,
  place: trolleyStop,
  opening: { who: { by: "person", person: MOTORMAN }, says: "Next stop, the car barn. End of the line." },
  people: [],
  // Two dips work the car, one to jostle and one to lift, and the motorman's friend is in it with them.
  grows: GROWS,
  mech: says(`They're after your wallet. What you don't block costs you ${A_POINT} gold a point, and health only when the gold is gone.`, `What you don't block: ${A_POINT} gold a point`, { rule: { id: "the_wallet", price: A_POINT } }),
  enemies: [cast(E.pickpocket, "the jostler"), cast(E.pickpocket, "the lifter"), cast(GOON, "the motorman's friend")],
  waves: [],
  scene: { name: "The Trolley", pattern: null },
  // In order: the dips are spotted before Augie can go into the lifter's coat for what he took.
  beats: inOrder(
    // In the room: Augie watches the two of them work the car, the jostler and the lifter (screen A4, 2026-12-05:
    // `look`, standing and watching, art top-up 3).
    step("spot_the_dips", "Spot the dips", [symbols(3, "lens", "lips")], { at: 0.24, pose: "look" }),
    // In the room: Augie goes into the lifter's coat for the wallets before the trolley stops.
    step("before_the_next_stop", "Before the next stop", [symbols(5, "key", "book")], { at: 0.3, pose: "key" }),
  ),
  optional: null, rival: null, onClose: [], followUps: [],
};

export const streetCases: readonly CaseDef[] = [shellGame, coalCellar, truckOffThePier, twoDrunks, paddyWagon, ragmansCart, jungleCoffee, trolleyDips];

// Rule 185 (tune-attrition, 2026-12-05): every street case with people reads the calendar's flags, and its lead shows them.
const streetLead = (id: string, title: string, c: CaseDef["id"], reads: LeadDef["reads"] = [WORD_OUT, RAGMAN_PAYING]): LeadDef => ({
  id: leadId(id), act: 1, kind: "street", title, lifespan: 2, cold: { cold: "vanish" }, target: { kind: "case", case: c }, reads,
});

/** Street leads (rule 149), written in story part 2 section 8's voice. */
export const streetLeads: NonEmpty<LeadDef> = [
  streetLead("street_shell_game_act1", "The Shell Game", SHELL_GAME, []),
  streetLead("street_coal_cellar_act1", "Rats in the Coal Cellar", COAL_CELLAR, []),
  streetLead("street_truck_off_the_pier_act1", "A Truck Off Pier Nine", TRUCK_OFF_THE_PIER, []),
  streetLead("street_two_drunks_act1", "Two Drunks Swinging", TWO_DRUNKS),
  streetLead("street_paddy_wagon_act1", "The Paddy Wagon", PADDY_WAGON, []),
  streetLead("street_ragmans_cart_act1", "The Ragman's Cart", RAGMANS_CART),
  streetLead("street_jungle_coffee_act1", "Coffee in the Jungle", JUNGLE_COFFEE, []),
  streetLead("street_trolley_dips_act1", "Dips on the Trolley", TROLLEY_DIPS, []),
];
