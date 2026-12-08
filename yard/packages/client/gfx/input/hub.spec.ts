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
    // The big type is the lead followed, not only its case's name (look defect 8).
    const title = obs.screen.view === "board" ? obs.screen.leads.find((l) => l.lead === want.lead)!.title : "";
    await expect(page.locator("[data-region=intro] h1")).toHaveAttribute("data-card-title", title);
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

// The hub look's defects (yard/notes/hub-look.md, 2026-12-06), each held where a browser shows it.

/** An office frame in Act 1 whose board offers Rest (the cot at home) and has a lead in an open district. */
const restAtHome = () => frameObs(["screen:office"], (o) => o.run.act === 1 && o.legal.some((l) => l.action.t === "offDuty" && l.action.what === "rest") && firstLead(o) !== null);

test("by touch the office marks every control at rest, and the cot asks before it rests (look defects 1, 2, 6, 15)", async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: false });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await loadFrame(page, [restAtHome().id]);
  const before = await hooks(page, (y) => y.observation());
  await page.keyboard.press("Escape");
  // Every control's plaque shows with no pointer over it.
  for (const thing of ["wall_map", "door", "calendar", "deck", "notebook", "case_file", "cot", "lamp_books"]) {
    const label = page.locator(`[data-thing=${thing}] .hot-label, .hot:has([data-thing=${thing}]) .hot-label`).first();
    await expect(label, thing).toBeVisible();
    expect(Number(await label.evaluate((el) => getComputedStyle(el).opacity)), thing).toBeGreaterThan(0.5);
  }
  // The wall calendar's pad carries today's number.
  await expect(page.locator(`[data-pad-day="${before.run.day}"]`)).toHaveCount(1);
  // A tap on the cot opens Rest's look (the owner, 2026-12-06); nothing is spent until REST is pressed.
  await page.locator("[data-thing=cot]").tap();
  const ask = page.locator("[data-region=dayoff-look][data-look=rest]");
  await expect(ask).toBeVisible();
  expect((await hooks(page, (y) => y.observation())).run.day).toBe(before.run.day);
  await shot(page, "hub-ask-rest");
  // BACK puts it away, the day still unspent; Esc does too.
  await ask.locator("[data-control=look-back]").tap();
  await expect(ask).toHaveCount(0);
  await page.locator("[data-thing=cot]").tap();
  await expect(ask).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(ask).toHaveCount(0);
  await expect(page.locator("[data-region=office]")).toBeVisible();
  expect((await hooks(page, (y) => y.observation())).run.day).toBe(before.run.day);
  // Pressed, it rests.
  await page.locator("[data-thing=cot]").tap();
  await ask.locator("button[data-action-key]").tap();
  await hooks(page, (y) => y.settle());
  expect((await hooks(page, (y) => y.observation())).run.day).toBe(before.run.day + 1);
  expect(errors).toEqual([]);
  await ctx.close();
});

