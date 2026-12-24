// What the King's walking house does in the replay (house-moves.ts has its names and times), from what its rule tells
// (mechanics/course/foes/kinghouse.ts): each foot comes down and strikes, or stays up on what holds it; the house falls over
// after the second where either was held; and a piece of it falls onto her blocks.

import type { FoeSign } from "../mechanics/types.ts";
import type { Beat } from "../../../packages/shell/src/game.ts";
import { HOUSE_HELD, HOUSE_LOSES, HOUSE_MS, HOUSE_STEPS, HOUSE_TRIPS } from "./house-moves.ts";
import { foeFigure } from "./shape.tsx";

/** Of several pieces that fall at once each starts so long after the one before it. */
const NEXT_PIECE = 250;

/** The signs told with one of the house's own steps. */
export const OF_HOUSE: ReadonlySet<string> = new Set(["stomps", "trips", "falls", "sheds"]);

/** What it does at `sign`, one of `his`: the signs of the same Work or turn, in order. `stays`: how long the page waits at each where nothing moves. */
export function houseBeats(sign: FoeSign, his: readonly FoeSign[], stays: number | null): readonly Beat[] {
  if (stays !== null) return [{ beat: "hold", ms: stays }];
  const who = foeFigure(sign.foe), at = "block" in sign.on ? { n: sign.on.block } : {}, i = his.indexOf(sign), next = his[i + 1]?.kind;
  const foot = (move: string): Beat => ({ beat: "own", move, who, ...at, ms: his.slice(0, i).some((s) => s.kind === "stomps" || s.kind === "trips") ? HOUSE_MS.then : HOUSE_MS.steps });
  switch (sign.kind) {
    case "stomps":
      return [foot(next === "trips" ? HOUSE_HELD : HOUSE_STEPS)];
    // Where a shield holds the foot, that is all that is told of it: it never struck.
    case "trips":
      return his[i - 1]?.kind === "stomps" ? [] : [foot(HOUSE_HELD)];
    case "falls":
      return [{ beat: "own", move: HOUSE_TRIPS, who, ms: HOUSE_MS.trips }];
    case "sheds":
      return [{ beat: "own", move: HOUSE_LOSES, who, ...at, ms: next === "sheds" ? NEXT_PIECE : HOUSE_MS.loses }];
    default:
      return [];
  }
}
