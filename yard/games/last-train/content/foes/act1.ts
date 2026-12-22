// The foes of Act 1, the Low Country, at Hard's numbers (rows.ts).

import type { FoeRows } from "./rows.ts";
import { block, drag, hit, move, onCar, word } from "./rows.ts";

export const ACT1_FOES = {
  // The Drag comes on his second move, once there is a train to slow.
  yard_bull: {
    name: "Yard Bull", role: "regular", hp: 58, data: { at: "ahead" },
    cycle: [move("Swing the Lantern", "club", [hit(6)], 1), move("Shut the Gate", "club", [drag(1), hit(5)], 1), move("Bull Rush", "club", [hit(10)], 1)],
  },
  heeler: {
    name: "Heeler", role: "regular", hp: 26, data: { at: "alongside" },
    cycle: [move("Snap", "bite", [hit(6)], 1), move("Nip the Heels", "bite", [onCar(8, "car:rear")], 1)],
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
    name: "The Hangman Express", role: "boss", hp: 140, data: { at: "alongside", role: "hangman" },
    cycle: [move("Full Steam", "club", [hit(9)], 1), move("Stoke Up", "club", [block(9), hit(8)], 1), move("Side Rod", "club", [hit(13)], 1)],
  },
  hook_car: {
    name: "Hook Car", role: "boss", hp: 44, data: { at: "alongside", role: "hook" },
    cycle: [move("Hook the Back Carriage", null, [word("hook")]), move("Swing at the Cab", "hook", [hit(6)])],
  },
} as const satisfies FoeRows;
