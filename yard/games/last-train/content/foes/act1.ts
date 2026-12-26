// The foes of Act 1, the Low Country, at Hard's numbers (rows.ts).
//
// Each was drawn before its fight could be played, and its "Drawn at" gives those numbers: its health, then its hits in the
// order of its moves. The rows are what players who search their turn were measured at (players/act-fights.ts, on the
// builds of an act this far in): a plain fight 4 to 6 turns and 8 to 14 health, a hard one 5 to 7 and 16 to 20, the boss 7
// and 30. The hard ones and the boss cost half as much again and took 8 turns until 2026-12-23: a run lost in Act 1 was lost
// there, slowly, behind a train still small (players, whole runs on Hard). Nearly every move makes its foe stronger, so that
// sitting a fight out behind Block loses it (test/waiting.test.ts).
//
// On 2026-12-24 the hard ones lost a fifth to two fifths of their health and seven of the plain ones' foes a fifth, and most of
// those hit 1 or 2 harder: a player who covers herself first was asked nothing more by turn 5, and the fight went on for as long
// again (23 kept trains, players/whole.ts --guards; `quiet` there). Strength that climbs faster changed none of that.

import type { FoeRow, FoeRows } from "./rows.ts";
import { block, drag, everyFoe, hit, move, onCar, word } from "./rows.ts";

/**
 * A Brand Hand, who climbs onto one end of the train and goes for the carriage he stands on, and then climbs on there again:
 * climbing on once, he had knocked his own carriage off by turn 2 and the fight asked nothing more. Drawn at 25; 6, 7.
 */
const hand = (climb: string, end: "front" | "rear") =>
  ({
    name: "Brand Hand", role: "regular", hp: 22, data: { at: "aboard" },
    cycle: [move(climb, "fist", [word(`board:${end}`), hit(4)], 1), move("Iron It Out", "flame", [onCar(7, "car:mine")], 1), move("Lend a Hand", "fist", [hit(7)], 1)],
  }) as const satisfies FoeRow;

const JUMP = move("Jump the New One", "fist", [word("board:newest"), hit(4)], 1);

