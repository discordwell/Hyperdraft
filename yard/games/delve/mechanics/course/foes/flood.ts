// The Lake Eel of The Flooded Stair (2026-12-24, as asked: a room is to ask from turn three on what a standing row of walls does
// not answer by itself). The water stands on the stair, so on Hard its Shock runs under her walls: they are blocks of the
// stretch and meet none of it. A gap or a stone ends the stretch, and her Guard meets what comes. Of 43 recorded fights 30
// cost at most 5 health.

import { SHOCK, eel } from "./eel.ts";
import type { Foe } from "./foe.ts";

export const flood: Foe = {
  ...eel,
  says: (hard) => (hard ? `Its shock runs your row's longest unbroken stretch, ${SHOCK[1]} a block, and goes past your walls.` : eel.says(hard)),
  brief: (hard) => (hard ? "Its shock runs your row's longest unbroken stretch, and goes past your walls." : eel.brief!(hard)),
  wholeKind: true,
  over: (x) => x.hard && x.move === "Shock",
};
