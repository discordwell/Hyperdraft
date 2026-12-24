// Where each fight of Act 2, the King's Stair, stands (index.ts).
//
// By this stair the King's miners carry away the houses they take down, and all the places show one house on its way (rose.ts):
// whole in the act's first fights, what is left of it on the stair itself, one part of it in each of the others, and its last
// gable cut into blocks at the Mason's. Nobody says it. None of it is in Bad Air's gallery, which leads nowhere.

import type { PlaceArt } from "./index.ts";
import { barge } from "./barge.ts";
import { boarded } from "./boarded.ts";
import { breaking } from "./breaking.ts";
import { crack } from "./crack.ts";
import { crane } from "./crane.ts";
import { flooded } from "./flooded.ts";
import { lamplit } from "./lamplit.ts";
import { masons } from "./masons.ts";
import { moss } from "./moss.ts";
import { ore } from "./ore.ts";
import { raft } from "./raft.ts";
import { road } from "./road.ts";
import { ropes } from "./ropes.ts";
import { scaffold } from "./scaffold.ts";
import { shaft } from "./shaft.ts";
import { shelf } from "./shelf.ts";
import { sluice } from "./sluice.ts";
import { sunk } from "./sunk.ts";
import { throat } from "./throat.ts";

export const STAIR: Readonly<Record<string, PlaceArt>> = {
  delve_fight_8: sunk,
  delve_fight_9: barge,
  delve_fight_10: shaft,
  delve_fight_11: shelf,
  delve_fight_12: crane,
  delve_fight_13: sluice,
  delve_fight_14: masons,
  delve_a2_mid_pack: flooded,
  delve_a2_mid_rope: ropes,
  delve_a2_lamp: lamplit,
  delve_a2_lake: raft,
  delve_a2_moss: moss,
  delve_a2_horn: throat,
  delve_a2_ravine: crack,
  delve_a2_iron: ore,
  delve_a2_scaffold: scaffold,
  delve_a2_foreman: breaking,
  delve_a2_geode: road,
  delve_a2_air: boarded,
};
