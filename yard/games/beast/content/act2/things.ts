// Act 2's things (A4, the acts rough, the act-two author, 2026-12-19): every kind the Offices' story shows (story 7.2;
// bible/story.ts `act2`), each a thing of its own for the art plan. Act 1's kinds stay Act 1's: no room of this act
// deals one (story 6.2: the Deep Cells' things are in cells, or loose ahead at the front gate).
//
// Sizes. Act 2 is synthesis 12.5's: nerve and push half again Act 1's, hits about a seventh more, three or four heads a
// room, the boss as big as the rooms and counting 1 a move. Each kind is sized from the Act 1 kind it stands in for
// (content/things.ts): Red Right Hand from the Site Security (14/5 -> 21/8, hits 6 and 9 -> 7 and 10),
// the small office things from the D-Class and the Researcher, the Hard rooms' things from the Hall Monitor and
// the Thing with a Thousand Eyes, and O5 from the Counting Man (68/23 with two moths -> 96/28 with two guards,
// her room's nerve 138 against Act 1's 84 times one and a half, 126). A room's first turn hits no harder than its
// opening hand can answer: no thing's first move is past 10 alone, the boss's first move
// calls one more in and hits nothing, and SCP-914's hits nothing. Every number is a draft's; A6 tunes them.
//
// A4 r3, the fixer (2026-12-21; LN746): O5 and the three Hard rooms' SCPs are sized past a drawing deck's big turn
// (`BIG_TURN`), not from Act 1: O5 200/30, SCP-914 155/20, SCP-049 160/24, SCP-106 170/30. The Hard tuning (2026-12-22)
// brought O5 to 175/30 and a count of 1, SCP-914 to 137/20 and SCP-049 to 140/24, with gentler hits. Read on 208
// arrivals at the six Hard rooms of Acts 2 and 3 (whole Hard runs of the player whose decks draw little, a room walked
// past included), it won 75% before and 84% after (8 points more, 4 to 12). With 35 health or more at the door it won 93%
// and then all 128, for 19 health, where a plain room of these acts costs it 10 to 12.
//
// The Hard rooms (A4 r3, the act-two author, 2026-12-21; LN703, the owner: "The elites really should be famous/popular
// SCPs! ... Obviously these should scale in power"): three entries of the SCP Wiki (credited in bible/story.ts
// `strings`), each with what it is known for as its rule. SCP-914, the one before the middle room (LN729), is the
// smallest room:
// - SCP-914, the Clockworks: a machine with a dial, Rough, Coarse, 1:1, Fine, Very Fine. It is found on 1:1, and its dial
//   turns one setting a move, in that order, round and round. It works on what is put to it, as in the entry: the last
//   card he aims at it each turn is upgraded on Fine, two on Very Fine, gone on Rough and half on Coarse, for this fight
//   (2026-12-22), and on 1:1 it puts out a wrong copy of him (a call), or left alone rebuilds itself (a mend). Safe, as
//   the wiki has it.
// - SCP-049, the Plague Doctor: he cures what he calls the Pestilence, and the cured get up as his patients. His second
//   move cures one more, who comes into the fight; his touch is his big hit. Euclid.
// - SCP-106, the Old Man: everything he touches rots, the cage's bars too. Every hit of his cuts bars off the cage,
//   so a cage never holds him for long (fights.boss-acts: no old wall holds a Hard room's thing for good). Keter. Alone.
//
// Patterns. Each thing moves in a fixed order the screen shows (no move fires on a turn's number, nothing counts down):
// an opener once, then a cycle. A thing that calls one more in calls in its opener only, so its intent never says
// "calls one more in" on a turn it calls nothing (mechanics/cage/index.ts `call`: each of the case's calls comes once).
// SCP-914 calls by its rule instead, when he aims at it on 1:1, twice in a fight at most (the case's `again`).
// Every move that hits says how it lands (core `HowDone`); a move that only calls has none.
//
// The cage's enemy words: `cut` (bars down: SCP-914 on Coarse, SCP-106's rot), bounded by the starter's bars
// (mechanics/cage/data.ts, section 9), `call` (SCP-914, SCP-049, O5), and `burn` (the last cell
// shut comes open: the Fire Eater). SCP-914 on 1:1 mends 8 of its nerve.
//
// Keys carry no word of the title (LN12; test/story.test.ts); ids are `beast_a2_<key>`, so no kind of another act's
// files can take one.