export const ACT1_FOES = {
  // The Drag comes on his second move, once there is a train to slow. Drawn at 58; 6, 5, 10.
  yard_bull: {
    name: "Yard Bull", role: "regular", hp: 58, data: { at: "ahead" },
    cycle: [move("Swing the Lantern", "club", [hit(11)], 1), move("Shut the Gate", "club", [drag(1), hit(10)], 1), move("Bull Rush", "club", [hit(17)], 1)],
  },
  // The first fight a run meets, so it gives a train time to stand. Each dog bites nothing on the move it catches up, one on
  // turn 1 and the other on turn 2, and the back carriage is first bitten as turn 2 ends: a card laid on turn 1 has worked
  // three times by then, and there is a turn to put another behind it. After that one of them goes for Daisy and one for
  // the back every turn. Regression: a dog bit the back carriage on turn 1, so whatever was laid was gone at once, and the
  // best way to play the fight was to throw it a card a turn and have no train (players/opening.ts measures it).
  heeler: {
    name: "Heeler", role: "regular", hp: 30, data: { at: "alongside" },
    waits: move("Snap", "bite", [hit(11)], 1),
    first: move("Catch Up", null, [], 1),
    cycle: [move("Nip the Heels", "bite", [onCar(11, "car:rear")], 1), move("Snap", "bite", [hit(11)], 1)],
  },
  // One climbs onto each end of the train and stops the carriage there: the two are one kind but for the end (`hand`).
  brand_hand: hand("Climb On in Front", "front"),
  brand_hand_rear: { ...hand("Climb On Behind", "rear"), drawnAs: "brand_hand" },
  // Three small ones, each a move further on than the one before it. Drawn at 17; 5, 7.
  fence_rider: {
    name: "Fence Rider", role: "regular", hp: 18, data: { at: "alongside" },
    cycle: [move("Tilt at the Front", "reach", [onCar(5, "car:front")], 1), move("Post Haste", "club", [hit(8)], 1), move("Sit on the Fence", null, [block(5)], 2)],
  },
  // It climbs onto whatever was coupled last, the first on turn 1 and the second on turn 2, and does so again each time
  // round. Drawn at 30, climbing on once with no hit; 6, 8, 8.
  rustler: {
    name: "Rustler", role: "regular", hp: 30, data: { at: "aboard" },
    waits: move("Ride In Close", "fist", [hit(6)]),
    first: JUMP,
    cycle: [move("Pry the Coupling", "knife", [onCar(8, "car:mine")], 1), move("Rough Up", "fist", [hit(9)], 1), JUMP],
  },
  // Drawn at 27; 3, 8, 6.
  cow_tipper: {
    name: "Cow Tipper", role: "regular", hp: 26, data: { at: "aboard" },
    cycle: [move("Lean On It", "fist", [word("board:middle"), hit(4)], 1), move("Push Comes to Shove", "fist", [hit(9)], 1), move("Leave a Tip", "fist", [word("tip"), hit(7)], 1)],
  },
  // Drawn at 58; 5, 3, 9.
  notice_imp: {
    name: "Notice Man", role: "regular", hp: 50, data: { at: "aboard" },
    first: move("Post a Notice", "reach", [word("board:third"), hit(8)]),
    cycle: [move("Bill by the Carriage", "reach", [word("bill", 3), hit(4)], 1), move("Final Notice", "reach", [hit(15)], 2)],
  },
  // Drawn at 27; 5, 9.
  gandy_dancer: {
    name: "Gandy Dancer", role: "regular", hp: 22, data: { at: "ahead" },
    cycle: [move("Cut In", "club", [drag(1), hit(6)]), move("Dip", "club", [hit(10)]), move("Pick Up the Tempo", null, [everyFoe(1), block(5)])],
  },
  // The clowns stand in the way of the rider, and duck together: first, so that they hit on the turn he goes for a carriage.
  // Drawn at 15; 3, the hit first.
  rodeo_clown: {
    name: "Rodeo Clown", role: "regular", hp: 12, data: { at: "alongside", inWay: true }, apart: 0,
    cycle: [move("Barrel of Laughs", null, [block(6)]), move("Slapstick", "club", [hit(5)])],
  },
  // Drawn at 36; 8, 10.
  bronc_rider: {
    name: "Bronc Rider", role: "regular", hp: 34, data: { at: "alongside" },
    cycle: [move("Eight Seconds", "club", [hit(12)], 2), move("Break the Wild One", "club", [onCar(10, "car:hardest")], 1)],
  },
  // He climbs back onto the front carriage each time round, so what stands there matters all fight. He hits as he climbs back on: until 2026-12-24 one turn in three
  // cost nothing. Drawn at 100, climbing on once; 13, 15.
  brand_inspector: {
    // 80 on Hard until 2026-12-25: more first runs ended here than in any other room of the act.
    name: "The Brand Inspector", role: "elite", hp: 72, regular: { hp: 68 }, data: { at: "aboard" },
    first: move("Spot Check", null, [word("board:front")], 1),
    cycle: [move("Hot Iron", "flame", [hit(21)], 1), move("Brand the Carriage", "flame", [onCar(15, "car:mine")], 1), move("Second Look", "flame", [word("board:front"), hit(8)], 1)],
  },
  // One Fence Rider beside him at a time: with one there his whistle is a hit. The one he calls falls to a hit or two: with a
  // whole Rider's health each, they were most of the fight. Drawn at 86; 8, 11 on each end, 14 and 6.
  ramrod: {
    name: "The Ramrod", role: "elite", hp: 58, data: { at: "alongside", calls: { foe: "fence_rider", hp: 12 } },
    cycle: [move("Sit Up Straight", "club", [block(5), hit(11)], 1), move("Both Ends of the Rod", "reach", [onCar(12, "car:front"), onCar(12, "car:rear")], 1), move("Whistle Up a Hand", "reach", [word("call", 12), hit(7)], 1)],
  },
  // Its big one comes every third turn, to the timetable, and is most of what it does. Until 2026-12-24 only that one made it
  // stronger, and a train that stood sat the fight out for 15 turns. At this health it falls about as the second big one
  // comes, so holding Block for that is worth a card; from 82 on each card held made the fight a turn longer, and was worth
  // nothing (test/foes/act1.test.ts). Drawn at 96; 6, 8, 22.
  milk_train: {
    name: "The Milk Train", role: "elite", hp: 66, data: { at: "ahead" },
    cycle: [move("Clear the Crossing", "club", [drag(1), hit(6)], 1), move("Skim", "club", [hit(6), block(4)], 1), move("Express Delivery", "water", [hit(20)], 1)],
  },
  // It hits harder for each card its hook holds, through the train (`hangmanStep` Strength a card). Drawn at 140.
  hangman: {
    name: "The Hangman Express", role: "boss", hp: 92, data: { at: "alongside", role: "hangman" },
    cycle: [move("Full Steam", "club", [hit(9)], 1), move("Stoke Up", "club", [block(8), hit(8)], 1), move("Side Rod", "club", [hit(14)], 1)],
  },
  hook_car: {
    name: "Hook Car", role: "boss", hp: 32, data: { at: "alongside", role: "hook" },
    cycle: [move("Hook the Back Carriage", null, [word("hook:rear")]), move("Swing at the Cab", "hook", [hit(6)])],
  },
  // She bets each turn on the damage she will take (mechanics/train/foe-words/bets.ts); her word's number is her first bet.
  // At 210 health her game on Block is there for 2.5 turns of 4.8, and she costs what the Hangman does: 11.8 of 48 trains'
  // health to his 11.7 (2026-12-24). At 200 the short fights hardly see it, and at 220 she costs 14.
  riverboat_queen: {
    name: "The Riverboat Queen", role: "boss", hp: 210, stands: { tall: 1.5, on: "water" }, data: { at: "alongside", bets: { first: 10, step: 2 } },
    cycle: [move("Double or Nothing", null, [word("bet", 10)])],
  },
  // His show is three acts, over and over, and a bottle drunk is this turn's act once more (mechanics/train/foe-words/bottles.ts):
  // so what a bottle costs is another thing each turn. One left is Strength of his for good, which his three small hits have
  // three times. The first is an Eye-Opener, since a card more is not always worth a second hit of his: a good player drank it
  // on 22 of 40 trains, where the Horsepower that came first before was drunk on every one. From turn 2 there are two, so a
  // fight over in three turns has met the choice as well (14 of 40 are). On those trains he costs 15 health in 4.4 turns
  // (2026-12-24), and 29 where she drinks on the Miracle Cure and on no other turn: no one rule answers him. More health of
  // his is dearer and hardly longer: at 230 the first twenty lost 21 in 4.5 turns, for 13 in 4.0.
  medicine_show: {
    name: "Doctor Sulfur", role: "boss", hp: 200, stands: { tall: 1.5, on: "road" },
    data: { at: "alongside", bottles: [["eye_opener"], ["horsepower", "eye_opener"], ["horsepower", "eye_opener"], ["horsepower", "eye_opener", "horsepower"]] },
    cycle: [move("The Strong Man", "club", [hit(9), word("drinks", 1)]), move("The Juggler", "bottle", [hit(2, 3), word("drinks", 1)]), move("The Miracle Cure", null, [word("cure", 16), word("drinks", 1)])],
  },
} as const satisfies FoeRows;
