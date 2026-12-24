// What stands in the dark water, each choice of it (content/road.ts) by its id and what makes its place on the stage. One
// that is not here keeps its painting (road/skin/pictures/).

import type { Scene } from "./scene.ts";
// Glass Harbour
import { gap } from "./gap.ts";
// The Drowned Choir
// Midnight Sound
import { keeper } from "./keeper.ts";
import { names } from "./names.ts";
import { shark } from "./shark.ts";
import { slack } from "./slack.ts";
import { voice } from "./voice.ts";
import { wake } from "./wake.ts";
// A wreck, in any act

export const DARKS: Readonly<Record<string, (act: number) => Scene>> = {
  // Glass Harbour
  gap,

  // The Drowned Choir

  // Midnight Sound
  shark, keeper, slack, voice, wake, names,

  // A wreck, in any act
};
