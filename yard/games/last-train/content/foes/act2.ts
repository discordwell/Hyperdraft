// The foes of Act 2, the Steerworks, at Hard's numbers (rows.ts).

import type { FoeRows } from "./rows.ts";
import { drag, hit, move, onCar, word } from "./rows.ts";

export const ACT2_FOES = {
  rail_gang: {
    name: "The Rail Gang", role: "regular", hp: 116, data: { at: "ahead" },
    cycle: [move("Spike the Line", "club", [drag(1), hit(9)]), move("Sledgehammer", "club", [hit(13)], 1)],
  },
  committee_man: {
    name: "Committee Man", role: "regular", hp: 50, data: { at: "alongside" },
    cycle: [move("Move to Strike", "club", [onCar(10, "car:front")], 1), move("Point of Udder", "club", [hit(9)], 1)],
  },
  repo_man: {
    name: "Repossessor", role: "regular", hp: 76, data: { at: "aboard" },
    first: move("Serve Papers", null, [word("board:third")], 1),
    cycle: [move("Tag the Carriage", "hook", [onCar(12, "car:mine")], 1), move("Collect", "fist", [hit(12)], 1)],
  },
  // It sets a carriage alight, the one that hit hardest or the front one, and hits. Two of them make both on turn 1.
  slag_ladle: {
    name: "Slag Ladle", role: "regular", hp: 60, data: { at: "ahead" }, apart: 2,
    cycle: [move("Pour on the Best", "flame", [word("light:hardest"), hit(7)]), move("Splash", "flame", [hit(14)], 1), move("Pour on the Front", "flame", [word("light:front"), hit(9)])],
  },
  // Its move is one word to the train, whose words say both ways: with fewer than two of its models standing it builds the
  // next, else it shells Daisy and the back carriage. A model's health goes by how many were built before it, never by the
  // turn; the train brings a model in at its health.
  company_town: {
    name: "The Company Town", role: "boss", hp: 220, data: { at: "alongside", role: "town", town: { model: "town_model", hp: 23, step: 6, shell: 8 } },
    cycle: [move("Production Line", null, [word("town", 8)])],
  },
  // Its health is the Town's to set as it builds it. The Town's factory carriage, a Model T, with a cow pun; the story's
  // Town still calls each a model. It is `inWay`: a carriage's single hits land on it before the Town.
  town_model: {
    name: "Model T-Bone", role: "regular", hp: 23, data: { at: "ahead", role: "model", inWay: true },
    cycle: [move("Stamp", "club", [hit(6)]), move("Crush the Back Carriage", "club", [onCar(6, "car:rear")])],
  },
} as const satisfies FoeRows;
