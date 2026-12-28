// Where each fight of Act 3, the King's Country, stands (index.ts). The Country is put together from houses that were taken
// down: each place shows one part of a house, far too many of them, and the last a place kept free. Nobody says it.

import { arch } from "./arch.ts";
import { doors } from "./doors.ts";
import { flues } from "./flues.ts";
import { gallery } from "./gallery.ts";
import { gate } from "./gate.ts";
import { hall } from "./hall.ts";
import { horn } from "./horn.ts";
import type { PlaceArt } from "./index.ts";
import { roofs } from "./roofs.ts";
import { shields } from "./shields.ts";
import { sills } from "./sills.ts";
import { stoves } from "./stoves.ts";
import { street } from "./street.ts";
import { tower } from "./tower.ts";

export const COUNTRY: Readonly<Record<string, PlaceArt>> = {
  delve_fight_15: doors,
  delve_fight_16: sills,
  delve_fight_17: stoves,
  delve_fight_301: arch,
  delve_fight_18: roofs,
  delve_fight_302: horn,
  delve_fight_303: tower,
  delve_fight_304: flues,
  delve_fight_305: gate,
  delve_fight_306: street,
  delve_fight_307: gallery,
  delve_fight_19: shields,
  delve_fight_20: hall,
  // His other two ways (content/act3/ways.ts), in the same hall until each has a place of its own.
  delve_fight_308: hall,
  delve_fight_309: hall,
};
