// The places the fights of the King's Stair and of the Old Country stand in (skin/places; 2026-12-23, as asked: "A fight
// stands in the place its name tells").

import { describe, expect, it } from "vitest";
import type { CaseId } from "../../../../packages/core/src/index.ts";
import { KING_COMES } from "../../content/act3/ways.ts";
import { game } from "../../content/index.ts";
import { room } from "../skin/land.ts";
import { PLACES } from "../skin/places/index.ts";
import { brink } from "../skin/rooms.ts";
import { GROUND, ramp } from "../skin.tsx";
import { hourAt } from "../table.tsx";

/** A stage on a wide desk, on a small one and on a phone. */
const SIZES = [[417, 98], [288, 88], [422, 75]] as const;
const actOf = (fight: string) => game.content.cases[fight as CaseId]?.act;
const placeOfFight = (fight: string) => (actOf(fight) === 2 ? "salt" : "hall");
const drawn = (fight: string, [w, h]: readonly [number, number]) => { const place = placeOfFight(fight); return room(place, w, h, false, { burning: 3 }, undefined, hourAt(place, undefined, fight as CaseId)); };

describe("the places of the fights", () => {
  it("are each one fight's own, of the acts under the hill", () => {
    // The King's hall is his whichever way he comes (content/act3/ways.ts).
    const others = KING_COMES.slice(1).map((k) => k.fight as string), own = Object.entries(PLACES).filter(([fight]) => !others.includes(fight)).map(([, place]) => place);
    expect(new Set(own).size).toBe(own.length);
    for (const fight of Object.keys(PLACES)) expect(actOf(fight), fight).toBeGreaterThan(1);
  });

  it("are there for every fight of the King's Stair and of the Old Country", () => {
    expect(Object.values(game.content.cases).filter((c) => c.act > 1 && !(c.id in PLACES)).map((c) => c.id)).toEqual([]);
  });

  it.each(Object.keys(PLACES))("%s leaves no cell of a stage empty and looks like no other", (fight) => {
    const place = placeOfFight(fight);
    for (const size of SIZES) {
      const r = drawn(fight, size);
      expect(r.pixels.includes(""), `${size}`).toBe(false);
      expect(r.pixels).not.toEqual(room(place, size[0], size[1], false, { burning: 3 }).pixels);
    }
  });

  it.each(Object.keys(PLACES))("%s keeps the act's stone along the front edge of its floor, where her row lies", (fight) => {
    const place = placeOfFight(fight), [w, h] = [417, 60], lip = new Set(ramp(GROUND[place].lip));
    const [own, plain] = [brink(place, w, h, hourAt(place, undefined, fight as CaseId)), brink(place, w, h)];
    const edge = plain.pixels.flatMap((ink, at) => (lip.has(ink) ? [at] : []));
    expect(edge.length).toBeGreaterThan(w);
    expect(edge.filter((at) => own.pixels[at] !== plain.pixels[at])).toEqual([]);
  });
});
