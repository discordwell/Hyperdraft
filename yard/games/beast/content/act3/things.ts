// Act 3's things (A4, the acts rough, the act-three author, 2026-12-19): every kind the Yard's story shows (story 7.3;
// bible/story.ts `act3`), its last boss among them (LN196, LN197). None of the probe's eight stands in the Yard: each
// room's things are its own, each a figure of its own.
//
// Numbers are drafts (A6 tunes them), at Act 3's size (synthesis 12.5; players/sizes.ts `ACT_SIZES[3]`): a thing's nerve
// and push 1.7 times the Act 1 thing it is drawn from, its hits three tenths harder, rounded. Each line's comment names
// that Act 1 base (content/things.ts, the simulation's eight at Act 1's size). The boss grows as his rooms (1.7) and
// counts by two (12.5). Read as rooms against the reference's growth (enemies.reference-ratio; research
// reference-matched-figures 5), measured on the probe's Act 1 (2026-12-19): a plain room's whole nerve, its waves
// included, grows from a median 24 to 84 (3.5 times; the reference's plain fights 3.1), its first turn's hits from 12 to
// 22 (1.8 times) and one thing's heaviest hit from 7 to 12 (the reference's 2.8): the hits grow less than the
// reference's, as 12.5 has them, and the heads more. A Hard room's nerve grows 2.3 times (the reference's 2.9).
//
// Every move hits, so no turn of a thing is idle (content.boss-threatens), and each thing's first move is its lightest,
// so the opening hand's Block answers the first turn (fights.first-turn). Each moves in a fixed cycle the screen shows.
//
// - Foxhound: the Site's tracking dogs, up on their back legs, far too many teeth (the cold open, the kennels).
// - Mole Rat: flat things that come up under the loading dock's shutters.
// - SCP-3008-2: long thin stilt-legged things that step over the fence like a garden wall.
// - Angle Grinder: moths as big as cars, battering the floodlights.
// - Field Medic: long grey arms up out of a storm drain as wide as a car.
// - Hammer Down: the last guards, told the Beast is the worst thing in the yard; one lets no bars go up beside a thing
//   in the cage (mechanics/cage/foes/gate_guard.ts).
// - The Extra Dog: the one too many when the kennels are counted back in; it sits in the yard and waits.
// - SCP-076-2: a hundred arms round the top of the pole, shaking (dread-6, afraid of him: LN19).
// - SCP-2662: the biggest and oldest thing in the Site, caught on the road (the bible's `runner`).
// - SCP-079, Old AI (A4 r3, LN703, LN729): the Site's old computer in the gatehouse cupboard, the Hard room before the
//   middle. It is known for wanting out of every system it is put in, and for how little it remembers: every fourth card
//   he plays is one too many for its memory (mechanics/cage/foes/scp_079.ts). Euclid.
// - SCP-035, Possessive Mask (A4 r3, LN703): a white mask with a slow black tear, and a mouth that talks. Whoever puts it
//   on is its next host: its opener puts it on three guards (`call`, each once a fight), and it falls off whoever
//   runs in (mechanics/cage/foes/scp_035.ts). Keter. It speaks (the bible's `dread-5`).
// - SCP-682, Hard-to-Destroy Reptile (A4 r3, LN703: "you're probably not taking on 682 in Act 1!"): the last Hard room,
//   late in the last act. It is known for coming back from anything: hurt enough in a turn, it grows back in place of its
//   bite (mechanics/cage/foes/scp_682.ts). Keter.
// - The Doorman (A4 r3, LN696, LN709): Act 3's boss, in the Porter's place, a tall formal hotel doorman in livery with
//   a corridor inside his coat and a door of his own. Alone at first, and each move he makes swings back on him where none of it gets past
//   his Block (`swing`). Shut in, he unlocks his own cell the turn after and changes: his second form, the Doorman
//   Unlocked, is bigger, hits harder, counts by two, and lets things in, one at a time, every other turn from his second,
//   a turn he hits nobody on: what the run walked past, then a guard and a walker of the yard
//   (mechanics/cage/index.ts `open`). "All are one in me": what he let in is part of him, so shutting one of them in
//   frightens him (`allOne`). Each card put to work in either form opens a door in his coat, and unlocked he reaches through one a
//   turn, each worth more than the last (`ring`; mechanics/cage/ring.ts). Shut that one in and it is over for good
//   (mechanics/cage/gate.ts).
//   In another of the three ways he fights he comes back with SCP-2317 instead (2026-12-24, asked for so; ways.ts): the huge
//   old thing on seven chains that the Foundation keeps behind a door of its own, and he takes them off one a turn. In the third a
//   furnace stands open beside him with SCP-457 in it. In both he lets in somebody small as well (2026-12-26): the Celebrant, who
//   holds the rite at SCP-2317's door, and a piece of SCP-457.
// - SCP-3125 (LN697, LN699; two fights since 2026-12-25, as asked): behind the Doorman's fight, for one who goes on. What stands there is one
//   limb of a giant thing: shut it in, and the second fight begins, in which more of them come. Its field (LN698: a card discarded from the hand at random for each
//   card played) is the one rule with two strengths (LN741; mechanics/cage/field.ts); its strength is
//   `ACT_THREE_FIELDS`. Each card it takes is 2 Block for him (2026-12-24, as asked; mechanics/cage/room-words.ts), so a card
//   played into the field is a choice. Its numbers keep its theme of five (LN723).
// - Giant Limb (LN699, LN724, LN725; its key is `spider`, which nobody reads: 2026-12-25, as asked, no word says so): one
//   comes through at the start of each of the script's turns 3 to 7, and it hits as that turn ends (2026-12-24, as asked;
//   gate.ts `comesThrough`), and so does every other one that is loose. The example
//   sizes, as given: a hit of 25 growing by 5 a move (its count, 12.4), 55 to hold it in the cage (its push), 125 nerve. Its
//   nerve is another for each since 2026-12-24, as asked (`LIMB_NERVES`; types.ts `WholeGate.nerves`). On the
//   script's last turn its move is Derealizing (`fade`): it does not attack, and vanishes as the turn ends
//   unless it is in a cell.
// - The figures that stand aside (`aside`, mechanics/types.ts): the terminal Ruth reaches (its moves are its turns: a
//   spinner verb each fight turn), and the portal (its trait is its tooltip). The cage never reads them; nothing hits, and
//   none is fought.
//
// Keys carry no word of the title and no cast member's name (LN12; test/story.test.ts). Enemy ids are `beast_a3_<key>`.

