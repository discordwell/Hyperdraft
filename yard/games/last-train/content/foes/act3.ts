// The foes of Act 3, Over the Moon, at Hard's numbers (rows.ts).

import type { FoeRows } from "./rows.ts";
import { drag, hit, move, onCar, word } from "./rows.ts";

export const ACT3_FOES = {
  tie_burner: {
    name: "Tie Burner", role: "regular", hp: 200, data: { at: "ahead" },
    cycle: [move("Torch the Ties", "flame", [drag(1), hit(11)], 1), move("Fire Brand", "flame", [hit(19)], 1)],
  },
  outrider: {
    name: "Outrider", role: "regular", hp: 65, data: { at: "alongside" },
    cycle: [move("Ride Down", "gun", [hit(11)], 1), move("Shoot the Coupling", "gun", [onCar(11, "car:rear")], 1)],
  },
  // The two move together.
  coyote: {
    name: "Coyote", role: "regular", hp: 105, data: { at: "aboard" }, apart: 0,
    first: move("Leap Aboard", null, [word("board:rear")], 1),
    cycle: [move("Gnaw the Coupling", "bite", [onCar(13, "car:mine")], 1), move("Bite", "bite", [hit(13)], 1)],
  },
  // In the smoke: what they mean to do is hidden until something hits them.
  drover: {
    name: "The Drovers", role: "elite", hp: 300, data: { at: "alongside", smoke: true },
    cycle: [move("Stampede", "club", [hit(21)], 1), move("Turn the Herd", "club", [drag(1), hit(14)], 1), move("Crack the Whip", "reach", [onCar(25, "car:front")], 1)],
  },
  devil: {
    name: "The Devil Himself", role: "boss", hp: 380, data: { at: "alongside", role: "devil" },
    cycle: [
      move("Ride", "reach", [hit(18)], 1),
      move("Hand on the Brake", "reach", [drag(1), hit(12)], 1),
      move("Reach", "reach", [word("pull"), hit(14)], 1),
      move("Sixty Miles an Hour", "reach", [hit(12, 2)], 1),
    ],
  },
} as const satisfies FoeRows;
