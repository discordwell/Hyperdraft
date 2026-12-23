// Where each fight of Act 2, the King's Stair, stands (index.ts).
//
// By this stair the King's miners carry away the houses they take down, and all the places show one house on its way (rose.ts):
// whole in the act's first fights, what is left of it on the stair itself, one part of it in each of the others, and its last
// gable cut into blocks at the Mason's. Nobody says it.

import type { PlaceArt } from "./index.ts";
import { moss } from "./moss.ts";
import { shaft } from "./shaft.ts";
import { shelf } from "./shelf.ts";
import { sunk } from "./sunk.ts";

export const STAIR: Readonly<Record<string, PlaceArt>> = {
  delve_fight_8: sunk,
  delve_fight_10: shaft,
  delve_fight_11: shelf,
  delve_a2_moss: moss,
};