import type { ActionDef, EnemyDef, EnemyId, EnemySlot, HowDone, NonEmpty, Op, TraitDef } from "../../../../packages/core/src/index.ts";
import { actionId, enemyId } from "../../../../packages/core/src/index.ts";
import type { CageEnemyEv, ThingClass, ThingData } from "../../mechanics/types.ts";
import { CAGE } from "../../mechanics/types.ts";
import { hardNerveOf } from "../hard.ts";
import { PREFIX } from "../keys.ts";
import { hitOf, waitIds } from "../things.ts";
import { MARKS_KINDS } from "../../mechanics/cage/pool/marks.ts";
import { FIELD_NAME, fieldSays } from "../../mechanics/cage/field-words.ts";
import { FIELD_BLOCK, FROM_THE_PORTAL, ONE_LIMB } from "../../mechanics/cage/room-words.ts";
import { LOCK } from "../../mechanics/cage/foes/scp_2317.ts";
import { GROWS } from "../../mechanics/cage/foes/scp_682.ts";
import { FREE_CARDS, bagTrait } from "../../mechanics/cage/bag-words.ts";
import { ringSays } from "../../mechanics/cage/ring.ts";
import { LAST_TURN_SHOWN, PORTAL_SAYS, SPINNER } from "./script.ts";

/** Act 3's kinds, by key: the enemy id is `beast_a3_<key>`. */
const ACT_THREE_THING_KEYS = [
  "kennel_dog", "crawler", "fence_walker", "big_moth", "storm_arm", "gate_guard", "extra_dog", "pole", "runner",
  "scp_079", "scp_035", "scp_682", "gate_one", "gate_two", "gate_chains", "gate_fire", "scp_2317", "celebrant", "scp_457", "scp_3125", "spider", "terminal", "portal", "scrap",
  "squid", "corgi", "goat", "gator", "truck", "crab",
  "hands", "third_chair", "captain",
] as const;
export type ActThreeThingKey = (typeof ACT_THREE_THING_KEYS)[number];
export const actThreeThingId = (k: ActThreeThingKey): EnemyId => enemyId(`${PREFIX}a3_${k}`);

/**
 * One move: its name, how it hits (none for a move that hits nothing), its hit and how many times, the cage's word it
 * also says, if any, the Fright it mends on itself, if any, and with how many things out it still lets the first of the
 * gate's line in, if it lets one in.
 */
type Move = { readonly name: string; readonly how: HowDone | null; readonly hit: number; readonly times: number; readonly cage?: { readonly ev: CageEnemyEv; readonly n: number }; readonly mend?: number; readonly lets?: number; /** A lock of SCP-2317's chains hits him for this first (mechanics/cage/foes/scp_2317.ts). */ readonly throws?: typeof LOCK; /** Whom it lets in as well: this place on the case's own list (mechanics/cage/index.ts `call`), once a fight. */ readonly brings?: number };

/** A thing as content/things.ts writes the eight: nerve, push, class, its opener and moves in order, whether it hides, its count. */
export type ActThreeThing = {
  readonly name: string;
  readonly role: "regular" | "elite" | "boss";
  readonly nerve: number;
  readonly push: number;
  readonly cls: ThingClass;
  /** Moves made once, first, before the cycle, by one that does not wait first (`actThreeOpens`). */
  readonly opener?: readonly Move[];
  readonly moves: NonEmpty<Move>;
  /** The name of the turn a room has it wait before its cycle, for nothing, its next hit over its head (`actThreeOpens`). */
  readonly waits?: string;
  /** A room has it wait two turns (`Piece.waits`). */
  readonly long?: true;
  /** Moves it has that neither its opener nor its cycle reaches: its own rule puts them in (mechanics/cage/foes `puts`), or the gate sets them (a limb's Derealizing). */
  readonly besides?: readonly Move[];
  readonly hides?: true;
  readonly counts?: number;
  /** What it takes in Fright for each thing it let in that is shut in (mechanics/types.ts `ThingData.allOne`). */
  readonly allOne?: number;
  /** How much harder each door in its coat it reaches through makes its hits than the one before (mechanics/types.ts `ThingData.ring`). */
  readonly ring?: number;
  /** The cards it lets in free before it makes each one more of the deck a harder hit (mechanics/types.ts `ThingData.bag`). */
  readonly bag?: number;
  /** Each burst lets it out with half as much nerve left as the burst before (mechanics/types.ts `ThingData.wanes`). */
  readonly wanes?: true;
  /** The share of all it can take that puts its name out over the door, where that is not the rule's (mechanics/types.ts `ThingData.offAir`). */
  readonly offAir?: number;
  /** It stands aside: no thing of the fight (mechanics/types.ts `ThingData.aside`). */
  readonly aside?: true;
  readonly traits?: readonly { readonly name: string; readonly says: string }[];
  /** What its wiki page says beside its traits and its hover in the fight leaves out (`pageRules`): what a sign on the page says as it comes up. */
  readonly rules?: readonly { readonly name: string; readonly says: string }[];
};

/** The Doorman's door swinging back on him (mechanics/cage/index.ts `swing`): the word a move of his ends in, `n` the Fright. */
const swing = (n: number): Move["cage"] => ({ ev: "swing", n });
const move = (name: string, how: HowDone, hit: number, times = 1, cage?: Move["cage"]): Move => (cage === undefined ? { name, how, hit, times } : { name, how, hit, times, cage });
/** SCP-035's, between its guards and then turn about. */
const RAISE = move("Raise Its Voice", "reach", 10);
const CORRODE = move("Corrode", "reach", 7, 2);
/** The turn before a hard hit: it hits nobody, with that hit over its head for the whole turn. */
const windsFor = (name: string, next: Move): Move => ({ name, how: null, hit: 0, times: 1, cage: { ev: "winds", n: hitOf(next) } });
/** The same on the turns he takes a lock off for himself: he throws it, small, beside the wind-up. */
const throwsLock = (name: string, next: Move): Move => ({ ...windsFor(name, next), throws: LOCK });
/** The same turn, with somebody of his own let in beside it. */
const lets = (m: Move, nth: number): Move => ({ ...m, brings: nth });
/** A move that hits nothing and says nothing to the cage: a figure's turn that stands aside. */
const still = (name: string): Move => ({ name, how: null, hit: 0, times: 1 });
/** A move that hits nothing and mends n of its own nerve (core `mend` on itself: Fright gone). */
const mends = (name: string, mend: number): Move => ({ name, how: null, hit: 0, times: 1, mend });

/**
 * The antimemetic field's strength by kind (LN698, LN701; the integrator builds the one rule with two strengths, LN741):
 * the cards played in a turn to each card the field discards from the hand at random (mechanics/cage/field.ts). SCP-3125 in
 * its first fight: every card (1). In its second the field is the room's (`FIELD_TAKES`).
 */
