// What stands in the dark water, each choice of it (content/road.ts) by its id and what makes its place on the stage. One
// that is not here keeps its painting (road/skin/pictures/).

import type { Scene } from "./scene.ts";
// Glass Harbour
import { cat } from "./dark-cat.ts";
import { fire } from "./dark-fire.ts";
import { net } from "./dark-net.ts";
import { window } from "./dark-window.ts";
import { gap } from "./gap.ts";
// The Drowned Choir
// Midnight Sound
// A wreck, in any act
import { wreck } from "./dark-wreck.ts";

export const DARKS: Readonly<Record<string, (act: number) => Scene>> = {
  // Glass Harbour
  gap, cat, window, fire, net,

  // The Drowned Choir

  // Midnight Sound

  // A wreck, in any act
  wreck,
};
