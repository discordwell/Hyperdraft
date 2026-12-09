// The city between cases (office-and-city.md §3 to §5, the lints of §9.2): every case stands somewhere on the map,
// inside its own district and no other; every act's days off have a place; the contacts name leads the content has.

import { describe, expect, it } from "vitest";
import type { ActNo } from "@yard/core";
import { DISTRICT_IDS, content, dayOffBuilding, inside, noirCity } from "../src/index.ts";

const cases = Object.values(content.cases);

describe("the city", () => {
  it("places every case in a district, its spot inside that district's outline and no other's", () => {
    for (const c of cases) {
      const w = noirCity.where[c.id];
      expect(w, `${c.id} has no place on the map`).toBeDefined();
      const own = noirCity.districts[w!.district].poly;
      expect(inside(w!.spot, own), `${c.id}'s spot is outside ${w!.district}`).toBe(true);
      for (const d of DISTRICT_IDS) if (d !== w!.district) expect(inside(w!.spot, noirCity.districts[d].poly), `${c.id}'s spot is also inside ${d}`).toBe(false);
    }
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

  it("stands each act's cases in a district open that act, or in an open corner of one", () => {
    for (const c of cases) {
      const a = noirCity.acts[c.act as ActNo];
      const w = noirCity.where[c.id]!;
      const open = a.open.includes(w.district) || a.partial.some((p) => p.district === w.district && inside(w.spot, p.poly));
      expect(open, `${c.id} (Act ${c.act}) stands in ${w.district}, closed that act`).toBe(true);
    }
  });

  it("gives every day off of every act a building in an open district", () => {
    for (const act of [1, 2, 3] as const)
      for (const off of ["rest", "study", "fence"] as const) {
        const b = noirCity.buildings[dayOffBuilding(act, off)];
        expect(noirCity.acts[act].open.includes(b.district), `Act ${act} ${off} at ${b.name}`).toBe(true);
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