export const ACT_THREE_FIELDS: Readonly<Partial<Record<ActThreeThingKey, number>>> = { scp_3125: 1 };
/** How many cards SCP-3125's field takes for each card he plays in its second fight (2026-12-25, as asked: "discard 2 every time you play"). */
export const FIELD_TAKES = 2;
/** What SCP-3125's field does in its first fight, in its trait's words: its Block with it (room-words.ts). */
const PART_FIELD = fieldSays(ACT_THREE_FIELDS.scp_3125 ?? 1, "it", FIELD_BLOCK);

/**
 * The big turn a drawing deck lands on an Act 3 Hard room (A4 r3, the fixer, 2026-12-21; LN746, from the balance paper's
 * section for the builders of the new bosses, run/notes/balance-paper-2026-12-21.md): the owner's engine decks landed
 * 157 to 432 Fright on their big turns at the front gate and shut an Act 3 Hard room in 1 to 3 turns. Each Hard room's
 * SCP still stands on Hard after a turn of this much Fright: its nerve is past it, so not even a turn that lands all of it on
 * that one thing runs it in. Rough numbers: the Hard tuning stage sizes them against the drawing player (LN747).
 */
export const ELITE_TURN = 250;

/**
 * What answering the Doorman pays (the Hard tuning, 2026-12-22): the Fright of his door swinging back on him where his
 * Block takes the whole move, and of each thing he let in that is shut in, which stops short of running him in. The same for
 * every deck, so a deck of five cards a turn has a road through his nerve and a drawing deck gains little by it.
 * 2026-12-22, later: 65 a swing (45 before), so the fight is shorter with his nerve as it was. In 44 Hard fights at real
 * doors with 45 health or more, 35 won (33 at 45 Fright), in 8.3 turns (9.1). Then a swing that takes the last of his nerve
 * shuts him in: in 63 of those fights he stood at 1 nerve on 35 turns, each asking for one more scare and nothing else.
 */
export const DOOR_SWINGS = 65;
const ALL_ONE = 75;
/**
 * How much harder each door in his coat the Doorman Unlocked reaches through makes his hits than the one before (mechanics/cage/ring.ts): 4, 8, 12
 * and so on. 2026-12-22, in the place of his nerve in three parts: 19 of 22 fights at 45 health or more were won without the
 * parts and 17 with them, for about 3 health less, and nobody ran out of a part in one turn.
 */
const KEY_STEP = 4;
/**
 * What a burst does to him, in either form (2026-12-22; the coordinator: "each time he is out of a cage again he is worse,
 * for good" and "what comes back is less each time"). A deck with few bars ran him in, burst the cage and met him at half
 * his nerve again, for as long as it liked. Cornered is every thing's; the nerve is his own (`ThingData.wanes`).
 */
const OUT_AGAIN = { name: "Out Again", says: "Each time your cage bursts, he gets out needing half as much Fright as the time before, and hits half again as hard." };
/** What his door does where a turn's Block holds (`swing`), as his wiki page says it: in the fight END TURN and he show it (2026-12-22). */
const SWINGS_BACK = { name: "His Own Door", says: `Block his whole hit, and his door swings back on him: ${DOOR_SWINGS} Fright. It shuts him in, whatever the bars, if that breaks him.` };
/** What his second form is called, and the Fright it takes to run it in, in each of the three ways he fights: more than his first form's 190 (2026-12-26, BRIEF 5.69). */
const UNLOCKED = "The Doorman Unlocked", UNLOCKED_NERVE = 210;
/** The things out at which his door lets nobody more in: the row a fight's screen lays. */
const OUT_MOST = 3;
/** The turn his little door stands open: the first in his line comes in, while fewer than three things are out, and he hits nobody, his next hit over his head. */
const doorOpen = (name: string, next: Move): Move => ({ ...windsFor(name, next), lets: OUT_MOST });
const PAST_PRESENT_FUTURE = move("Past, Present, Future", "reach", 14, 1, swing(DOOR_SWINGS));
const EVERY_DOOR = move("Every Door at Once", "reach", 16, 1, swing(DOOR_SWINGS));
/** What share of the Doorman's nerve, in either form, puts his name out over the gate (2026-12-28): half, for a third is an ordinary turn by then. */
const AT_THE_GATE = 5000;
/** What the fire hits for before it has burned a card. Why 8: hard.ts `RISEN_BLOW`. */
const FIRE = move("Open the Furnace", "flame", 8, 1, swing(DOOR_SWINGS));
/** The Celebrant's one move: a sprinkle for every chain that is off (mechanics/cage/foes/celebrant.ts). */
const SPRINKLE = move("Holy Water", "water", 1);
const STAB_DOWN = move("Put Its Foot Down", "club", 14);
const ROLL_OVER = move("Arms Everywhere", "reach", 5, 3);

/** The card that shuts the hardest pusher in the cage in a cell of its own, whatever the bars (its name, as the pool gives it). */
const HUNDRED = MARKS_KINDS.hundred_days.name;

/**
 * What A Hundred Days does to the gate's bosses and to SCP-3125's room, each said as a trait, which its hover on the
 * fight's page shows (A4 r3, the fixer, 2026-12-21; LN746: "one copy shut the last boss on its second turn in a played
 * run"). A hundred-day cell is a cell like any other: the Doorman unlocks the first he is shut in, whichever shut it
 * (mechanics/cage/gate.ts `gateCleared`), and every other cell holds. The cage's rule says it of every cell (`cage.win`).
 */
const HUNDRED_DAYS_ON: Readonly<Record<"gate_one" | "gate_two" | "gate_chains" | "gate_fire" | "scp_3125" | "spider", { readonly name: string; readonly says: string }>> = {
  gate_one: { name: "His Own Way Out", says: `Shut him in, by the door or with ${HUNDRED}, and he unlocks his own cell and comes back.` },
  gate_chains: { name: "A Cell Holds Him", says: `Shut him in, by the door or with ${HUNDRED}, and he stays in for good. SCP-2317 goes back behind his door, everyone else runs off, and the fight is won.` },
  // A reader, 2026-12-25: nothing said that he alone wins it (mechanics/cage/gate.ts `afterDoors`).
  gate_two: { name: "A Cell Holds Him", says: `Shut him in, by the door or with ${HUNDRED}, and he stays in for good. Everything else runs off, and the fight is won.` },
  gate_fire: { name: "A Cell Holds Him", says: `Shut him in, by the door or with ${HUNDRED}, and he stays in for good. The furnace falls shut, everyone else runs off, and the fight is won.` },
  scp_3125: { name: "A Cell Holds It", says: `Shut it in, by the door or with ${HUNDRED}, and it stays in, and its field goes with it.` },
  spider: { name: "A Cell Holds It", says: `Shut one in, by the door or with ${HUNDRED}, and it stays in. ${HUNDRED} takes one of them whatever the bars, and leaves the bars up for the next.` },
};

