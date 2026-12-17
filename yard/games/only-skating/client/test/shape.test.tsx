// The client's contract (shape.tsx) holds its own names: every key it makes reads back, and every name the pack can
// hand the page (a gift, a spot's shape) has its glyph. A unit that renames a key or drops a glyph fails here first.

import { describe, expect, it } from "vitest";
import { game } from "../../content/index.ts";
import type { SpotShape } from "../shape.tsx";
import { ART, END, GIFTS, GLYPHS, HUB, PARTY_FACES, foeOfFigure, FIG, partyOfMark, readEnd, readHub } from "../shape.tsx";

const SPOTS: readonly SpotShape[] = ["stairs", "rail", "ledges", "bowl", "ramp", "gap", "floor"];

describe("the client's contract", () => {
  it("reads back every end of the turn and every act of the gods' offer it makes", () => {
    expect(readEnd(END.land(3))).toEqual({ t: "land", foe: 3 });
    expect(readEnd(END.ride)).toEqual({ t: "ride" });
    expect(readEnd(END.empty)).toEqual({ t: "empty" });
    expect(readEnd("play:3")).toBeNull();
    for (const g of GIFTS) expect(readHub(HUB.take(g))).toEqual({ t: "take", gift: g });
    expect(readHub(HUB.walk)).toEqual({ t: "walk" });
    expect(readHub("mech:debt:take:wings")).toBeNull();
    expect(foeOfFigure(FIG.foe(12))).toBe(12);
    expect(foeOfFigure(FIG.hero)).toBeNull();
  });

  it("has a glyph for every gift and every spot's shape", () => {
    const names = new Set<string>(GLYPHS);
    for (const g of GIFTS) expect(names.has(g), g).toBe(true);
    for (const s of SPOTS) expect(names.has(s), s).toBe(true);
    expect(GLYPHS.length).toBe(names.size);
  });

  // Regression (T7 r1, the architect): the pack had no intro, so the client's intro.ts threw and the build failed. The
  // slice opens on two or three pictured screens (B5.24-intro-pictured), each a picture's key and a line or two.
  it("opens a run on the pack's two or three pictured screens", () => {
    const intro = game.content.intro;
    expect(intro?.screens?.length ?? 0).toBeGreaterThanOrEqual(2);
    expect(intro?.screens?.length ?? 0).toBeLessThanOrEqual(3);
    for (const s of intro?.screens ?? []) {
      expect(s.picture).toMatch(/^panel\//);
      expect(s.lines.length).toBeGreaterThanOrEqual(1);
      expect(s.lines.length).toBeLessThanOrEqual(2);
    }
  });

  it("names the party of every fight's first mark, each with its face", () => {
    for (const c of Object.values(game.content.cases)) {
      const party = partyOfMark(c.marks?.[0]);
      expect(party, `${String(c.id)}: ${c.marks?.[0]}`).not.toBeNull();
    }
    expect(new Set(PARTY_FACES).size).toBe(PARTY_FACES.length);
  });

  it("stands every act's fights on a plate", () => {
    for (const a of game.content.acts) expect(ART.plate(a.act)).toMatch(/^bg\//);
  });
});
