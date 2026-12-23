// Perkin Loy out of a shell and, by UNDO, in it again: the empty one that stood there, and the next that waited behind him, went
// on standing about him, for each was made in his likeness and passed for him (2026-12-23).

import { describe, expect, it } from "vitest";
import type { StageScene } from "../../../../packages/shell/src/game.ts";
import { Company } from "../stage/company.ts";
import { numbered } from "../stage/told.ts";

const at = (foe: string, mood: Readonly<Record<string, number>>): StageScene => {
  const one = { faces: "left", height: 400, weight: "medium", kind: "fighter", dark: false } as const, fight = numbered("3:1:a3_loy");
  return { rect: { x: 0, y: 0, w: 1728, h: 600 }, backdrop: "king-door", acting: null, bandTop: 0, figures: [
    { ...one, id: "player", art: "hero", faces: "right", feet: { x: 400, y: 560 }, mood: { fight, full: 0.5 } },
    { ...one, id: "enemy:1", art: `enemy/${foe}`, feet: { x: 1100, y: 560 }, mood },
  ] } as unknown as StageScene;
};
const shells = (c: Company): number => c.at(1000).looks.filter((l) => (l.who as string).startsWith("husk:")).length;

describe("the shell he left", () => {
  it("is gone from the page once he is in it again", () => {
    const c = new Company();
    c.place(at("loy_open", { stands: numbered("loy_robber"), runsFor: numbered("loy_wallfish"), left: 1 }), 0, false);
    expect(shells(c)).toBe(2);
    c.place(at("loy_robber", {}), 500, false);
    expect(shells(c)).toBe(0);
  });
});