/**
 * The nerve of each limb that comes through, first to last (mechanics/types.ts `WholeGate.nerves`). 2026-12-24, as asked: each
 * is harder to put away than the one before it, 15 more each time on Regular and 55 on Hard. Counted on 2026-12-25 with 47
 * decks that had just beaten the Doorman, two draws each: of 94 the strongest player brings 86 through the first fight and 35
 * through both on Hard, 87 and 69 on Regular. Who falls in the second falls as the third, fourth or fifth limb comes.
 */
export const LIMB_NERVES = { regular: [95, 110, 125, 140, 155], hard: [165, 220, 275, 330, 385] } as const;

/** Each thing, with its Act 1 base: nerve and push times 1.7, hits times 1.3, rounded. Draft numbers (A6). */
export const ACT_THREE_THINGS: Readonly<Record<ActThreeThingKey, ActThreeThing>> = {
  // 5 once, then 6 twice and 11 in turn. What it asks is in mechanics/cage/foes/kennel_dog.ts (2026-12-22).
  // 2026-12-22: the nip is new. Three dogs opened the act on 30 hits where the Loading Dock opens on 21, and the owner has
  // said "Taking unavoidable T1 damage feels bad"; now it is 15, and the two that run in at the Kennels nip first too.
  // 2026-12-22, later: at Loose Dogs only the first nips on turn one, and the other two growl and then snap (`Piece.hitFirst`): 5 there in
  // all, and 8 health a room where it was 10 (39 Hard fights at 40 health, a cheap search).
  // 2026-12-22: push 6 (8 before). Three dogs' barking is panic on those in the cage, so a loud first turn was paid for at the
  // door, 36 to 50 health at a time: Loose Dogs cost 20 and costs 15 (9 fights, a cheap search).
  // 2026-12-22, later: push 3. With decks as test players bring them, a turn's noise still ran all three in before many bars
  // were up, and held doors were all that Loose Dogs cost: their barking is half of what they push, and that half stays.
  // 2026-12-23: Snap 6 twice (5 before), said a turn ahead over a dog that growls: what the last dog's calmer night gave away.
  kennel_dog: { name: "Foxhound", role: "regular", nerve: 20, push: 3, cls: "euclid", opener: [move("Show Its Teeth", "bite", 5)], moves: [move("Snap", "bite", 6, 2), move("Lunge", "bite", 11)], waits: "Growl Low" },
  // 5, then a grab at each ankle. What it asks is in mechanics/cage/foes/crawler.ts (2026-12-22). 7 at first: with one thing
  // alone hitting on the Loading Dock's first turn, a Duck now stops all of it.
  // 2026-12-22, later: push 4 (6 before). Three of them in one cage asked for 18 bars at the act's first door.
  crawler: { name: "Mole Rat", role: "regular", nerve: 16, push: 4, cls: "safe", moves: [move("Squeeze Under", "reach", 5), move("Grab an Ankle", "reach", 4, 2)], waits: "Feel for the Gap" },
  // A step over, a leg lifted, then a stab down from the top of the fence: 9, none, 14. What it asks is in
  // mechanics/cage/foes/fence_walker.ts (2026-12-22).
  // 2026-12-22, later: the lifted leg is new. Two of them hit for 18 and 28 in turn, and The Boathouse and the Queue were
  // the act's two common rooms that took over 12 health in hits (15 and 12 in test players' Hard runs).
  fence_walker: { name: "SCP-3008-2", role: "regular", nerve: 28, push: 10, cls: "euclid", moves: [move("Step Over", "club", 9), windsFor("Lift a Leg", STAB_DOWN), STAB_DOWN] },
  // A moth a car's size: 6, then 10. What it asks is in mechanics/cage/foes/big_moth.ts (2026-12-22; 20/9, 5 and 9 before).
  big_moth: { name: "Angle Grinder", role: "regular", nerve: 23, push: 10, cls: "safe", moves: [move("Sparks", "fist", 6), move("Full Disc", "fist", 10)], waits: "Change the Disc" },
  // Fox Shield' (12/4; 4, 3x3): one grab, then feeling about three times.
  storm_arm: { name: "Field Medic", role: "regular", nerve: 23, push: 8, cls: "euclid", moves: [move("Swing the Hook", "reach", 6), move("Shears", "reach", 4, 3)], waits: "Pay Out the Line", long: true },
  // Site Security's (14/5; 6, 9), with no cut: he keeps bars from going up (mechanics/cage/foes/gate_guard.ts). 2026-12-22: 18/18 and 22/15
  // were tried, so that taking him first is dear. They cost 11 to 18 health more a room, and not reading him still cost nothing.
  gate_guard: { name: "Hammer Down", role: "regular", nerve: 28, push: 10, cls: "euclid", moves: [move("Shoulder Charge", "club", 9), move("Bring It Down", "club", 13)] },
  // It sits, for 0, while it has company, and gets up when it is left alone: 8 three times, 9 on Hard. What it asks, and Hard's number, are in
  // mechanics/cage/foes/extra_dog.ts (2026-12-22; 32/12, a stare of 7 and 4 three times before).
  extra_dog: { name: "SCP-023", role: "regular", nerve: 48, push: 14, cls: "euclid", moves: [move("Sit and Stare", "bite", 0)], besides: [move("Get Up", "bite", 8, 3)] },
  // SCP-1507's (19/7; 3x3, 5), shaking: three arms, then four.
  // One card gives it 6 Fright at most, 5 on Hard (mechanics/cage/foes/pole.ts; 2026-12-22): its nerve is four full cards,
  // five on Hard. 32 before, when it counted his draws as well.
  pole: { name: "SCP-076-2", role: "regular", nerve: 24, push: 12, cls: "keter", moves: [move("Three Cuts", "reach", 4, 3), move("A Blade in Each Hand", "reach", 3, 4)], waits: "Yawn" },
  // Between SCP-1507 and the Thing with a Thousand Eyes (26/10; 5, 3x3, 9): the biggest thing in the Site, on the road.
  // What it asks is in mechanics/cage/foes/runner.ts (2026-12-22). Later that day: it heaves itself up a turn before it
  // rolls over, which had come on turn two with the moth's dive, 25 at once. Then its push, 17 before: doors that gave way
  // were 10 of the 17 health its room cost, and on the same boards it costs 14 now.
  runner: { name: "SCP-2662", role: "regular", nerve: 46, push: 13, cls: "keter", moves: [move("Squeeze Past", "reach", 8), windsFor("Stretch", ROLL_OVER), ROLL_OVER, move("Stand Up", "reach", 13)] },
  // A4 r3: the three Hard rooms (LN703, LN729), SCP-079 the smallest as the Hard room before the middle, SCP-682 the
  // biggest as the last. A4 r3, the fixer (2026-12-21; LN746, `ELITE_TURN`): sized past a drawing deck's big turn, no
  // longer at the nerve of the van, the tall thing and the fog they replaced (SCP-079 50/19, SCP-035 50/19, SCP-682
  // 58/22 before): 255/30, 260/34 and 270/38.
  // 2026-12-22, the Hard tuning: 228/30, 230/34 and 240/38 (251, 253 and 264 on Hard, just past that turn), and SCP-079
  // hits softer (7, 10, 15 and 4 bars before): 27 arrivals (act2/things.ts says how they are read), 70% won to 81%, 22
  // health lost to 17. The other two keep their hits. Softer ones on SCP-035 saved 2 health and no run (22 arrivals);
  // SCP-682's a quarter harder took its wins from 11 of 13 arrivals to 7.
  // SCP-079: "Out." 5, 8, then 11. 2026-12-22, with its memory (mechanics/cage/foes/scp_079.ts), which takes three times a
  // card's Fright every fourth card: nerve 320 (228 before), and the room takes 6 turns (8 before). Over 24
  // doors of real Hard runs at 45 health or more, a player who minds the memory loses 22 health there, 16 at the middle
  // door, and no run; one who dares more 26 and none; one who never looks at it 28 and three runs. Push 14, or hits of 4, 7
  // and 10, came to the same.
  scp_079: {
    name: "SCP-079", role: "elite", nerve: 320, push: 20, cls: "euclid",
    moves: [move("Out.", "club", 5), move("Override the Lock", "club", 8), move("Slam Every Door", "club", 11)],
  },
  // SCP-035: somebody puts it on (the case's calls, each once), it talks louder and louder, corrodes, and is put on again.
  // 2026-12-22: both its guards were in by turn two, so turns three and four were 32 and 36 at most and cost more than the
  // rest of the fight, and nobody was left to come after them: whoever was through turn four had won. The second comes in for
  // turn six now and a third for turn nine. What it asks is in mechanics/cage/foes/scp_035.ts.
  scp_035: {
    name: "SCP-035", role: "elite", nerve: 230, push: 34, cls: "keter",
    opener: [
      move("Put Me On", "reach", 5, 1, { ev: "call", n: 0 }), move("Speak Softly", "reach", 5), RAISE, CORRODE,
      move("Another Face", "reach", 5, 1, { ev: "call", n: 1 }), RAISE, CORRODE,
      move("One More Face", "reach", 5, 1, { ev: "call", n: 2 }),
    ],
    moves: [RAISE, CORRODE],
  },
  // SCP-682: 5, 10, then 16, or it grows back in place of any of them. 2026-12-22: 6 at first, and 5 mended with each move,
  // which he could do nothing about.
  scp_682: {
    name: "SCP-682", role: "elite", nerve: 240, push: 38, cls: "keter",
    moves: [move("Adapt", "bite", 5), move("Hard to Destroy", "bite", 10), move("Hatred", "bite", 16)], besides: [mends(GROWS.move, GROWS.back)],
  },
  // A4 r3 (LN696): the Doorman alone: 8, 6 twice, then 16, and nothing called; since 2026-12-22 8, 9 and 16 is with three cards
  // over (`FREE_CARDS`).
  // 2026-12-22, the Hard tuning: 245/40, the most nerve in his act (105/35 before, under half of SCP-682's), and each move
  // swings back on him where it is blocked, which teaches what his second form asks for. Later that day 190, with his second
  // form's 210 (see there).
  // 2026-12-22, later: Mind the Door is one hit of 6 (two of 3 before), so the bag lands on it once. With 31 to 33 cards no
  // play kept the loss to 8 in 5 of the 9 turns it came. Every move of both his forms is one hit now.
  gate_one: {
    name: "The Doorman", role: "boss", nerve: 190, push: 40, cls: "keter", bag: FREE_CARDS, wanes: true, offAir: AT_THE_GATE,
    moves: [move("After You", "club", 5, 1, swing(DOOR_SWINGS)), move("Mind the Door", "club", 6, 1, swing(DOOR_SWINGS)), move("Closing Time", "club", 13, 1, swing(DOOR_SWINGS))],
    traits: [bagTrait(FREE_CARDS), HUNDRED_DAYS_ON.gate_one],
    // The doors in his coat are the second form's below, and no other's that comes back in his place (ways.ts; 2026-12-24).
    rules: [SWINGS_BACK, { name: "Doors in His Coat", says: "Where he comes back to open the door to everything you walked past, a door stands open in his coat for each card you have at work." }, OUT_AGAIN],
  },
  // His second form (LN696: more health, more dangerous, summons): counting by two, and letting in what the run walked
  // past, then a guard and a walker of the yard (the case's `calls`).
  // 2026-12-22, the Hard tuning: 250/50 in three parts (150/50 before), a turn that brings one in is one hit, the next is
  // his three hits or his door, and shutting one in frightens him.
  // 2026-12-22, on the bag's numbers: his guests ended the runs, not his nerve (at 150 in three parts the same fights were
  // won). So Ring for Service lets nobody in and the first comes as his third turn ends, his three hits are 1 each (2
  // before) and Every Door at Once is 11 (17 before). Hard runs' own boards at his door with 45 health or more, played by a
  // cheap search: 44% won to 51% over 55 pairs (7 either way), no fight lost that was won before, somebody let in in 41 of
  // 55. Nobody let in before his fifth turn read as well, and in 55 of 81 fights he then let nobody in at all.
  // 2026-12-22, on the test players' 110 Hard runs (14 met him, 11 ended, 46 health): his three hits come once, in his
  // opening, and nerve 210 (250 before). The second time they came they were 14 each with his count and three cards over,
  // 42 in all, which no Block held, and 8 of 31 lost fights ended there. After the opening he goes round between letting
  // one in and the one hit that swings back on him where it is blocked. His count still makes each of them harder.
  // Ring for Service swings back on him too, as every move of his first form does: no more fights won and none fewer (33).
  // 2026-12-22, later: a turn his door stands open and a turn he hits, turn about. In 75 Hard fights at real doors no play
  // kept the loss to 8 in 39% of his three hits, 47% of Every Door at Once and 33% of All Doors Open, none of them said
  // before its own turn, and 35 of the 45 lost fights ended on a turn past saving. Now he hits nobody on the turn he lets
  // one in, and what his next hit comes to, his count and the bag in it, is over his head for that whole turn; and Past,
  // Present, Future is one hit of 9 (three of 1 before), since the bag and his count landed on each of the three.
  // 2026-12-22, later (the coordinator, on the test players' 32 fights there, 6 of them ended by Every Door at Once with a
  // guest's own hit beside it: "he must not get any easier", and shorter, "each turn different"): he and what he let in take
  // turns (`takeTurns`). That alone took a third of the fight's sting out, so his hits are 14 and 16 (9 and 11 before), what
  // he let in counts as high as he does, and Ring for Service lets the first in, so the turn between is theirs from the start.
  // 2026-12-22, later: his ring of keys, the doors in his coat now (`KEY_STEP`), in the place of his nerve in three parts.
  gate_two: {
    name: UNLOCKED, role: "boss", nerve: UNLOCKED_NERVE, push: 50, cls: "keter", counts: 2, allOne: ALL_ONE, ring: KEY_STEP, bag: FREE_CARDS, wanes: true, offAir: AT_THE_GATE,
    opener: [{ ...move("Ring for Service", "reach", 5, 1, swing(DOOR_SWINGS)), lets: OUT_MOST }, doorOpen("No Door Is Shut", PAST_PRESENT_FUTURE), PAST_PRESENT_FUTURE],
    moves: [doorOpen("All Doors Open", EVERY_DOOR), EVERY_DOOR],
    // 2026-12-22 (a fresh player: his hover was about 24 lines): the three things to play by. What a sign says as it comes up is
    // on his wiki page: who waits its turn, the doors in his coat and what each is worth, the bag's count, and what a burst leaves him.
    traits: [
      { name: "All Are One", says: `Shut in anything he let in, and he takes ${ALL_ONE} Fright.` },
      { name: "Doors in His Coat", says: "A door stands open in his coat for each card you have at work. He reaches through one more each turn and hits harder." },
      HUNDRED_DAYS_ON.gate_two,
    ],
    rules: [
      SWINGS_BACK,
      { name: "All Are One", says: "The Fright of what he let in stops short of running him in." },
      { name: "One at a Time", says: "On a turn he hits, what he let in makes no move. On the turn between it does, harder by every turn he has counted." },
      { name: "Doors in His Coat", says: ringSays(KEY_STEP) },
      bagTrait(FREE_CARDS),
      OUT_AGAIN,
    ],
  },
  // His second form where he comes with the chains (2026-12-24, asked for so; ways.ts): he lets in one thing, which stays in
  // the cage and asks for bars at every turn's end (mechanics/cage/foes/scp_2317.ts). So his great hit comes every second turn alone,
  // over his head for the turn between, on which he throws a lock (2026-12-24, as asked: a second hit that arrives, since 6 more on the
  // great one cost the players next to nothing), and pushes less than half of what he does here with the queue: the last door holds them both.
  // 2026-12-26, BRIEF 5.69 in all three ways ("his second form becomes more shoggoth-like. has more health & is more dangerous and summons
  // enemies but once you lock him in a second time that's it"): he is the Doorman Unlocked here too, in name, body and nerve, and lets in
  // somebody of his own, twice in all. Until then he had 140 of nerve here and at the fire, after 190 in his first form, and brought nobody
  // who could be shut in. What that made dearer came off his blows (`RISEN_BLOW`, `LOCK`, `FIRE`), and not off his nerve or whom he brings.
  gate_chains: {
    name: UNLOCKED, role: "boss", nerve: UNLOCKED_NERVE, push: 20, cls: "keter", bag: FREE_CARDS, wanes: true, offAir: AT_THE_GATE,
    opener: [lets(throwsLock("The First Lock", PAST_PRESENT_FUTURE), 0), PAST_PRESENT_FUTURE],
    moves: [lets(throwsLock("One Lock More", EVERY_DOOR), 1), EVERY_DOOR],
    traits: [
      // 2026-12-24, as asked: that he throws the lock is said here, and said so that it is true, which is every second turn.
      { name: "Seven Chains", says: "Each turn he takes another chain off SCP-2317, which then pushes harder. He throws every second lock at you." },
      HUNDRED_DAYS_ON.gate_chains,
    ],
    rules: [
      SWINGS_BACK,
      { name: "Seven Chains", says: `A lock hits for ${LOCK.regular}, or ${LOCK.hard} on Hard, and nothing makes it harder. Block stops it, but his door doesn't swing back for it.` },
      // His lock hits too, and on its turn they do move (mechanics/cage/gate.ts `takeTurns`).
      { name: "One at a Time", says: "On the turn of his big hit, whoever he let in makes no move. On the turn he throws a lock they do." },
      bagTrait(FREE_CARDS),
      OUT_AGAIN,
    ],
  },
  // What he opens his door to there. It has no nerve to lose and makes no move: its push is all of it, and its chains' alone.
  scp_2317: { name: "SCP-2317", role: "regular", nerve: 5, push: 0, cls: "keter", moves: [still("Pull at Its Chains")] },
  // Whom he lets in there (2026-12-26, BRIEF 5.69): one of the people who hold the rite at SCP-2317's door, as its page has them, in the
  // helmet that hides who they are. What he hits with is in mechanics/cage/foes/celebrant.ts. One card runs him in, so shutting the Doorman
  // in stays the point.
  celebrant: { name: "Celebrant", role: "regular", nerve: 16, push: 4, cls: "safe", moves: [SPRINKLE], rules: [{ name: SPRINKLE.name, says: `Each sprinkle hits you for ${SPRINKLE.hit}.` }] },
  // His second form in the runs where he comes with the fire (2026-12-24): what the fire burns and hits for is in
  // mechanics/cage/foes/gate_fire.ts. It hits every other turn, so what he feeds it is seen for a turn before it lands.
  gate_fire: {
    name: UNLOCKED, role: "boss", nerve: UNLOCKED_NERVE, push: 50, cls: "keter", bag: FREE_CARDS, wanes: true, offAir: AT_THE_GATE,
    opener: [lets(windsFor("Light the Fire", FIRE), 0), FIRE],
    moves: [lets(windsFor("Stoke the Fire", FIRE), 1), FIRE],
    traits: [HUNDRED_DAYS_ON.gate_fire],
    rules: [
      { name: FIRE.name, says: `It hits for ${FIRE.hit}, plus the number of each card he has burned.` },
      SWINGS_BACK,
      { name: "One at a Time", says: "On a turn he hits, whoever he let in makes no move. On the turn between they do." },
      bagTrait(FREE_CARDS),
      OUT_AGAIN,
    ],
  },
  // And there (2026-12-26, BRIEF 5.69): SCP-457 splits in two when it has burned enough, as its page has it, and the smaller one walks out of the furnace.
  scp_457: {
    name: "Piece of SCP-457", role: "regular", nerve: 14, push: 3, cls: "euclid", moves: [move("Catch Fire", "flame", 5)],
    traits: [{ name: "Split Off", says: "SCP-457 splits in two when it has burned enough. The other one is still in the furnace." }],
  },
  // SCP-3125 in its first fight (LN697, LN723): fives. 125 nerve, 45 push; 15, five fives, then 25.
  scp_3125: {
    name: "SCP-3125", role: "boss", nerve: 125, push: 45, cls: "keter", offAir: 0,
    moves: [move("It Comes", "reach", 15), move("Five of Five", "reach", 5, 5), move("You Have Not Seen Me", "reach", 25)],
    traits: [ONE_LIMB, HUNDRED_DAYS_ON.scp_3125],
  },
  // 2026-12-21, LN724, the example sizes as given: 25 a hit growing by 5 a move, 55 push, 125 nerve. Its nerve is that of the
  // first that comes through; the rest have more (`LIMB_NERVES`).
  spider: {
    name: "Giant Limb", role: "regular", nerve: LIMB_NERVES.regular[0], push: 55, cls: "keter", counts: 5,
    moves: [move("Rip Through", "reach", 25)],
    besides: [{ name: "Derealizing", how: null, hit: 0, times: 1, cage: { ev: "fade", n: 0 } }],
    traits: [FROM_THE_PORTAL, HUNDRED_DAYS_ON.spider],
  },
  // Ruth at the terminal, from the end of the turn to prepare on (gate.ts `ruthComes`). Its moves are the turns after that, T3
  // to T8, each turn's name the terminal's: a spinner verb on each fight turn (LN715).
  terminal: {
    name: "The Terminal", role: "regular", nerve: 5, push: 0, cls: "safe", aside: true,
    moves: [still(SPINNER[3]), still(SPINNER[4]), still(SPINNER[5]), still(SPINNER[6]), still(SPINNER[7]), still(LAST_TURN_SHOWN)],
    traits: [{ name: "Ruth's at the keyboard", says: "It does nothing to you, and nothing you play reaches it." }],
  },
  // The act's small fry (2026-12-24; act1/things.ts has the others). SCP-1661: 6, 6. It takes half of the bars his cards put up
  // while it flies (mechanics/cage/foes/scrap.ts).
  scrap: { name: "SCP-1661", role: "regular", nerve: 10, push: 6, cls: "euclid", moves: [move("Laser Cutter", "knife", 6), move("Pliers", "reach", 3, 2)], waits: "Circle the Lamp" },
  // More of the wiki in the rooms (2026-12-24; act1/things.ts), six of them here. What each asks is in mechanics/cage/foes, a file
  // each by its key. SCP-7566: 5, 8. The Mole Rat's numbers, so the Hard rooms he stood in cost what they did.
  squid: { name: "SCP-7566", role: "regular", nerve: 16, push: 4, cls: "keter", moves: [move("Tongue", "reach", 5), move("Knock, Knock", "reach", 4, 2)], waits: "Three Polite Knocks", long: true },
  // SCP-3097: 5 once, then 12 and 11 in turn, and a push that grows each time it has fetched.
  corgi: { name: "SCP-3097", role: "regular", nerve: 20, push: 3, cls: "safe", opener: [move("Jump Up", "fist", 5)], moves: [move("Wag, Wag", "club", 6, 2), move("Sit on You", "club", 11)], waits: "Front Down, Rear Up", long: true },
  // SCP-1175: 9, 13. Hammer Down's numbers.
  goat: { name: "SCP-1175", role: "regular", nerve: 28, push: 10, cls: "euclid", moves: [move("Horns Down", "club", 9), move("Sickle and Staff", "knife", 13)], waits: "Scrape the Ground" },
  // SCP-3579: 7, 10. Three of them break together, so their pushes are one of 24.
  gator: { name: "SCP-3579", role: "regular", nerve: 28, push: 8, cls: "euclid", moves: [move("Up Out of the Puddle", "bite", 7), move("Roll Over", "bite", 5, 2)], waits: "Sink Out of Sight", long: true },
  // SCP-3899: 6, 10. The Angle Grinder's numbers.
  truck: { name: "SCP-3899", role: "regular", nerve: 23, push: 10, cls: "keter", moves: [move("Full Beam", "reach", 6), move("Death of All Barriers", "club", 10)], waits: "Rev the Engine" },
  // SCP-1568: 8, 12. Bigger than the Field Medic, whose rule it has, for it comes alone.
  crab: { name: "SCP-1568", role: "regular", nerve: 30, push: 10, cls: "euclid", moves: [move("One Claw", "club", 8), move("Both Claws", "club", 4, 3)], waits: "Listen at the Bars" },
  // Nine-Tailed Fox once more, whom he has met in the two acts before (2026-12-24): the same three at this act's size, each a kind of its
  // own here (content/units.ts `firstOf`) with the rule he had. The Fox Shield: 8, 9. The Fox Breacher: 10, 13, and his ram as it was. The Fox
  // Captain: 8, 12.
  hands: { name: "Fox Shield", role: "regular", nerve: 17, push: 9, cls: "euclid", moves: [move("Two Shots", "gun", 4, 2), move("Shield Bash", "club", 9)], waits: "Brace the Shield" },
  third_chair: { name: "Fox Breacher", role: "regular", nerve: 27, push: 11, cls: "euclid", moves: [move("Elbow, Elbow", "club", 5, 2), move("Swing the Ram", "club", 13)], waits: "Take a Run-up", long: true },
  captain: { name: "Fox Captain", role: "regular", nerve: 28, push: 9, cls: "euclid", moves: [move("Sidearm", "gun", 8), move("Open Fire", "gun", 4, 3)], waits: "Hand Up", long: true },
  portal: {
    name: "The Portal", role: "regular", nerve: 5, push: 0, cls: "safe", aside: true,
    moves: [still("Tearing Open")],
    // 2026-12-21, LN699: its tooltip is the owner's exact words (content/act3/script.ts `PORTAL_SAYS`).
    traits: [{ name: "Next turn", says: PORTAL_SAYS }],
  },
};

