// Perkin Loy goes for the cast that stands in front of her: it is there until he has reached it, and one that lies behind her stays.

import { describe, expect, it } from "vitest";
import type { Beat, StageScene } from "../../../../packages/shell/src/game.ts";
import { CAST, Company } from "../stage/company.ts";
import { numbered } from "../stage/told.ts";

const at = (casts: Readonly<Record<string, number>>): StageScene => {
  const one = { faces: "left", height: 400, weight: "medium", kind: "fighter", dark: false } as const, fight = numbered("3:1:a3_loy");
  return { rect: { x: 0, y: 0, w: 1728, h: 600 }, backdrop: "king-door", acting: null, bandTop: 0, figures: [
    { ...one, id: "player", art: "hero", faces: "right", feet: { x: 400, y: 560 }, mood: { fight, full: 0.5, moults: 1, ...casts } },
    { ...one, id: "enemy:1", art: "enemy/loy_open", feet: { x: 1100, y: 560 }, mood: {} },
  ] } as unknown as StageScene;
};
/** Which of hers there are before he runs, as he runs, and once he is in it. */
const seen = (casts: Readonly<Record<string, number>>): readonly (string | null)[] => {
  const c = new Company();
  c.place(at(casts), 0, false);
  c.beat({ beat: "own", move: "puts:loy_cast", who: "enemy:1", to: CAST, ms: 860 } as unknown as Beat, 1000, 860);
  return [900, 1200, 1400].map((t) => c.castIs(t));
};

describe("the cast he pulls on", () => {
  it("is the one in front of her, if one stands there", () => {
    expect(seen({ stand: 84 })).toEqual(["stands", "stands", null]);
    expect(seen({ stand: 84, cast: 30 })).toEqual(["both", "both", "lies"]);
  });
  it("is the one that lies there, if none stands", () => {
    expect(seen({ cast: 30 })).toEqual(["lies", "lies", null]);
  });
});