import type { ActionDef, EnemyDef, EnemyId, HowDone, NonEmpty, Op } from "../../../../packages/core/src/index.ts";
import { actionId, enemyId } from "../../../../packages/core/src/index.ts";
import { BEHIND, STRIKE } from "../../mechanics/cage/foes/scp_1471.ts";
import { BROOD, PECKS } from "../../mechanics/cage/foes/scp_3199.ts";
import type { ThingClass, ThingData } from "../../mechanics/types.ts";
import { CAGE } from "../../mechanics/types.ts";
import { hardNerveOf } from "../hard.ts";
import { O5 } from "../her-name.ts";
import { PREFIX } from "../keys.ts";
import { hitOf, waitOf } from "../things.ts";

/** Act 2's kinds, by key: the enemy id is `beast_a2_<key>`. */
const ACT_TWO_THING_KEYS = [
  "security", "clerk", "typewriter", "lab_rat", "specimen", "masked", "head", "vents", "white", "quiet", "scp_914", "copy", "scp_049", "patient", "scp_106", "director", "scp_1471", "scp_3199", "gull", "suit",
  "robot", "brass", "ink", "grub", "hawk", "hider", "snake", "balloons", "chair", "third_chair",
] as const;
export type ActTwoThingKey = (typeof ACT_TWO_THING_KEYS)[number];
export const actTwoThingId = (k: ActTwoThingKey): EnemyId => enemyId(`${PREFIX}a2_${k}`);

/** One move: its name, how it hits (none for a move that only calls), its hit and how many times, and what else it does. */
type Move = {
  readonly name: string;
  readonly how: HowDone | null;
  readonly hit: number;
  readonly times: number;
  /** The cage's word it also says: `cut` n bars, `call` the case's nth call, or `winds` for a next move of n (mechanics/types.ts `CageEnemyEv`). */
  readonly cage?: { readonly ev: "cut" | "call" | "burn" | "winds" | "hatches"; readonly n: number };
  /** It lays an egg after all that (mechanics/cage/foes/scp_3199.ts). */
  readonly lays?: true;
  /** Nerve it mends on itself. */
  readonly mend?: number;
};

type ThingTwo = {
  readonly name: string;
  readonly role: "regular" | "elite" | "boss";
  readonly nerve: number;
  readonly push: number;
  readonly cls: ThingClass;
  /** Run once, in order, before the cycle. */
  readonly opener?: readonly Move[];
  readonly moves: NonEmpty<Move>;
  /** Moves the cycle never comes to, which only its own rule puts in (mechanics/cage/foes `puts`, `picks`). */
  readonly apart?: readonly Move[];
  /** The name of the turn it waits out where its room has it (index.ts `Piece.waits`), with its first move said over it. */
  readonly waits?: string;
  readonly hides?: true;
  readonly counts?: number;
  /** The word on each of its hits (core `AttackOp.flags`), for one whose own rule says when it lands. */
  readonly word?: string;
  /** The share of all it can take that puts its name out over the door, where that is not the rule's (mechanics/types.ts `ThingData.offAir`). */
  readonly offAir?: number;
};

const hit = (name: string, how: HowDone, n: number, times = 1): Move => ({ name, how, hit: n, times });
const cuts = (name: string, how: HowDone, n: number, bars: number): Move => ({ name, how, hit: n, times: 1, cage: { ev: "cut", n: bars } });
/** A call of the case's nth thing (`mech.cage.calls`), with a hit or none. */
const calls = (name: string, nth: number, how: HowDone | null = null, n = 0): Move => ({ name, how, hit: n, times: 1, cage: { ev: "call", n: nth } });
/** An egg's turn: it hatches, and lays where it is big enough to. */
const hatches = (name: string, lays?: true): Move => ({ name, how: null, hit: 0, times: 1, cage: { ev: "hatches", n: 0 }, ...(lays === undefined ? {} : { lays }) });
/** A move that hits and cuts n bars off the cage, or hits several times and cuts. */
const rots = (name: string, how: HowDone, n: number, times: number, bars: number): Move => ({ name, how, hit: n, times, cage: { ev: "cut", n: bars } });

/** A move said over the thing for a whole turn before it comes: the turn it winds up, by that turn's name, then the move. */
const woundUp = (name: string, m: Move): readonly [Move, Move] => [{ name, how: null, hit: 0, times: 1, cage: { ev: "winds", n: hitOf(m) } }, m];