/** A move's operations: its hit (none for a move that hits nothing), the cage's word it also says, and its mend. */
function effectOf(m: Move, on: "regular" | "hard" = "regular"): Op[] {
  // A move that lands says how; one of 0 is sized by its thing's own rule (the Extra Dog's, mechanics/cage/foes).
  const hit: Op[] = m.how !== null ? [{ op: "attack", amount: m.hit, times: m.times }] : [];
  const lock: Op[] = m.throws === undefined ? [] : [{ op: "mech", id: CAGE, ev: "throws" satisfies CageEnemyEv, n: m.throws[on] } as Op];
  const word: Op[] = m.cage === undefined ? [] : [{ op: "mech", id: CAGE, ev: m.cage.ev, n: m.cage.n } as Op];
  const open: Op[] = m.lets === undefined ? [] : [{ op: "mech", id: CAGE, ev: "open" satisfies CageEnemyEv, n: m.lets } as Op];
  const call: Op[] = m.brings === undefined ? [] : [{ op: "mech", id: CAGE, ev: "call" satisfies CageEnemyEv, n: m.brings } as Op];
  const mend: Op[] = m.mend === undefined ? [] : [{ op: "mend", amount: m.mend, target: { sel: "self" } } as Op];
  return [...hit, ...lock, ...word, ...open, ...call, ...mend];
}

