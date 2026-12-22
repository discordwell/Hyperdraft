// The foes of Act 2, the Steerworks, at Hard's numbers (rows.ts).

import type { FoeRows } from "./rows.ts";
import { drag, hit, move, onCar, word } from "./rows.ts";

export const ACT2_FOES = {
  rail_gang: {
    name: "The Rail Gang", role: "regular", hp: 116, data: { at: "ahead" }, // grown: 116; 9, 13
    cycle: [move("Spike the Line", "club", [drag(1), hit(6)]), move("Sledgehammer", "club", [hit(9)], 1)],
  },
  committee_man: {
    name: "Committee Man", role: "regular", hp: 39, data: { at: "alongside" }, // grown: 50; 10, 9
    cycle: [move("Move to Strike", "club", [onCar(8, "car:front")], 1), move("Point of Udder", "club", [hit(7)], 1)],
  },
  repo_man: {
    name: "Repossessor", role: "regular", hp: 59, data: { at: "aboard" }, // grown: 76; 12, 12
    first: move("Serve Papers", null, [word("board:third")], 1),
    cycle: [move("Tag the Carriage", "hook", [onCar(9, "car:mine")], 1), move("Collect", "fist", [hit(9)], 1)],
  },
  // It sets a carriage alight, the one that hit hardest or the front one, and hits. Two of them make both on turn 1.
  slag_ladle: {
    name: "Slag Ladle", role: "regular", hp: 60, data: { at: "ahead" }, apart: 2,
    cycle: [move("Pour on the Best", "flame", [word("light:hardest"), hit(7)]), move("Splash", "flame", [hit(14)], 1), move("Pour on the Front", "flame", [word("light:front"), hit(9)])],
  },
  // Its move is one word to the train, whose words say both ways: with fewer than two of its models standing it builds the
  // next out of its own health, else it shells Daisy and the back carriage (mechanics/train/foe-words/first.ts
  // `townBuilds`), so its health is the length of its fight. A model's health goes by how many were built before it, never
  // by the turn; the train brings a model in at its health and gives it no Strength. The Town has none of its own, as its
  // one word says the number it shells for.
  // grown: 220, and models of 23 and 6 more each, that cost it nothing and hit for 6, 6.
  company_town: {
    name: "The Company Town", role: "boss", hp: 300, data: { at: "alongside", role: "town", town: { model: "town_model", hp: 23, step: 10, shell: 8 } },
    cycle: [move("Production Line", null, [word("town", 8)])],
  },
  // Its health is the Town's to set as it builds it. The Town's factory carriage, a Model T, with a cow pun; the story's
  // Town still calls each a model. It is `inWay`: a carriage's single hits land on it before the Town. It grows while it
  // stands.
  town_model: {
    name: "Model T-Bone", role: "regular", hp: 23, data: { at: "ahead", role: "model", inWay: true },
    cycle: [move("Stamp", "club", [hit(8)], 2), move("Crush the Back Carriage", "club", [onCar(8, "car:rear")], 2)],
  },
} as const satisfies FoeRows;
