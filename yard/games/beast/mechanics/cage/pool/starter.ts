// The starter's four kinds (synthesis 5.0: unchanged): P-rules's cards (A3 r1's contract, 2026-12-17; the run's
// results/A3/r1/p1/contract.md). The part writes here every card content/pool/skeleton.ts gives this file, at the shape
// it names (group, route, role, rarity, kind, each face's operations in order), with its numbers from the synthesis
// (results/A3/r1/p0/synthesis.md, as its fixer amended them). The probe's kinds below came from cards.ts unchanged, each
// with its comments; cards.ts joins this file's kinds into the pack's in the probe's order, then the pool's.

import type { Kind } from "../kind.ts";
import { block, c, face, up } from "../kind.ts";

export const STARTER_KINDS = {
  surprise: { name: "Surprise!", group: "starter", aimed: true, rarity: "starter", base: face(1, c("scare", 5)), upgraded: face(1, c("scare", up(5))) },
  put_up_bars: { name: "Put Up Bars", group: "starter", aimed: false, kept: true, rarity: "starter", base: face(0, c("bars", 6)), upgraded: face(0, c("bars", up(6))) },
  // 2026-12-21 (LN722, LN743): the owner: "the 'calm creatures in cage' as part of the initial defends may be a bit strong;
  // maybe it should be a weaker calming", and "so if you want to do the 'big damage and calm' you have to actually find
  // the calming cards". Each thing keeps half its panic (`calm`'s share), where the found calms take it all. A share, not a
  // cap: an overshoot of 1 to 4 is mostly gone and a big one is not. Duck+ keeps half too, its upgrade the Block: a whole
  // calm there would come back at a run's first study.
  duck: { name: "Duck", group: "starter", aimed: false, kept: true, rarity: "starter", base: face(0, block(5), c("calm", 50)), upgraded: face(0, block(up(5)), c("calm", 50)) },
  // T5 r9 (looker-rules finding 2; LN297, LN139): its Loud is under the big line, its Fright on what is loose as it was
  // (2 and Loud 2, where it was Loud 4). At Loud 4 the kept card was the starter's one big card, so Party Popper drew from
  // it on half the turns and the Volume's readers paid for it, a count every deck holds (bare, Popper over The Old
  // Padlock +9.0 points of runs won; ignoring Hello, -10.5). As Loud 2 alone it took a quarter of the starter's Fright and
  // cost every opening 5 to 26 points of runs won. Its better face, louder by two, is big: Ruth's page makes it the Volume's.
  hello: { name: "Hello, Everybody!", group: "starter", aimed: false, kept: true, rarity: "starter", base: face(2, c("scareLoose", 2)), upgraded: face(2, c("scareLoose", 2), c("scareByLoose", 1)) },
} as const satisfies Record<string, Kind>;