const isActThree = (key: string): key is ActThreeThingKey => Object.hasOwn(ACT_THREE_THINGS, key);

/** The moves a thing makes while it waits a turn or two, for `ActThreeThing.waits`. */
function waitsOf(key: string, turns = 1): readonly ActionDef["id"][] {
  const t = isActThree(key) ? ACT_THREE_THINGS[key] : undefined;
  if (t?.waits === undefined || turns > (t.long === true ? 2 : 1)) throw new Error(`content/act3: ${key} has no ${turns} turns it waits`);
  return waitIds(`a3_${key}`, turns > 1);
}

/**
 * How a thing opens that a room has wait a turn or two (content/act3 `Piece.hitFirst`, `waits`). Its opener is behind it then
 * (2026-12-22): a Foxhound that has growled snaps, and one that has not shows its teeth first.
 */
export function actThreeOpens(key: string, turns: number): Pick<EnemySlot, "opensWith" | "opensOn"> {
  const past = isActThree(key) ? (ACT_THREE_THINGS[key].opener?.length ?? 0) : 0;
  return { opensWith: waitsOf(key, turns), ...(past === 0 ? {} : { opensOn: moveId(key, past) }) };
}

/** The id of a move of a thing of Act 3, by its place in its opener, its cycle and what it has besides. */
const moveId = (key: string, at: number): ActionDef["id"] => actionId(`${PREFIX}a3_${key}_${at + 1}`);

