// A Cinder thrown out of the ash pan by hand (fling.tsx), as a card of the hand is played.

import { describe, expect, it } from "vitest";
import type { ActionKey, Legal, Rect } from "../../../../packages/shell/src/game.ts";
import type { Place } from "../../../../packages/shell/src/ui/hand/plays.ts";
import { flingPayload } from "../../mechanics/train/fling.ts";
import { TRAIN } from "../../mechanics/types.ts";
import { dropLump, lumpKey, lumpOf, lumpUnder } from "../fling.tsx";
import { gestures } from "../gestures.tsx";
import type { LtObs, Shape } from "../shape.tsx";
import { DROP, SEL } from "../shape.tsx";

const flings = (...foes: readonly number[]): readonly Legal<Shape>[] => foes.map((f) => ({ key: `mech:${TRAIN}:${flingPayload(f)}` as ActionKey, action: { t: "inner", action: { t: "mech", id: TRAIN, payload: flingPayload(f) } } }) as unknown as Legal<Shape>);
const PLACES: readonly Place[] = [
  { name: DROP.flatcar(1), says: "carriage 1", exact: true, rect: { x: 300, y: 100, w: 100, h: 100 } },
  { name: DROP.foe(1), says: "Gull", rect: { x: 300, y: 300, w: 100, h: 100 } },
  { name: DROP.foe(2), says: "Rook", rect: { x: 500, y: 300, w: 100, h: 100 } },
];
const [PAN, HAND, GROUND]: readonly Rect[] = [{ x: 10, y: 350, w: 60, h: 50 }, { x: 0, y: 500, w: 800, h: 100 }, { x: 0, y: 50, w: 800, h: 440 }];
const goes = (foes: readonly number[], x: number, y: number) => {
  const lump = lumpOf(flings(...foes), PLACES);
  return dropLump(lump, lumpUnder(lump, PAN!, HAND!, GROUND!, x, y), false);
};

describe("a Cinder taken out of the ash pan", () => {
  it("is thrown at the foe it is let go on, goes back over the pan and the hand, and with one foe is thrown from anywhere on the ground", () => {
    expect(goes([1, 2], 350, 350)).toEqual({ t: "play", key: flings(1)[0]!.key });
    expect(goes([1, 2], 550, 350)).toEqual({ t: "play", key: flings(2)[0]!.key });
    for (const [x, y] of [[40, 370], [400, 550]] as const) for (const foes of [[1], [1, 2]]) expect(goes(foes, x, y)).toEqual({ t: "back" });
    // Over a carriage is over the ground: with two to choose from it stays up, and waits for a press on one.
    expect(goes([1, 2], 350, 150)).toEqual({ t: "up", marked: [] });
    expect(goes([1], 350, 150)).toEqual({ t: "play", key: flings(1)[0]!.key });
  });

  it("shows the turn a release would leave, by the act it would make", () => {
    const lump = lumpOf(flings(1, 2), PLACES);
    expect([lumpKey(lump, DROP.foe(2), true), lumpKey(lump, DROP.foe(1), false), lumpKey(lump, null, false)]).toEqual([flings(2)[0]!.key, flings(1)[0]!.key, null]);
    expect(lumpOf([], PLACES).spots).toEqual([]);
  });

  it("is dragged from the pan onto the foe, by the gesture table", () => {
    expect(gestures(flings(2)[0]!, {} as LtObs)).toEqual({ kind: "drag", from: SEL.control("ash-pan"), to: SEL.drop(DROP.foe(2)) });
  });
});
