// The foes of Act 1, the Low Country, at Hard's numbers (rows.ts).
//
// Each was drawn before its fight could be played, and its "Drawn at" gives those numbers: its health, then its hits in the
// order of its moves. The rows are what players who search their turn were measured at (players/act-fights.ts, on the
// builds of an act this far in): a plain fight 4 to 6 turns and 8 to 14 health, a hard one 5 to 7 and 16 to 20, the boss 7
// and 30. The hard ones and the boss cost half as much again and took 8 turns until 2026-12-23: a run lost in Act 1 was lost
// there, slowly, behind a train still small (players, whole runs on Hard). Nearly every move makes its foe stronger, so that
// sitting a fight out behind Block loses it (test/waiting.test.ts).

import type { FoeRow, FoeRows } from "./rows.ts";
import { block, drag, everyFoe, hit, move, onCar, word } from "./rows.ts";

/**
 * A Brand Hand, who climbs onto one end of the train and goes for the carriage he stands on, and then climbs on there again:
 * climbing on once, he had knocked his own carriage off by turn 2 and the fight asked nothing more. Drawn at 25; 6, 7.
 */
const hand = (climb: string, end: "front" | "rear") =>
  ({
    name: "Brand Hand", role: "regular", hp: 28, data: { at: "aboard" },
    cycle: [move(climb, "fist", [word(`board:${end}`), hit(3)], 1), move("Iron It Out", "flame", [onCar(6, "car:mine")], 1), move("Lend a Hand", "fist", [hit(6)], 1)],
  }) as const satisfies FoeRow;

const JUMP = move("Jump the New One", "fist", [word("board:newest"), hit(4)], 1);
const SPOT_CHECK = move("Spot Check", null, [word("board:front")], 1);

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
    name: "Heeler", role: "regular", hp: 38, data: { at: "alongside" },
    waits: move("Snap", "bite", [hit(10)], 1),
    first: move("Catch Up", null, [], 1),
    cycle: [move("Nip the Heels", "bite", [onCar(10, "car:rear")], 1), move("Snap", "bite", [hit(10)], 1)],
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
    name: "Cow Tipper", role: "regular", hp: 33, data: { at: "aboard" },
    cycle: [move("Lean On It", "fist", [word("board:middle"), hit(3)], 1), move("Push Comes to Shove", "fist", [hit(8)], 1), move("Leave a Tip", "fist", [word("tip"), hit(6)], 1)],
  },
  // Drawn at 58; 5, 3, 9.
  notice_imp: {
    name: "Notice Man", role: "regular", hp: 62, data: { at: "aboard" },
    first: move("Post a Notice", "reach", [word("board:third"), hit(7)]),
    cycle: [move("Bill by the Carriage", "reach", [word("bill", 3), hit(3)], 1), move("Final Notice", "reach", [hit(14)], 2)],
  },
  // As drawn.
  gandy_dancer: {
    name: "Gandy Dancer", role: "regular", hp: 27, data: { at: "ahead" },
    cycle: [move("Cut In", "club", [drag(1), hit(5)]), move("Dip", "club", [hit(9)]), move("Pick Up the Tempo", null, [everyFoe(1), block(5)])],
  },
  // The clowns stand in the way of the rider, and duck together: first, so that they hit on the turn he goes for a carriage.
  // Drawn at 15; 3, the hit first.
  rodeo_clown: {
    name: "Rodeo Clown", role: "regular", hp: 15, data: { at: "alongside", inWay: true }, apart: 0,
    cycle: [move("Barrel of Laughs", null, [block(6)]), move("Slapstick", "club", [hit(4)])],
  },
  // Drawn at 36; 8, 10.
  bronc_rider: {
    name: "Bronc Rider", role: "regular", hp: 42, data: { at: "alongside" },
    cycle: [move("Eight Seconds", "club", [hit(12)], 2), move("Break the Wild One", "club", [onCar(10, "car:hardest")], 1)],
  },
  // He climbs back onto the front carriage each time round, so what stands there matters all fight. Drawn at 100, climbing on
  // once; 13, 15.
  brand_inspector: {
    name: "The Brand Inspector", role: "elite", hp: 100, data: { at: "aboard" },
    first: SPOT_CHECK,
    cycle: [move("Hot Iron", "flame", [hit(19)], 1), move("Brand the Carriage", "flame", [onCar(15, "car:mine")], 1), SPOT_CHECK],
  },
  // One Fence Rider beside him at a time: with one there his whistle is a hit. The one he calls falls to a hit or two: with a
  // whole Rider's health each, they were most of the fight. Drawn at 86; 8, 11 on each end, 14 and 6.
  ramrod: {
    name: "The Ramrod", role: "elite", hp: 80, data: { at: "alongside", calls: { foe: "fence_rider", hp: 12 } },
    cycle: [move("Sit Up Straight", "club", [block(5), hit(11)], 1), move("Both Ends of the Rod", "reach", [onCar(12, "car:front"), onCar(12, "car:rear")], 1), move("Whistle Up a Hand", "reach", [word("call", 12), hit(7)], 1)],
  },
  // Its big one comes every third turn, to the timetable, and is most of what it does: under 108 health it falls before the second
  // one, and there is nothing to hold Block for (test/foes/act1.test.ts). Drawn at 96; 6, 8, 22. The big one was 25 until
  // 2026-12-23: the fight still took 25 health in 8 turns (players, whole runs on Hard), more than the other two hard ones.
  milk_train: {
    name: "The Milk Train", role: "elite", hp: 108, data: { at: "ahead" },
    cycle: [move("Clear the Crossing", "club", [drag(1), hit(6)]), move("Skim", "club", [hit(7), block(6)]), move("Express Delivery", "water", [hit(22)], 1)],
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
  spare: { name: "The Spare", role: "boss", hp: 60, data: { at: "alongside" }, cycle: [{ name: "Lean On It", how: "fist", does: [{ hit: 6 }] }, { name: "Get Up Steam", does: [{ block: 5 }] }], stands: { tall: 1.3, on: "water" } },
} as const satisfies FoeRows;
