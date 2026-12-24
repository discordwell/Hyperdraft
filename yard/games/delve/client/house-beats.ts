// What the King's walking house does in the replay (house-moves.ts has its names and times), from what its rule tells
// (mechanics/course/foes/kinghouse.ts): each foot comes down and strikes, a wall that holds one makes the house fall over,
// and a piece of it falls onto her blocks.

import type { FoeSign } from "../mechanics/types.ts";
import type { Beat } from "../../../packages/shell/src/game.ts";
import { HOUSE_HELD, HOUSE_LOSES, HOUSE_MS, HOUSE_STEPS } from "./house-moves.ts";
import { foeFigure } from "./shape.tsx";

/** Of several pieces that fall at once each starts so long after the one before it. */
const NEXT_PIECE = 250;

/** The signs told with one of the house's own steps. */
export const OF_HOUSE: ReadonlySet<string> = new Set(["stomps", "trips", "sheds"]);

/** What it does at `sign`, one of `his`: the signs of the same Work or turn, in order. `stays`: how long the page waits at each where nothing moves. */
export function houseBeats(sign: FoeSign, his: readonly FoeSign[], stays: number | null): readonly Beat[] {
  if (!("block" in sign.on)) return [];
  if (stays !== null) return [{ beat: "hold", ms: stays }];
  const who = foeFigure(sign.foe), n = sign.on.block, i = his.indexOf(sign), next = his[i + 1]?.kind, comesDown = his.slice(0, i).some((s) => s.kind === "stomps");
  switch (sign.kind) {
    case "stomps":
      return [{ beat: "own", move: next === "trips" ? HOUSE_HELD : HOUSE_STEPS, who, n, ms: comesDown ? HOUSE_MS.then : HOUSE_MS.steps }];
    // The shield-bearer's shield holds a foot that has struck nothing.
    case "trips":
      return [...(comesDown ? [] : [{ beat: "own", move: HOUSE_HELD, who, n, ms: HOUSE_MS.steps } as const]), { beat: "hold", ms: HOUSE_MS.trips }];
    case "sheds":
      return [{ beat: "own", move: HOUSE_LOSES, who, n, ms: next === "sheds" ? NEXT_PIECE : HOUSE_MS.loses }];
    default:
      return [];
  }
}