/**
 * The big first turn a drawing deck lands on Act 2's boss and Hard rooms (A4 r3, the fixer, 2026-12-21; LN746, from the
 * balance paper's section for the builders of the new bosses, run/notes/balance-paper-2026-12-21.md): the owner's two
 * engine decks shut the Director on turn 1 landing 140 and 193 Fright with 49 to 63 bars standing, and shut an Act 2
 * Hard room on turn 1 in 5 of 6 meetings. On Hard, O5 still stands after a turn of `fright` with `bars` up, and each
 * Hard room's SCP after a turn of `elite`: each one's nerve is past the whole turn's Fright, so not even a turn that
 * lands all of it on that one thing runs it in (a Hundred Days needs it in the cage). Rough numbers: the Hard tuning
 * stage sizes them against the drawing player (LN747).
 */
export const BIG_TURN = { fright: 190, bars: 60, elite: 150 } as const;

/** Each kind, draft numbers (A6 tunes them). Nerve is the enemy's `hp`; push is what it pushes the bars with in the cage. */
export const ACT_TWO_THINGS: Readonly<Record<ActTwoThingKey, ThingTwo>> = {
  // The guards with nets: a shot of the net gun, then a swing of the bolt cutters. 7, 10. The net is in mechanics/cage/foes/security.ts.
  security: { name: "Red Right Hand", role: "regular", nerve: 21, push: 8, cls: "euclid", moves: [hit("Net Gun", "gun", 7), hit("The Red Hand", "club", 10)], waits: "Load the Net Gun" },
  // The clerks hiding in drawers and at their desks: two paper cuts, then the stapler. 4, 4, for he cuts for each card left
  // over as well (mechanics/cage/foes/clerk.ts; 2026-12-22: it was 6, 6).
  clerk: { name: "Law's Left Hand", role: "regular", nerve: 12, push: 4, cls: "safe", moves: [hit("Warning Shots", "knife", 2, 2), hit("Rifle Butt", "club", 4)] },
  // A typewriter typing by itself: three keys, then the carriage. 6, 8. It types his loudest card (cage/foes/typewriter.ts).
  // 2026-12-22: its push is 4, 5 before. What they type sends all three in at one door, which asked for 15 bars. Hands dealt
  // from the decks of players' Hard runs put up 12 on turn one (6 in the worst fifth), and the Typing Pool took 17 health.
  typewriter: { name: "Sound Man", role: "regular", nerve: 12, push: 4, cls: "safe", moves: [hit("Feedback", "club", 2, 3), hit("Full Volume", "club", 8)] },
  // Lab Two's rats, the size of cats. 6, 8. What each asks is in mechanics/cage/foes/lab_rat.ts (2026-12-22).
  lab_rat: { name: "Forget-Me-Not", role: "regular", nerve: 14, push: 5, cls: "euclid", moves: [hit("Jab Twice", "bite", 3, 2), hit("The Needle", "bite", 8)] },
  // Lab Four's small things, terrified of him: a nip, then two in a panic. Four of them a room hit 12, 16.
  specimen: { name: "Maz Hatter", role: "regular", nerve: 9, push: 3, cls: "safe", moves: [hit("Hose Down", "bite", 3), hit("Scrub, Scrub", "bite", 2, 2)] },
  // The burn team's men in masks: a torch twice, then a crowbar, 10, 9; and once a fight the torch on a cell's door
  // (mechanics/cage/foes/masked.ts). 2026-12-22: his push is 4, 8 before. The noise that brings him in has brought the two
  // Maz Hatters in and panics them, so Burned Open's door asked for 20 bars where players had 11 up, and took 17 health.
  masked: { name: "Fire Eater", role: "regular", nerve: 21, push: 4, cls: "euclid", moves: [hit("Torch", "flame", 5, 2), hit("Crowbar", "club", 9)], apart: [{ ...hit("Burn It Open", "flame", 6), cage: { ev: "burn", n: 1 } }] },
  // The thing at the head of the table calls the room to order, then brings its gavel down. While it is loose no
  // two aimed cards go in a row (mechanics/cage/foes/head.ts).
  head: { name: "Dr. Gears", role: "regular", nerve: 24, push: 9, cls: "euclid", moves: [hit("Take a Note", "club", 7), hit("Close the File", "club", 11)] },
  // The last one from Lab Four, still growing: each move bigger than the last, then full grown. Two cards a turn reach it
  // (mechanics/cage/foes/vents.ts), so its hits grow by 5 a turn and it is a race: 5, 10, 15 and 20, from 5, 8, 11 and 14;
  // its push is 12, from 14 (2026-12-22). It costs a reader 10 health on Hard, and 12 one who doesn't mind its rule.
  vents: {
    name: "SCP-058", role: "regular", nerve: 40, push: 12, cls: "euclid",
    opener: [hit("One Sting", "reach", 5), hit("Lunge", "bite", 10), hit("Every Cord", "bite", 15)],
    moves: [hit("The Long Sting", "bite", 20)],
  },
  // The thing in the white room, waiting for one more day (mechanics/cage/foes/white.ts): a small nerve and a big push,
  // which he has a night to get ready for. At 20, with its panic on top, a deck that had found no bars beyond its first
  // three cards of them could not be ready, and holding the door took 14 to 47 health (the players' runs, 2026-12-22).
  white: { name: "D-9341", role: "regular", nerve: 12, push: 14, cls: "keter", moves: [hit("Scratch a Mark", "reach", 5), hit("Pace", "fist", 3, 2), hit("Stare at the Door", "reach", 9)] },
  // The thing that eats every sound: it eats his noise on its own side of the bars (mechanics/cage/foes/quiet.ts).
  quiet: { name: "●●|●●●●●|●●|●", role: "regular", nerve: 24, push: 9, cls: "euclid", moves: [hit("Reach In", "reach", 4), hit("Hush", "reach", 9)] },
  // SCP-914 (LN703), the Hard room before the middle: found on 1:1, and its dial turns one setting a move, Fine, Very
  // Fine, Rough, Coarse and 1:1, round and round. What each makes of the last card he aimed at it is its rule's
  // (mechanics/cage/foes/scp_914.ts). On Coarse it takes the cage apart too; on 1:1, with no card in it, it rebuilds
  // itself. 0 on the first turn, then 9, 12, 8, 4.
  // A4 r3, the fixer (2026-12-21; LN746, `BIG_TURN.elite`): 40/15 to 155/20, the smallest Hard room of the act.
  // 2026-12-22, the Hard tuning: 155 to 137 (151 on Hard, just past that turn), hits 14, 10 and 5 to 12, 8 and 4.
  // 50 arrivals: 86% won to 90%, 18 health lost to 17.
  scp_914: {
    name: "SCP-914", role: "elite", nerve: 137, push: 20, cls: "safe",
    moves: [{ name: "1:1", how: null, hit: 0, times: 1, mend: 8 }, hit("Fine", "knife", 3, 3), hit("Very Fine", "knife", 12), hit("Rough", "club", 8), cuts("Coarse", "club", 4, 3)],
    apart: [calls("A Wrong Copy", 0)],
  },
  // A wrong copy of the Beast, out of SCP-914: it says his own words back to him, flat, and holds out a hand with nothing in
  // it (2026-12-22, the coordinator: a thing is never the joke; it had "Subscribe and Like!"). It pushes harder
  // for every card it copies (mechanics/cage/foes/copy.ts), so its own push is 3, from 6, and its hits 4 (2026-12-22).
  copy: { name: "Wrong Copy", role: "regular", nerve: 15, push: 3, cls: "euclid", moves: [hit("Everybody Back In", "fist", 4), hit("Hold Out a Hand", "fist", 4)] },
  // SCP-049 (LN703): he diagnoses the Pestilence, cures one more of the staff (a call: the cured one gets up as his
  // patient and joins the fight), then his touch and his bone saw, round and round. 9, nothing, then 16 and 14.
  // A4 r3, the fixer (2026-12-21; LN746, `BIG_TURN.elite`): 46/17 to 160/24.
  // 2026-12-22, the Hard tuning: 160 to 140 (154 on Hard), hits 15 and 4 twice to 12 and 3 twice.
  // 43 arrivals: 67% won to 93%, 26 health lost to 20. It was the one that beat a healthy deck.
  // 2026-12-23, his slip (mechanics/cage/foes/scp_049.ts): each of his hits 4 more (5, 12 and 3 twice before), for a full
  // slip stops his move. With four signs and a new slip each turn, on 24 doors of real Hard runs at 45 health or more: who
  // minds the slip loses 11 to the room and who never looks at it 24, where everyone lost 15; one and two of the 24 end
  // there, one before.
  scp_049: {
    name: "SCP-049", role: "elite", nerve: 140, push: 24, cls: "euclid",
    opener: [hit("Diagnose", "reach", 9), calls("The Cure", 0)],
    moves: [hit("His Touch", "reach", 16), hit("Bone Saw", "knife", 7, 2)],
  },
  // One of the staff SCP-049 has cured, up and walking about: a shamble, then a grab. 5, 8. It steps in front of him, and
  // in the cage it pushes only with its panic (mechanics/cage/foes/patient.ts), so its own push is 0, from 7 (2026-12-22).
  patient: { name: "SCP-049-2", role: "regular", nerve: 18, push: 0, cls: "euclid", moves: [hit("Shamble", "fist", 5), hit("Grab", "fist", 8)] },
  // SCP-106 (LN703), alone: every hit rots bars off the cage. Out of the wall first, then corrosion, a turn his pocket
  // opens, his pocket dimension and the rot, round and round. 9, 12, none, 16, 11; 2, 3, none, 2 and 4 bars.
  // A4 r3, the fixer (2026-12-21; LN746, `BIG_TURN.elite`): 62/22 to 170/30, the biggest, as he stands alone.
  // 2026-12-22, the Hard tuning: kept. 47 arrivals: 81% won, and all 26 at 35 health or more, for 19 health.
  // 2026-12-22, the players' runs: he ended 8 of the 33 that met him. The 14 of his pocket dimension did it: in 18 of the
  // 40 turns it came no play kept its loss to 5. So it is said a whole turn ahead, as the first blows of Act 1 are.
  // At those runs' own doors, four shuffles each, he costs who comes in with 45 health or more 15 where he cost 21, and
  // ends none of 60 fights where he ended 8. Under 45 he ends 15 of 72 where he ended 27.
  // 2026-12-23, his place behind a card of the hand (mechanics/cage/foes/scp_106.ts): his hits 12, 8 twice, 21 and 14 (7, 4 twice,
  // 14 and 9 before), for the card he is behind frightens him three times over and he goes in sooner, after 4 turns where
  // it took 6.5. On 24 doors of real Hard runs at 45 health or more a careful player loses 14 to him, 12 before, and no
  // run, and one who never looks where he stands loses 22 and two runs of the 24.
  scp_106: {
    name: "SCP-106", role: "elite", nerve: 170, push: 30, cls: "keter",
    opener: [rots("Out of the Wall", "reach", 12, 1, 2)],
    moves: [rots("Corrode", "reach", 8, 2, 3), ...woundUp("Open the Pocket", rots("Pocket Dimension", "reach", 21, 1, 2)), rots("Rot the Bars", "reach", 14, 1, 4)],
  },
  // O5 (LN702: the site director, renamed) calls her guard to the lift, then holds him, tells him to stand aside,
  // reaches for the switch and brings the shutters down. Her hits rise by her own rule (mechanics/cage/foes/director.ts).
  director: {
    // 2026-12-21, LN702, the owner: "The Act 2 boss is still the site director but is renamed O-5". Her name as it stands since: ../her-name.ts.
    // A4 r3, the fixer (2026-12-21; LN746, `BIG_TURN`): 72/22 to 200/30, so a first turn of 190 Fright with 60 bars up
    // leaves her standing, and she makes her move before the next.
    // 2026-12-22, the Hard tuning: her count 2 to 1, then her nerve 200 to 175 (193 on Hard, still past that first turn).
    // On 33 arrivals from whole Hard runs, two shuffles each, the search player beat her 59% of the time before, 73% at
    // a count of 1 and 74% at both (14 points more, 4 to 23), and lost 22 health in her room, not 32.
    // 2026-12-22, later: the count of 1 a move, made or lost, went for her rule, and Shutters Down (11) is said a turn
    // ahead. In the players' fights it took 13 health a time with her guard still loose, and 3 without him: he makes no
    // move that turn now. What that took off her went onto hits he sees coming (6, 3 twice and 11 before): the same 55
    // boards of players' Hard runs lose 24 of 47 health to her, 25 before, and 14 of the runs end there, 16 before.
    name: O5, role: "boss", nerve: 175, push: 30, cls: "safe",
    opener: [calls("Security to the Lift", 0)],
    moves: [hit("Hold Him", "fist", 9), hit("Stand Aside", "fist", 4, 2), ...woundUp("Reach for the Switch", hit("Shutters Down", "club", 21))],
  },
  // SCP-1471, the act's second boss (2026-12-24): as big as O5 and alone. Its one move is a step, and the blow once it is
  // right behind him, in his turn or at its end (mechanics/cage/foes/scp_1471.ts).
  scp_1471: { name: "SCP-1471", role: "boss", nerve: 175, push: 30, cls: "euclid", moves: [hit("Right Behind You", "reach", STRIKE)], word: BEHIND },
  // SCP-3199, the act's third (2026-12-24): as big as the other two, and alone as the fight opens. It lays, and its nerve and
  // its push halve three times, so both are eights. Which of its moves each of them makes is its rule's (mechanics/cage/foes/scp_3199.ts).
  scp_3199: {
    // 2026-12-28: half of what it has as the fight begins puts its name out, however many of it are shut in by then (mechanics/cage/off-air.ts
    // `lights`), and what frightens any of it counts for the one name.
    name: "SCP-3199", role: "boss", nerve: 176, push: 32, cls: "keter", offAir: 5000,
    moves: [{ ...hit(BROOD.lays, "reach", PECKS[0]), lays: true }],
    // The quarter's comes last, so a fight saved before it had one of its own finds the others where they were.
    apart: [hit(BROOD.pecks, "reach", PECKS[3]), hatches(BROOD.hatchesAndLays, true), hatches(BROOD.hatches), { ...hit(BROOD.laysSoft, "reach", PECKS[2]), lays: true }],
  },
  // The act's small fry (2026-12-24; act1/things.ts has the others). SCP-3586: 5, 6. Up to three more come out of it in the
  // cage (mechanics/cage/foes/gull.ts), so its push is a quarter of what the cage has to hold.
  gull: { name: "SCP-3586", role: "regular", nerve: 14, push: 5, cls: "euclid", moves: [hit("Peck", "bite", 5), hit("Beat Its Wings", "reach", 3, 2)] },
  // SCP-4723: 6, 9. Only noise finds him (mechanics/cage/foes/suit.ts), so his nerve is small.
  suit: { name: "SCP-4723", role: "regular", nerve: 8, push: 3, cls: "euclid", moves: [hit("Hands Up", "gun", 6), hit("Claws", "reach", 3, 3)], waits: "Case the Place" },
  // More of the wiki in the rooms (2026-12-24; act1/things.ts), seven of them here. What each asks is in mechanics/cage/foes, a file
  // each by its key. SCP-1370: 2, 4, and never more: on its page it can't hurt anybody.
  robot: { name: "SCP-1370", role: "regular", nerve: 14, push: 5, cls: "safe", moves: [hit("Pinch Your Shin", "club", 2), hit("Fall on Your Foot", "club", 4)], waits: "Announce Itself" },
  // SCP-531: 3, 4. The Maz Hatter's numbers, for they go in by twos as he does.
  brass: { name: "SCP-531", role: "regular", nerve: 9, push: 3, cls: "safe", moves: [hit("Stare", "reach", 3), hit("Land on Your Foot", "club", 2, 2)], waits: "Look at the Other One" },
  // SCP-2303: 5, 8.
  ink: { name: "SCP-2303", role: "regular", nerve: 18, push: 7, cls: "euclid", moves: [hit("Drip", "reach", 5), hit("Bleed Through", "reach", 4, 2)], waits: "Spread Out" },
  // SCP-7416: 6, 8, and its fine for each card he keeps.
  grub: { name: "SCP-7416", role: "regular", nerve: 16, push: 6, cls: "euclid", moves: [hit("Read You the Rules", "reach", 6), hit("All Four Feelers", "club", 2, 4)], waits: "Look It Up" },
  // SCP-4384: 6, 8. The Sound Man's numbers.
  hawk: { name: "SCP-4384", role: "regular", nerve: 12, push: 4, cls: "euclid", moves: [hit("Screech", "reach", 2, 3), hit("Thunderclap", "reach", 8)], waits: "Put Its Head on One Side" },
  // SCP-9404: 7, 11. Never alone in a room: it needs somebody to stand behind.
  hider: { name: "SCP-9404", role: "regular", nerve: 18, push: 7, cls: "keter", moves: [hit("One Claw Round the Corner", "reach", 7), hit("Out from Behind", "reach", 11)], waits: "Breathe on Your Neck" },
  // Met in another act first (content/units.ts `firstOf`), here at this act's size. SCP-4743: 3, 4.
  balloons: { name: "SCP-4743", role: "regular", nerve: 9, push: 2, cls: "euclid", moves: [hit("Static Shock", "reach", 3), hit("Rub Your Hair", "reach", 2, 2)], waits: "Drift Behind You" },
  // The Researcher: 6, 7. And the Fox Breacher: 10, 12, and his ram for each door shut without him.
  chair: { name: "Researcher", role: "regular", nerve: 12, push: 4, cls: "safe", moves: [hit("Throw the Files", "club", 6), hit("Swing a Binder", "club", 7)] },
  third_chair: { name: "Fox Breacher", role: "regular", nerve: 21, push: 7, cls: "euclid", moves: [hit("Elbow, Elbow", "club", 5, 2), hit("Swing the Ram", "club", 12)], waits: "Take a Run-up" },
  // SCP-8647: 10, 9, and once a fight 6 with the last cell opened. The Fire Eater's numbers.
  snake: { name: "SCP-8647", role: "regular", nerve: 21, push: 4, cls: "keter", moves: [hit("Slam, Slam", "club", 5, 2), hit("Every Door at Once", "club", 9)], waits: "Rattle Every Handle", apart: [{ ...hit("Come Unlocked", "club", 6), cage: { ev: "burn", n: 1 } }] },
};

