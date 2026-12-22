// The foes of Act 1, the Low Country, at Hard's numbers (rows.ts).

import type { FoeRows } from "./rows.ts";
import { block, drag, hit, move, onCar, word } from "./rows.ts";

export const ACT1_FOES = {
  // The Drag comes on his second move, once there is a train to slow.
  yard_bull: {
    name: "Yard Bull", role: "regular", hp: 58, data: { at: "ahead" },
    cycle: [move("Swing the Lantern", "club", [hit(6)], 1), move("Shut the Gate", "club", [drag(1), hit(5)], 1), move("Bull Rush", "club", [hit(10)], 1)],
  },
  // The first fight a run meets, so it gives a train time to stand. Each dog bites nothing on the move it catches up, one on
  // turn 1 and the other on turn 2, and the back carriage is first bitten as turn 2 ends: a card laid on turn 1 has worked
  // three times by then, and there is a turn to put another behind it. After that one of them goes for Daisy and one for
  // the back every turn. Regression: a dog bit the back carriage on turn 1, so whatever was laid was gone at once, and the
  // best way to play the fight was to throw it a card a turn and have no train (players/opening.ts measures it).
  heeler: {
    name: "Heeler", role: "regular", hp: 34, data: { at: "alongside" },
    waits: move("Snap", "bite", [hit(7)], 1),
    first: move("Catch Up", null, [], 1),
    cycle: [move("Nip the Heels", "bite", [onCar(8, "car:rear")], 1), move("Snap", "bite", [hit(7)], 1)],
  },
  rustler: {
    name: "Rustler", role: "regular", hp: 30, data: { at: "aboard" },
    waits: move("Ride In Close", "fist", [hit(6)]),
    first: move("Climb On at the Back", null, [word("board:rear")], 1),
    cycle: [move("Pry the Coupling", "knife", [onCar(8, "car:mine")], 1), move("Rough Up", "fist", [hit(8)], 1)],
  },
  brand_inspector: {
    name: "The Brand Inspector", role: "elite", hp: 100, data: { at: "aboard" },
    first: move("Spot Check", null, [word("board:front")], 1),
    cycle: [move("Hot Iron", "flame", [hit(13)], 1), move("Brand the Carriage", "flame", [onCar(15, "car:mine")], 1)],
  },
  // It hits harder for each card its hook holds, through the train (`hangmanStep` Strength a card).
  hangman: {
    name: "The Hangman Express", role: "boss", hp: 110, data: { at: "alongside", role: "hangman" }, // grown: 140
    cycle: [move("Full Steam", "club", [hit(9)], 1), move("Stoke Up", "club", [block(9), hit(8)], 1), move("Side Rod", "club", [hit(13)], 1)],
  },
  hook_car: {
    name: "Hook Car", role: "boss", hp: 44, data: { at: "alongside", role: "hook" },
    cycle: [move("Hook the Back Carriage", null, [word("hook")]), move("Swing at the Cab", "hook", [hit(6)])],
  },
} as const satisfies FoeRows;
