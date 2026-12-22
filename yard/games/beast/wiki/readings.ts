// When each thing whose own rule puts a move in does so, read from its sentence alone (packages/wiki/src/own.ts
// `Readings`): the wiki's check plays every fight and holds the rule (mechanics/cage/foes `puts`) to these. Each is
// written from the words and the state a player can see, and calls nothing of the rule's. A sentence whose words change
// has no reading until it is read again here.

import type { ReadAt, Readings } from "../../../packages/wiki/src/own.ts";
import type { CageState } from "../mechanics/types.ts";
import { CAGE } from "../mechanics/types.ts";

const cageAt = ({ enc }: ReadAt): CageState => enc.mech![CAGE] as unknown as CageState;

export const READINGS: Readings = {
  // Each before him in the row has made his move by the time he comes to his own, so the cells are those he finds. One
  // who came out of a cell has no gas, and his hover says so (`spent`).
  "While he's loose, his next move burns open the last cell you shut, and he has gas for one.": (at) => {
    const cage = cageAt(at);
    const gas = !at.made.includes("Burn It Open") && cage.foes?.[at.uid]?.spent !== true;
    return !cage.inCage.includes(at.uid) && cage.cells.length > 0 && gas;
  },
  "It sits while anything else is loose, but left alone it gets up and hits 8 three times.": (at) => at.enc.enemies.every((e) => e.uid === at.uid || cageAt(at).inCage.includes(e.uid)),
};
