// Between cases in a real browser (office-and-city.md §1.1, §2 to §4): from the office, the wall map opens the city;
// a district's name opens the district; a station turns up its lead's card with FOLLOW; THE MAP and THE OFFICE go
// back; the same by keys (M, Esc) and by touch; a pin on the map turns up its card too, and FOLLOW goes to the card
// before the case. Each fails on any console error.

import { expect, test } from "@playwright/test";
import type { Observation } from "@yard/core";
import { noir, noirCity } from "@yard/content-noir";
import { frameObs, loadFrame } from "./frames.ts";
import { hooks, shot, watchErrors } from "../../e2e/helpers.ts";

/** A case's district, for the first lead of an office frame with a lead in an open district. */
function firstLead(o: Observation): { readonly lead: string; readonly district: string } | null {
  if (o.screen.view !== "board") return null;
  for (const l of o.screen.leads) {
    const t = noir.content.leads[l.lead]?.target;
    const c = t === undefined ? undefined : t.kind === "case" ? t.case : t.routes[0]!.case;
    const d = c === undefined ? undefined : noirCity.where[c]?.district;
    if (d !== undefined && noirCity.acts[o.run.act].open.includes(d)) return { lead: l.lead, district: d };
  }
  return null;
}

for (const size of [
  { width: 1440, height: 900 },
  { width: 1024, height: 768 },
]) {
  test(`office, map, district, a lead and back, by click and by key, at ${size.width}`, async ({ page }) => {
    const errors = watchErrors(page);
    await page.setViewportSize(size);
    await page.goto("index.html?hooks=1");
    await hooks(page, (y) => y.ready());
    await hooks(page, (y) => y.setSpeed("instant"));
    const f = frameObs(["screen:office"], (o) => firstLead(o) !== null && (o.screen.view === "board" ? o.screen.mustFollow === null : false));
    await loadFrame(page, [f.id]);
    const obs = await hooks(page, (y) => y.observation());
    const want = firstLead(obs)!;
    await expect(page.locator("[data-region=office]")).toBeVisible();
    // The day's passages first: Esc folds them all into the notebook.
    await page.keyboard.press("Escape");
    await expect(page.locator("[data-region=passage]")).toHaveCount(0);
    // The wall map is the way out.
    await page.locator("[data-thing=wall_map]").click();
    await expect(page.locator("[data-region=map]")).toBeVisible();
    await expect(page.locator(`[data-pin="${want.lead}"]`).first()).toBeInViewport();
    await shot(page, "hub-map");
    // A district's name looks into it; its lead stands there as a station.
    await page.locator(`[data-district-name="${want.district}"]`).click();
    await expect(page.locator(`[data-region=district][data-district="${want.district}"]`)).toBeVisible();
    const station = page.locator(`[data-station="${want.lead}"]`).first();
    await expect(station).toBeInViewport();
    await station.click();
    const pop = page.locator(`[data-lead-pop="${want.lead}"]`);
    await expect(pop).toBeVisible();
    await expect(pop.locator("button[data-action-key]").first()).toBeEnabled();
    await shot(page, "hub-district-lead");
    // Back: THE MAP, then THE OFFICE.
    await page.locator("[data-control=back-map]").click();
    await expect(page.locator("[data-region=map]")).toBeVisible();
    await page.locator("[data-control=back-office]").click();
    await expect(page.locator("[data-region=office]")).toBeVisible();
    // By key: M opens the map, Esc goes home; F the case file, Esc home.
    await page.keyboard.press("m");
    await expect(page.locator("[data-region=map]")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("[data-region=office]")).toBeVisible();
    await page.keyboard.press("f");
    await expect(page.locator("[data-region=case-file]")).toBeVisible();
    await page.keyboard.press("Escape");
    await expect(page.locator("[data-region=case-file]")).toHaveCount(0);
    // A pin turns up its card; FOLLOW goes to the card before the case.
    await page.keyboard.press("m");
    await page.locator(`[data-pin="${want.lead}"]`).first().click();
    const follow = page.locator(`[data-lead-pop="${want.lead}"] button[data-action-key]`).first();
    await expect(follow).toBeEnabled();
    await hooks(page, (y) => y.setSpeed("normal"));
    await hooks(page, (y) => y.clock.freeze());
    await follow.click();
    await hooks(page, (y) => y.clock.advance(400));
    await expect(page.locator("[data-region=intro] [data-kicker]")).toBeVisible();
    await shot(page, "hub-case-card");
    await hooks(page, (y) => y.clock.release());
    expect(errors).toEqual([]);
  });
}

test("by touch: a tap on the wall map, a district and a pin", async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: false });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  const f = frameObs(["screen:office"], (o) => firstLead(o) !== null);
  await loadFrame(page, [f.id]);
  const want = firstLead(await hooks(page, (y) => y.observation()))!;
  await page.keyboard.press("Escape");
  await page.locator("[data-thing=wall_map]").tap();
  await expect(page.locator("[data-region=map]")).toBeVisible();
  await page.locator(`[data-district-name="${want.district}"]`).tap();
  await expect(page.locator("[data-region=district]")).toBeVisible();
  await page.locator("[data-control=back-map]").tap();
  await page.locator(`[data-pin="${want.lead}"]`).first().tap();
  await expect(page.locator(`[data-lead-pop="${want.lead}"]`)).toBeVisible();
  expect(errors).toEqual([]);
  await ctx.close();
});
