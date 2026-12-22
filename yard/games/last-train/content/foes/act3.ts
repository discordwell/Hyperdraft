// The foes of Act 3, Over the Moon, at Hard's numbers (rows.ts).

import type { FoeRows } from "./rows.ts";
import { drag, hit, move, onCar, word } from "./rows.ts";

export const ACT3_FOES = {
  tie_burner: {
    name: "Tie Burner", role: "regular", hp: 140, data: { at: "ahead" }, // grown: 200; 11, 19
    cycle: [move("Torch the Ties", "flame", [drag(1), hit(7)], 1), move("Fire Brand", "flame", [hit(10)], 1)],
  },
  outrider: {
    name: "Outrider", role: "regular", hp: 54, data: { at: "alongside" }, // grown: 65; 11, 11
    cycle: [move("Ride Down", "gun", [hit(7)], 1), move("Shoot the Coupling", "gun", [onCar(7, "car:rear")], 1)],
  },
  // The two move together.
  coyote: {
    name: "Coyote", role: "regular", hp: 80, data: { at: "aboard" }, apart: 0, // grown: 105; 13, 13
    first: move("Leap Aboard", null, [word("board:rear")], 1),
    cycle: [move("Gnaw the Coupling", "bite", [onCar(8, "car:mine")], 1), move("Bite", "bite", [hit(8)], 1)],
  },
  // In the smoke: what they mean to do is hidden until something hits them.
  drover: {
    name: "The Drovers", role: "elite", hp: 250, data: { at: "alongside", smoke: true }, // grown: 300; 21, 14, 25
    cycle: [move("Stampede", "club", [hit(16)], 1), move("Turn the Herd", "club", [drag(1), hit(11)], 1), move("Crack the Whip", "reach", [onCar(19, "car:front")], 1)],
  },
  devil: {
    name: "The Devil Himself", role: "boss", hp: 300, data: { at: "alongside", role: "devil" }, // grown: 380; 18, 12, 14, twice 12
    cycle: [
      move("Ride", "reach", [hit(15)], 1),
      move("Hand on the Brake", "reach", [drag(1), hit(10)], 1),
      move("Reach", "reach", [word("pull"), hit(12)], 1),
      move("Sixty Miles an Hour", "reach", [hit(10, 2)], 1),
    ],
  },
} as const satisfies FoeRows;
