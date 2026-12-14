// The line's fight state made and emptied (unit line-turn): `init` (2.6: Hold, spin and the line end with the fight,
// so every fight starts empty; the spot is the case's; Grip's Hold is on the first line), and the empty line after a
// landing or a bail (a new line starts with Grip's Hold and Slate Grip Tape's).

import type { EncSim } from "../../../../packages/core/src/index.ts";
import { changeStacks, relicId } from "../../../../packages/core/src/index.ts";
import { STATUS } from "../../content/keys.ts";
import { giftSizes, giftWorks } from "../state.ts";
import type { LineState, SpotShape } from "../types.ts";
import { SPOT_KIND } from "../types.ts";
import { caseLineOf } from "./data.ts";

/** Section 8: Slate Grip Tape, "every new line starts with 1 Hold". */
const SLATE_GRIP_HOLD = 1;
const SLATE_GRIP_TAPE = relicId("slate_grip_tape");
/** The spot of a fight whose case names none (the check names it): a floor, the plainest ground. */
const NO_SPOT: SpotShape = "floor";

/** The Hold a new line starts with: Grip's while it works (2.5), and Slate Grip Tape's. */
export function newLineHold(es: EncSim): number {
  const grip = giftWorks(es, "grip") ? giftSizes(es.game).grip.hold : 0;
  const tape = es.run.relics.includes(SLATE_GRIP_TAPE) ? SLATE_GRIP_HOLD : 0;
  return grip + tape;
}

/** The line's state as a fight starts: an empty line at the case's spot, open. */
export function initLine(es: EncSim): LineState {
  const shape = caseLineOf(es.game, es.enc.caseId)?.spot ?? NO_SPOT;
  return {
    tricks: [],
    half: 0,
    windUps: 0,
    ridden: 0,
    hold: newLineHold(es),
    held: 0,
    bails: 0,
    cameThrough: false,
    tricksThisTurn: 0,
    spinsThisTurn: 0,
    tricksLastTurn: 0,
    scouted: false,
    spot: { shape, kind: SPOT_KIND[shape], open: true, ropedBy: null },
    grabbedBy: null,
    roped: false,
    whistled: false,
    sand: 0,
    net: 0,
    seized: [],
    marbleSpent: false,
    landedOn: [],
  };
}

/** Empties the line (after a landing or a bail): no tricks, spin, ridden or Wind Ups; Hold as a new line starts (Grip, Slate Grip Tape); Held 0. Clears the closing-in status on every foe. */
export function freshLine(es: EncSim, s: LineState): void {
  s.tricks = [];
  s.half = 0;
  s.windUps = 0;
  s.ridden = 0;
  s.hold = newLineHold(es);
  s.held = 0;
  for (const e of es.enc.enemies) {
    const n = (e.statuses as Record<string, number>)[STATUS.closing] ?? 0;
    if (n > 0) changeStacks(es, { unit: "enemy", uid: e.uid }, STATUS.closing, -n);
  }
}
