// What the King's walking house does in the replay (house-moves.ts has its names and times), from what its rule tells
// (mechanics/course/foes/kinghouse.ts): each foot comes down and strikes, or stays up on what holds it; the house falls over
// after the second where either was held; lying, it kicks with one foot and gets up; and a piece of it falls onto her blocks.

import type { FoeSign } from "../mechanics/types.ts";
import type { Beat } from "../../../packages/shell/src/game.ts";
import { HOUSE_HELD, HOUSE_KICKS, HOUSE_KICK_HELD, HOUSE_LOSES, HOUSE_MS, HOUSE_RISES, HOUSE_STEPS, HOUSE_TRIPS } from "./house-moves.ts";
import { foeFigure } from "./shape.tsx";

/** Of several pieces that fall at once each starts so long after the one before it. */
const NEXT_PIECE = 250;

/** How long the page waits on a piece that stands where it fell. */
const STANDS = 180;

/** The signs told with one of the house's own steps. */
export const OF_HOUSE: ReadonlySet<string> = new Set(["stomps", "trips", "falls", "sheds", "kicks", "stands"]);

/** Which foot is free where a step has it fall over: 1, the right one, where only the left was held, and else 0, the left. */
function freeFoot(his: readonly FoeSign[]): 0 | 1 {
  const blocks = (kinds: readonly string[]): readonly number[] => [...new Set(his.flatMap((s) => (kinds.includes(s.kind) && "block" in s.on ? [s.on.block] : [])))];
  const [left, right] = blocks(["stomps", "trips"]), held = blocks(["trips"]);
  return held.includes(left!) && !held.includes(right!) ? 1 : 0;
}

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
      return ["stomps", "kicks"].includes(his[i - 1]?.kind ?? "") ? [] : [foot(HOUSE_HELD)];
    case "falls":
      return [{ beat: "own", move: HOUSE_TRIPS, who, n: freeFoot(his), ms: HOUSE_MS.trips }];
    case "kicks":
      return [{ beat: "own", move: next === "trips" ? HOUSE_KICK_HELD : HOUSE_KICKS, who, ...at, ms: HOUSE_MS.kicks }];
    case "stands":
      return [{ beat: "own", move: HOUSE_RISES, who, ms: HOUSE_MS.rises }];
    // One a card knocked off has fallen in the Work already: now it stands there.
    case "sheds":
      if (sign.by !== undefined) return [{ beat: "hold", ms: STANDS }];
      return [{ beat: "own", move: HOUSE_LOSES, who, ...at, ms: next === "sheds" ? NEXT_PIECE : HOUSE_MS.loses }];
    default:
      return [];
  }
}
