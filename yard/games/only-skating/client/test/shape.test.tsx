// The client's contract (shape.tsx) holds its own names: every key it makes reads back, and every name the pack can
// hand the page (a kind of trick, a god's mark, a spot's shape) has its glyph. A unit that renames a key or drops a
// glyph fails here first.

import { describe, expect, it } from "vitest";
import { game } from "../../content/index.ts";
import { BLESSINGS_OF } from "../../mechanics/types.ts";
import type { SpotShape } from "../shape.tsx";
import { ART, END, GLYPHS, HUB, KINDS, PARTY_FACES, PLACES, PLATE, SET, TERM, foeOfFigure, FIG, godGlyph, heroArt, heroGodsOf, kindGlyph, partyOfMark, placeOfFight, readEnd, readHub, ultimatesOn } from "../shape.tsx";
import { PARK } from "../../content/park.ts";
import { fight } from "../../content/keys.ts";
import { look } from "../art.tsx";
import { places as lookPlaces } from "../skin/world.ts";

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

  // T7 r5 (the architect, 2026-12-20): the look's places, the sets' levels, Scuff's art with her gods and the terms' ids.
  it("names the look's own places, each with its plate, and stands each fight in one", () => {
    expect([...PLACES].sort()).toEqual([...lookPlaces].sort());
    for (const p of PLACES) expect(PLATE[p]).toMatch(/^bg\/[a-z]+\/[a-z]+$/);
    expect(new Set(Object.values(PLATE)).size).toBe(PLACES.length);
    expect(placeOfFight(1, "a1_orders")).toBe("holy-ground");
    expect(placeOfFight(2, "x")).toBe("no-mans-land");
    expect(placeOfFight(3, "x")).toBe("deep-end");
    expect(placeOfFight(3, PARK)).toBe("last-park");
    for (const a of game.content.acts) expect(Object.values(PLATE)).toContain(ART.plate(a.act));
  });

  // Ask T7-park-place (T7 r5): a caller holds the park's case id as core keys it, dealt in act 3, and the Last Park drew
  // the Deep End's set and plate (look.backdrop, ART.plate).
  it("stands the Last Park's case in the Last Park by the id core deals it under", () => {
    const dealt = String(fight(PARK));
    expect(dealt).not.toBe(PARK);
    expect(game.content.cases[dealt as keyof typeof game.content.cases]).toBeDefined();
    expect(placeOfFight(3, dealt)).toBe("last-park");
    expect(ART.plate(3, dealt)).toBe(PLATE["last-park"]);
    expect(look.backdrop(dealt, 3)).toBe(PLATE["last-park"]);
  });

  it("keeps every set's levels inside the stage, Scuff left of every perch", () => {
    for (const [place, s] of Object.entries(SET)) {
      for (const p of [s.hero, ...s.perches]) {
        expect(p.x, place).toBeGreaterThan(0);
        expect(p.x, place).toBeLessThan(1);
        expect(p.y, place).toBeGreaterThan(0);
        expect(p.y, place).toBeLessThan(1);
        if (p !== s.hero) expect(p.x, place).toBeGreaterThan(s.hero.x);
      }
      expect(s.floor, place).toBeGreaterThan(s.hero.y);
      expect(s.floor, place).toBeLessThan(1);
    }
  });

  it("reads back the gods on Scuff's art key, in the kinds' order", () => {
    expect(heroArt([])).toBe("player");
    expect(heroArt(["hands", "spin"])).toBe("player~spin~hands");
    expect(heroGodsOf(heroArt(["flip", "grind", "hands", "spin"]))).toEqual([...KINDS].filter((k) => ["flip", "grind", "hands", "spin"].includes(k)));
    expect(heroGodsOf("player")).toEqual([]);
    expect(heroGodsOf("hero")).toEqual([]);
    expect(heroGodsOf("enemy/trooper")).toBeNull();
  });

  it("gives each term one id, in the registry's form", () => {
    const ids = [...Object.values(TERM.kind), ...Object.values(TERM.godTrick), ...Object.values(TERM.god), ...(Object.values(TERM) as readonly unknown[]).filter((v): v is string => typeof v === "string")];
    expect(new Set(ids).size).toBe(ids.length);
    for (const id of ids) expect(id).toMatch(/^[a-z][a-z0-9-]*$/);
  });
});
