// The city between cases (office-and-city.md §3 to §5, the lints of §9.2): every case stands somewhere on the map,
// inside its own district and no other; every act's days off have a place; the contacts name leads the content has.

import { describe, expect, it } from "vitest";
import { DISTRICT_IDS, content, dayOffBuilding, inside, noirCity } from "../src/index.ts";

const cases = Object.values(content.cases);

describe("the city", () => {
  it("places every case in a district, its spot inside that district's outline and no other's", () => {
    const wrong = cases.flatMap((c) => {
      const w = noirCity.where[c.id];
      if (w === undefined) return [`${c.id} has no place on the map`];
      const [x, y] = w.spot;
      const at = DISTRICT_IDS.filter((d) => inside(w.spot, noirCity.districts[d].poly));
      return at.length === 1 && at[0] === w.district ? [] : [`${c.id} at ${x}, ${y} is in ${at.join(" and ") || "no district"}, not ${w.district}`];
    });
    expect(wrong).toEqual([]);
  });

  it("names only cases the content has", () => {
    const ids = new Set(cases.map((c) => c.id as string));
    expect(Object.keys(noirCity.where).filter((k) => !ids.has(k))).toEqual([]);
  });

  it("keeps every pin out of the run bar's and the day strip's bands", () => {
    for (const [id, w] of Object.entries(noirCity.where)) {
      expect(inside(w.spot, noirCity.safe.runBar), id).toBe(false);
      expect(inside(w.spot, noirCity.safe.dayStrip), id).toBe(false);
    }
  });

  // Story v3 10.1 (R3): Rest is the cot and Study the desk lamp, in the office, every act; the Fence stays in the city.
  it("keeps every act's Rest and Study in the office, at the cot and the desk lamp, and its Fence out in the city", () => {
    for (const act of [1, 2, 3] as const) {
      const city = noirCity.acts[act];
      expect([city.rest, city.study], `Act ${act}`).toEqual(["cot", "desk"]);
      expect([dayOffBuilding(act, "rest"), dayOffBuilding(act, "study")], `Act ${act}`).toEqual(["office", "office"]);
      expect(dayOffBuilding(act, "fence"), `Act ${act}'s Fence`).not.toBe("office");
    }
  });

  it("gives contacts only to leads the content has", () => {
    expect(Object.keys(noirCity.contact).filter((k) => !(k in content.leads))).toEqual([]);
  });
});