/** The move a thing of Act 3 makes first in its own order, for a room that has it make it once more before (content/act3 `Piece.twoOnTwo`). */
export function actThreeFirst(key: string): readonly ActionDef["id"][] {
  if (!isActThree(key)) throw new Error(`content/act3: ${key} is no thing of the act`);
  return [moveId(key, 0)];
}

/** The enemy a thing of Act 3 makes: `beast_a3_<key>`, Act 3's, its opener once, then its moves cycling in order. */
export function actThreeThingDef(key: ActThreeThingKey): EnemyDef {
  const t = ACT_THREE_THINGS[key];
  // A move may stand in the opener and in the cycle (the same object): one action, listed once.
  const all = [...new Set([...(t.opener ?? []), ...t.moves, ...(t.besides ?? [])])];
  const defs = all.map((m, i): ActionDef => ({ id: moveId(key, i), name: m.name, effect: effectOf(m), ...(m.throws === undefined ? {} : { hardEffect: effectOf(m, "hard") }), ...(m.how === null ? {} : { how: m.how }) }));
  const waits = (id: ActionDef["id"], ev: CageEnemyEv): ActionDef => ({ id, name: t.waits!, effect: [{ op: "mech", id: CAGE, ev, n: hitOf(t.moves[0]) } as Op] });
  const wait: ActionDef[] = t.waits === undefined ? [] : [waits(waitsOf(key)[0]!, "winds"), ...(t.long === true ? [waits(waitsOf(key, 2)[0]!, "windsLong")] : [])];
  const actions: NonEmpty<ActionDef> = [defs[0]!, ...defs.slice(1), ...wait];
  const idOf = (m: Move): ActionDef["id"] => defs[all.indexOf(m)]!.id;
  const opener = (t.opener ?? []).map(idOf);
  const cycle = t.moves.map(idOf);
  const data: ThingData = {
    push: t.push,
    cls: t.cls,
    ...(t.hides === true ? { hides: true as const } : {}),
    ...(t.counts === undefined ? {} : { counts: t.counts }),
    ...(t.allOne === undefined ? {} : { allOne: t.allOne }),
    ...(t.ring === undefined ? {} : { ring: t.ring }),
    ...(t.bag === undefined ? {} : { bag: t.bag }),
    ...(t.wanes === undefined ? {} : { wanes: t.wanes }),
    ...(t.offAir === undefined ? {} : { offAir: t.offAir }),
    ...(t.aside === true ? { aside: true as const } : {}),
    ...(ACT_THREE_FIELDS[key] === undefined ? {} : { field: ACT_THREE_FIELDS[key], fieldBlock: FIELD_BLOCK }),
  };
  // A4 r3 (the integrator; LN698, LN741): a thing with a field shows it as a trait, in the field's own words.
  const field = ACT_THREE_FIELDS[key];
  const own = field === undefined ? [] : [{ name: FIELD_NAME, says: PART_FIELD }];
  const traits: TraitDef[] = [...own, ...(t.traits ?? [])].map((x, i) => ({ id: `${PREFIX}a3_${key}_trait_${i + 1}`, name: x.name, says: x.says }));
  return {
    id: actThreeThingId(key),
    name: t.name,
    acts: [3],
    role: t.role,
    hp: t.nerve,
    // The first limb's own on Hard, as `nerve` is its own on Regular: the gate gives each that comes its number, and the wiki has this one.
    ...(key === "spider" ? { hardBaseHp: LIMB_NERVES.hard[0] } : hardNerveOf(3, key, t.nerve)),
    pattern: { actions, opener, then: { kind: "cycle", order: [cycle[0]!, ...cycle.slice(1)] }, swaps: [] },
    triggers: [],
    mech: { [CAGE]: data },
    ...(traits.length === 0 ? {} : { traits }),
  };
}

/** The rules of a thing of Act 3 that its wiki page has beside its traits (`ActThreeThing.rules`), each as a trait is said there. */
export function pageRules(id: EnemyId | string): readonly string[] {
  const key = ACT_THREE_THING_KEYS.find((k) => actThreeThingId(k) === id);
  return key === undefined ? [] : (ACT_THREE_THINGS[key].rules ?? []).map((r) => `${r.name}: ${r.says}`);
}

/** Act 3's kinds, in `ACT_THREE_THING_KEYS`' order. */
export const ACT_THREE_ENEMIES: readonly EnemyDef[] = ACT_THREE_THING_KEYS.map(actThreeThingDef);