test("the enlarged calendar is a sheet Esc puts away (look defect 6)", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await loadFrame(page, [restAtHome().id]);
  await page.keyboard.press("Escape");
  await page.locator("[data-thing=calendar]").click();
  const sheet = page.locator("[data-region=calendar-big]");
  await expect(sheet).toBeVisible();
  await shot(page, "hub-calendar");
  await page.keyboard.press("Escape");
  await expect(sheet).toHaveCount(0);
  await expect(page.locator("[data-region=office]")).toBeVisible();
  // F then opens the case file over nothing left behind.
  await page.locator("[data-thing=calendar]").click();
  await page.keyboard.press("Escape");
  await page.keyboard.press("f");
  await expect(page.locator("[data-region=case-file]")).toBeVisible();
  await expect(sheet).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("the map's pins carry their hooks in a tooltip, by hover and by long-press (look defect 3)", async ({ browser }) => {
  for (const touch of [false, true]) {
    const ctx = await browser.newContext({ viewport: { width: 1440, height: 900 }, hasTouch: touch, isMobile: false });
    const page = await ctx.newPage();
    const errors = watchErrors(page);
    await page.goto("index.html?hooks=1");
    await hooks(page, (y) => y.ready());
    await hooks(page, (y) => y.setSpeed("instant"));
    await loadFrame(page, [restAtHome().id]);
    const want = firstLead(await hooks(page, (y) => y.observation()))!;
    const seen = await hooks(page, (y) => y.observation());
    const title = seen.screen.view === "board" ? seen.screen.leads.find((l) => l.lead === want.lead)!.title : "";
    await page.keyboard.press("Escape");
    await page.keyboard.press("m");
    const pin = page.locator(`[data-pin="${want.lead}"]`).first();
    if (touch) {
      const b = (await pin.boundingBox())!;
      await page.touchscreen.tap(b.x + b.width / 2, b.y + b.height / 2).catch(() => undefined);
      await page.locator("[data-control=close-lead]").click();
      // A long press: the pointer held down past the press time.
      await pin.dispatchEvent("pointerdown", { pointerType: "touch", isPrimary: true });
      await page.waitForTimeout(600);
      await pin.dispatchEvent("pointerup", { pointerType: "touch", isPrimary: true });
    } else await pin.hover();
    await expect(page.locator("[role=tooltip][data-tip-open]")).toHaveAttribute("data-tip-open", title);
    if (!touch) await shot(page, "hub-pin-tip");
    expect(errors).toEqual([]);
    await ctx.close();
  }
});

test("the notebook keeps the day's passages to read again (look defect 4)", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await loadFrame(page, [frameObs(["screen:office"], (o) => o.run.day === 2 && o.run.act === 1).id]);
  const page1 = page.locator("[data-region=passage] [data-words=story]");
  await expect(page1).toBeVisible();
  const said = (await page1.innerText()).trim().slice(0, 40);
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-region=passage]")).toHaveCount(0);
  await page.locator("[data-thing=notebook]").click();
  await expect(page.locator("[data-region=drawer-notebook]")).toContainText(said);
  await shot(page, "hub-notebook");
  expect(errors).toEqual([]);
});

test("the walk home marks the case it left and the office it reaches (look defect 5)", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("normal"));
  await hooks(page, (y) => y.clock.freeze());
  await loadFrame(page, [restAtHome().id]);
  await hooks(page, (y) => y.place(["screen:walk"]));
  await expect(page.locator("[data-region=walk]")).toBeVisible();
  await expect(page.locator("[data-walk-to=office]")).toBeVisible();
  await expect(page.locator("[data-walk-line]")).toHaveCount(1);
  // The route is drawn in chalk over the map, not the red that vanished on its brick.
  const stroke = await page.locator("[data-walk-line]").evaluate((el) => getComputedStyle(el).stroke);
  const mark = await page.evaluate(() => {
    const s = document.createElement("span");
    s.style.color = "var(--mark)";
    document.body.append(s);
    const c = getComputedStyle(s).color;
    s.remove();
    return c;
  });
  expect(stroke).not.toBe(mark);
  await shot(page, "hub-walk");
  await hooks(page, (y) => y.clock.release());
  expect(errors).toEqual([]);
});

test("the close card types its how, then what was handed on, and holds its size while it types (look defect 9)", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("normal"));
  await loadFrame(page, ["screen:close"]);
  await hooks(page, (y) => y.place(["screen:close"]));
  const close = page.locator("[data-region=close]");
  await expect(close).toHaveAttribute("data-typed", "typing");
  const words = page.locator("[data-region=close-card] .words");
  const a = (await words.boundingBox())!;
  await close.click();
  await expect(close).toHaveAttribute("data-typed", "done");
  const b = (await words.boundingBox())!;
  expect(Math.abs(a.width - b.width) + Math.abs(a.height - b.height)).toBeLessThan(1);
  if ((await page.locator("[data-under]").count()) > 0) await expect(page.locator("[data-under]")).toHaveAttribute("data-under", "true");
  // A second click walks home.
  await close.click();
  await expect(page.locator("[data-region=walk], [data-region=office]").first()).toBeVisible();
  expect(errors).toEqual([]);
});
