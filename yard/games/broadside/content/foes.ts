// The foes and the groups they come in, as data. The foes are the stand-in fight's; the groups are the run's: an act, a
// rank, and whether the group is mild enough to be an act's first stop.

import type { StandInFoe } from "../rules/stand-in.ts";
import type { Group, Use } from "../rules/types.ts";
import type { AnyUse } from "./verbs.ts";

const fire = (n: number, wide = 1): AnyUse & Use => ({ v: "fire", n, wide });
const brace = (n: number): AnyUse & Use => ({ v: "brace", n });

export const FOES = {
  skiff: { hull: 14, moves: "cross", acts: [[fire(5, 0)], [fire(6)]] },
  cutter: { hull: 26, moves: "close", acts: [[fire(8)], [fire(5), brace(6)]] },
  barge: { hull: 42, moves: "hold", acts: [[brace(6)], [fire(13)]] },
  lancer: { hull: 46, moves: "close", acts: [[fire(6, 2)], [fire(14)], [brace(9)]] },
  hunter: { hull: 46, moves: "close", acts: [[fire(4)], [fire(9, 0)]] },
  gunboat: { hull: 64, moves: "cross", acts: [[fire(4, 2)], [fire(10)]] },
  warden: { hull: 88, moves: "hold", acts: [[brace(12), fire(3, 6)], [fire(12)]] },
  raptor: { hull: 64, moves: "close", acts: [[fire(5)], [fire(3, 6)], [fire(10, 0)]] },
  galleon: { hull: 110, moves: "cross", acts: [[fire(8)], [brace(16), fire(4, 6)]] },
  first: { hull: 125, moves: "close", acts: [[fire(6, 6)], [fire(14)], [brace(14), fire(8)]] },
  second: { hull: 230, moves: "cross", acts: [[fire(5, 6)], [fire(14)], [brace(20), fire(9)]] },
  third: { hull: 350, moves: "hold", acts: [[fire(6, 6)], [fire(16)], [brace(25), fire(8, 6)]] },
} as const satisfies Record<string, StandInFoe>;

type G = Group & { readonly foes: readonly (keyof typeof FOES)[] };

export const GROUPS = {
  pickets: { act: 1, rank: "fight", soft: true, foes: ["skiff", "skiff"] },
  patrol: { act: 1, rank: "fight", foes: ["cutter", "skiff"] },
  barges: { act: 1, rank: "fight", foes: ["barge"] },
  lancers: { act: 1, rank: "hard", foes: ["lancer", "cutter"] },
  wolves: { act: 1, rank: "hard", foes: ["cutter", "cutter", "skiff"] },
  bossOne: { act: 1, rank: "boss", foes: ["first"] },

  scouts: { act: 2, rank: "fight", soft: true, foes: ["hunter", "skiff"] },
  blockade: { act: 2, rank: "fight", foes: ["barge", "hunter"] },
  gunline: { act: 2, rank: "fight", foes: ["gunboat", "cutter"] },
  wardens: { act: 2, rank: "hard", foes: ["warden", "hunter"] },
  pack: { act: 2, rank: "hard", foes: ["hunter", "hunter", "hunter"] },
  bossTwo: { act: 2, rank: "boss", foes: ["second"] },

  outriders: { act: 3, rank: "fight", soft: true, foes: ["raptor", "hunter"] },
  wall: { act: 3, rank: "fight", foes: ["warden", "gunboat"] },
  treasure: { act: 3, rank: "fight", foes: ["galleon", "cutter"] },
  raptors: { act: 3, rank: "hard", foes: ["raptor", "raptor", "gunboat"] },
  flagship: { act: 3, rank: "hard", foes: ["galleon", "warden"] },
  bossThree: { act: 3, rank: "boss", foes: ["third"] },
} as const satisfies Record<string, G>;