function nonEmpty<T>(xs: readonly T[], what: string): NonEmpty<T> {
  const [first, ...rest] = xs;
  if (first === undefined) throw new Error(`content/act2/things.ts: ${what} is empty`);
  return [first, ...rest];
}

/** A move's operations: its hit, its mend, then the cage's word it says. A move that only calls has no hit. */
function effectOf(m: Move, word?: string): Op[] {
  const out: Op[] = [];
  if (m.hit > 0) out.push({ op: "attack", amount: m.hit, times: m.times, ...(word === undefined ? {} : { flags: [word] }) });
  if (m.mend !== undefined) out.push({ op: "mend", amount: m.mend, target: { sel: "self" } } as Op);
  if (m.cage !== undefined) out.push({ op: "mech", id: CAGE, ev: m.cage.ev, n: m.cage.n } as Op);
  if (m.lays === true) out.push({ op: "mech", id: CAGE, ev: "lays", n: 0 } as Op);
  return out;
}

/** The enemy a kind makes: `beast_a2_<key>`, Act 2's, its opener once and its moves cycling in order. */
export function actTwoThingDef(key: ActTwoThingKey): EnemyDef {
  const t = ACT_TWO_THINGS[key];
  const all = [...(t.opener ?? []), ...t.moves, ...(t.apart ?? [])];
  const actions = all.map((m, i): ActionDef => ({
    id: actionId(`${PREFIX}a2_${key}_${i + 1}`),
    name: m.name,
    effect: effectOf(m, t.word),
    ...(m.how === null || m.hit === 0 ? {} : { how: m.how }),
  }));
  const waits = t.waits === undefined ? [] : [waitOf(`a2_${key}`, t.waits, t.moves[0])];
  const opened = t.opener?.length ?? 0;
  const cycle = actions.slice(opened, opened + t.moves.length).map((a) => a.id);
  const data: ThingData = { push: t.push, cls: t.cls, ...(t.hides === true ? { hides: true as const } : {}), ...(t.counts === undefined ? {} : { counts: t.counts }), ...(t.offAir === undefined ? {} : { offAir: t.offAir }) };
  return {
    id: actTwoThingId(key),
    name: t.name,
    acts: [2],
    role: t.role,
    hp: t.nerve,
    ...hardNerveOf(2, key, t.nerve),
    pattern: { actions: nonEmpty([...actions, ...waits], `${key}'s moves`), opener: actions.slice(0, opened).map((a) => a.id), then: { kind: "cycle", order: nonEmpty(cycle, `${key}'s cycle`) }, swaps: [] },
    triggers: [],
    mech: { [CAGE]: data },
  };
}

/** Act 2's kinds, in `ACT_TWO_THING_KEYS`' order. */
export const ACT_TWO_ENEMIES: readonly EnemyDef[] = ACT_TWO_THING_KEYS.map(actTwoThingDef);
