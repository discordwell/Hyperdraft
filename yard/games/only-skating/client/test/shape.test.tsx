// The client's contract (shape.tsx) holds its own names: every key it makes reads back, and every name the pack can
// hand the page (a kind of trick, a god's mark, a spot's shape) has its glyph. A unit that renames a key or drops a
// glyph fails here first.

import { describe, expect, it } from "vitest";
import { game } from "../../content/index.ts";
import { BLESSINGS_OF } from "../../mechanics/types.ts";
import type { SpotShape } from "../shape.tsx";
import { ART, END, GLYPHS, HUB, KINDS, PARTY_FACES, foeOfFigure, FIG, godGlyph, kindGlyph, partyOfMark, readEnd, readHub, ultimatesOn } from "../shape.tsx";

const SPOTS: readonly SpotShape[] = ["stairs", "rail", "ledges", "bowl", "ramp", "gap", "floor"];

describe("the client's contract", () => {
  it("reads back every end of the turn and every act of the gods' offer it makes", () => {
    expect(readEnd(END.land(3))).toEqual({ t: "land", foe: 3 });
    expect(readEnd(END.ride)).toEqual({ t: "ride" });
    expect(readEnd(END.skate(7))).toEqual({ t: "skate", foe: 7 });
    expect(readEnd("endTurn:")).toBeNull();
    expect(readEnd("play:3")).toBeNull();
    for (const id of [...BLESSINGS_OF.session, ...BLESSINGS_OF.codex]) expect(readHub(HUB.take(id))).toEqual({ t: "take", id });
    expect(readHub(HUB.walk)).toEqual({ t: "walk" });
    // Another act of theirs (handing back at a Rest) is theirs, drawn by the hub's own words; no other key is.
    expect(readHub("mech:debt:back:1")).toEqual({ t: "other" });
    expect(readHub("mech:debt:take:speed")).toEqual({ t: "other" });
    expect(readHub("mech:line:x")).toBeNull();
    expect(foeOfFigure(FIG.foe(12))).toBe(12);
    expect(foeOfFigure(FIG.hero)).toBeNull();
  });

  it("has a glyph for every kind of trick, every god's mark and every spot's shape", () => {
    const names = new Set<string>(GLYPHS);
    for (const k of KINDS) expect(names.has(kindGlyph(k)), k).toBe(true);
    for (const k of KINDS) expect(names.has(godGlyph(k)), `the god of ${k}`).toBe(true);
    expect(names.has(kindGlyph(null))).toBe(true);
    for (const s of SPOTS) expect(names.has(s), s).toBe(true);
    for (const g of ["grip", "closing", "held", "ultimate", "skate", "debt"]) expect(names.has(g), g).toBe(true);
    expect(GLYPHS.length).toBe(names.size);
  });

  // LN509: four of one kind on the bar as she lands is an Ultimate, of each kind that has four.
  it("reads each kind at four or more on a bar as an Ultimate", () => {
    expect(ultimatesOn({ spin: 4, grind: 3, hands: 0, flip: 5 })).toEqual(["spin", "flip"]);
    expect(ultimatesOn({ spin: 3, grind: 3, hands: 3, flip: 3 })).toEqual([]);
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
