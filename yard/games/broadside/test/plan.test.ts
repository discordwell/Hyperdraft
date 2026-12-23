// The page a run is planned from says what the game deals. How near its chances come is counted by hand, since a run takes
// a tenth of a second to deal: `node games/broadside/test/plan.check.ts [runs]`.

import { expect, it } from "vitest";
import { planFaults, usualRoute } from "../../../packages/wiki/src/plan/plan.ts";
import { deal, plan } from "../wiki/plan.ts";
import { html } from "../wiki/build.ts";
import { PAGES } from "../wiki/pages.ts";

it("the plan can be drawn, and names everything a run brings", () => {
  expect(planFaults(plan)).toEqual([]);
  const things = new Set(plan.things.map((t) => t.id));
  const route = usualRoute(plan);
  for (let run = 0; run < 8; run++) {
    const dealt = deal(run, route, (n) => run % n);
    expect(dealt.length).toBe(1 + route.flat().length);
    expect(dealt.flatMap((d) => [...d.free, ...d.sale]).filter((id) => !things.has(id))).toEqual([]);
  }
});

it("every page of the rules has a name and something to say, and leads only to pages that are there", () => {
  const ids = new Set(PAGES.map((p) => p.id));
  expect(ids.size).toBe(PAGES.length);
  for (const p of PAGES) {
    expect(p.title && p.text, p.id).toBeTruthy();
    expect(p.text, p.id).not.toMatch(/undefined|NaN|null/);
    expect(p.links.filter((id) => !ids.has(id)), p.id).toEqual([]);
  }
});

it("whatever is pressed on the page of the rules leads to something that stands there", () => {
  const page = html();
  const there = new Set([...page.matchAll(/ id="([^"]+)"/g)].map(([, id]) => id));
  expect([...page.matchAll(/href="#([^"]+)"/g)].map(([, id]) => id).filter((id) => !there.has(id))).toEqual([]);
});
