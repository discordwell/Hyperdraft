// Between cases in a real browser (office-and-city.md §1.1, §2 to §4): from the office, the wall map opens the city;
// a district's name opens the district; a station turns up its lead's card with FOLLOW; THE MAP and THE OFFICE go
// back; the same by keys (M, Esc) and by touch; a pin on the map turns up its card too, and FOLLOW goes straight to the
// fight (BUILD-WORDS W3: no card before a case). The office tells nothing in words (W4): its arrivals are part of the
// room, its things named only under the pointer. Each fails on any console error.

import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import type { ActNo, GameState, Observation } from "@yard/core";
import { contentHash, migrateSave } from "@yard/core";
import { noir, noirCity } from "@yard/content-noir";
import { allFrames, frameObs, loadFrame, officeWithDaysOff as sharedOfficeWithDaysOff } from "./frames.ts";
import { hooks, shot, watchErrors } from "../../e2e/helpers.ts";
import { dayWayOn } from "../../src/run/hub/way-on.ts";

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
    // A day with a choice: on a day with one way on the office's door takes it and no card carries FOLLOW (way-on.ts).
    const f = frameObs(["screen:office"], (o) => firstLead(o) !== null && dayWayOn(o, noir.content) === null);
    await loadFrame(page, [f.id]);
    const obs = await hooks(page, (y) => y.observation());
    const want = firstLead(obs)!;
    await expect(page.locator("[data-region=office]")).toBeVisible();
    // No page of words waits for a click (W4).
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
    // A pin turns up its card; FOLLOW goes straight to the fight, with no card and no name over it (its card named it).
    await page.keyboard.press("m");
    await page.locator(`[data-pin="${want.lead}"]`).first().click();
    const follow = page.locator(`[data-lead-pop="${want.lead}"] button[data-action-key]`).first();
    await expect(follow).toBeEnabled();
    await hooks(page, (y) => y.setSpeed("normal"));
    await hooks(page, (y) => y.clock.freeze());
    await follow.click();
    await hooks(page, (y) => y.clock.advance(400));
    await expect(page.locator("body")).toHaveAttribute("data-screen", "encounter");
    await expect(page.locator("[data-region=intro]")).toHaveCount(0);
    await expect(page.locator("[data-region=case-name]")).toHaveCount(0);
    await shot(page, "hub-follow-fight");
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

// BUILD-WORDS W4 (first-run.new.md 18: "nothing carries a plaque: each thing names itself when the pointer rests on
// it"): the plaques that stood at rest since the hub look's defect 1 show only under the pointer or the keyboard's focus.
test("the office names its things only under the pointer, and by touch the cot asks before it rests, then closes on its picture (look defects 2, 6, 15)", async ({ browser }) => {
  const ctx = await browser.newContext({ viewport: { width: 1024, height: 768 }, hasTouch: true, isMobile: false });
  const page = await ctx.newPage();
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await loadFrame(page, [restAtHome().id]);
  const before = await hooks(page, (y) => y.observation());
  // No plaque at rest.
  for (const thing of ["wall_map", "door", "calendar", "deck", "notebook", "case_file", "cot", "lamp_books"]) {
    const label = page.locator(`[data-thing=${thing}] .hot-label, .hot:has([data-thing=${thing}]) .hot-label`).first();
    expect(Number(await label.evaluate((el) => getComputedStyle(el).opacity)), thing).toBe(0);
  }
  // The wall calendar's pad carries today's number over the act's twelve days, today's marked.
  await expect(page.locator(`[data-pad-day="${before.run.day}"]`)).toHaveCount(1);
  await expect(page.locator("[data-pad-square]")).toHaveCount(12);
  await expect(page.locator(`[data-pad-square="${before.run.day}"]`)).toHaveClass("today");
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
  // Pressed, it rests; the day closes on Augie asleep on the cot with his shoes on, with no words, and a tap goes to
  // the next morning in the office with no walk home (first-run.new.md 96 to 98).
  await page.locator("[data-thing=cot]").tap();
  await ask.locator("button[data-action-key]").tap();
  await hooks(page, (y) => y.settle());
  expect((await hooks(page, (y) => y.observation())).run.day).toBe(before.run.day + 1);
  const close = page.locator("[data-region=close][data-day-off=true]");
  await expect(close).toBeVisible();
  await expect(close.locator("[data-close-picture='dayoff/cot'] [data-asset='dayoff/cot']")).toHaveCount(1);
  await expect(page.locator("[data-region=close-card]")).toHaveCount(0);
  await shot(page, "hub-dayoff-close");
  // With no words and nothing to choose, it goes on to the office by itself after a breath (WORDS.md rule 8; the words
  // build's screen look, 2026-12-09), and a press goes at once.
  await expect(page.locator("[data-region=office]")).toBeVisible({ timeout: 8000 });
  await expect(page.locator("[data-region=walk]")).toHaveCount(0);
  expect(errors).toEqual([]);
  await ctx.close();
});

test("a plaque shows under the pointer, and a shut day off a padlock with why", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await loadFrame(page, [restAtHome().id]);
  await page.locator("[data-thing=wall_map]").hover();
  const label = page.locator("[data-thing=wall_map] .hot-label");
  expect(Number(await label.evaluate((el) => getComputedStyle(el).opacity))).toBe(1);
  await expect(label).toHaveText("THE MAP");
  await page.mouse.move(2, 2);
  // The day after a day off: the cot and the desk lamp dark, each with a padlock, why under the pointer.
  await loadState(page, act1OfficeOnDay9());
  for (const thing of ["cot", "lamp_books"]) {
    const shut = page.locator(`[data-thing=${thing}][data-closed=true]`);
    await expect(shut.locator("[data-padlock]"), thing).toHaveCount(1);
    await expect(shut, thing).not.toContainText("CLOSED");
    await shut.hover();
    await expect(page.locator("[role=tooltip][data-tip-open]"), thing).toContainText("You can't take a day off two days running.");
    await page.mouse.move(2, 2);
  }
  await shot(page, "hub-padlocks");
  expect(errors).toEqual([]);
});

/**
 * An act's office with a day off open: the act's first office frame, on a day no lead must be followed (day 10 at the
 * latest; Act 3's only office frame is day 11, the midpoint's), a lead followed and a day off left. A state made for
 * the test, read as this build's save (an older schema migrated) and carrying this build's content hash: the client's
 * office is what it checks, not the frame's play.
 */
function officeWithDaysOff(act: ActNo): GameState {
  return sharedOfficeWithDaysOff(act);
}

/**
 * Act 1's office on day 9, the morning after a day off, made as `officeWithDaysOff` is: whatever the record keeps, the
 * day's own picture and line (the road kid at the glass), so a spec needs no frame of one day.
 */
function act1OfficeOnDay9(): GameState {
  const s = migrateSave(frameObs(["screen:office", "act:1"], (o) => o.screen.view === "board").save);
  // A day off left, so the padlock's why is yesterday's (the record of 2026-12-10's first Act 1 office has none left).
  return { ...s, contentHash: contentHash(noir.content), run: { ...s.run, day: 9, offDutyLeft: Math.max(1, s.run.offDutyLeft), actLog: { followed: Math.max(1, s.run.actLog.followed), lastOffDuty: 8 } } };
}

/** Opens a state made for a test in the page, as a frame's save is opened. */
async function loadState(page: Page, state: GameState): Promise<void> {
  await page.evaluate((s) => (window as unknown as { __yard: { loadSave(s: unknown): Promise<void> } }).__yard.loadSave(s), state as unknown);
}

// R3 (story v3 10.1): Rest is the cot and Study the desk lamp in the office in every act; the map shows the act's Fence
// and no day-off sign at the morgue, the library or the Athenaeum.
for (const act of [1, 2, 3] as const) {
  test(`in Act ${act} the cot opens Rest and the desk lamp opens Study, at home, and the map signs only the Fence (R3)`, async ({ page }) => {
    const errors = watchErrors(page);
    await page.goto("index.html?hooks=1");
    await hooks(page, (y) => y.ready());
    await hooks(page, (y) => y.setSpeed("instant"));
    await loadState(page, officeWithDaysOff(act));
    expect((await hooks(page, (y) => y.observation())).run.act).toBe(act);
    await page.keyboard.press("Escape");
    await expect(page.locator("[data-region=office]")).toBeVisible();
    // The cot: Rest's look on the office zoomed to the cot, and no one else in it.
    await page.locator("[data-thing=cot]").click();
    const rest = page.locator("[data-region=dayoff-look][data-look=rest]");
    await expect(rest).toBeVisible();
    await expect(rest.locator(`[data-region=rest-look] [data-asset="${noirCity.office.picture}"]`)).toHaveCount(1);
    await expect(rest.locator("[data-asset^='bust/']")).toHaveCount(0);
    // The act's view through the window behind the cot, as the office shows it (regression: a blank pane).
    const view = rest.locator(`[data-rest-window="${act}"] [data-asset="${noirCity.acts[act].office.window}"]`);
    await expect(view).toHaveCount(1);
    const pane = (await view.boundingBox())!;
    expect(pane.width * pane.height, "the window's view is drawn, not a sliver").toBeGreaterThan(10_000);
    await hooks(page, (y) => y.settled());
    await shot(page, `hub-rest-act${act}`);
    await rest.locator("[data-control=look-back]").click();
    await expect(rest).toHaveCount(0);
    // The desk lamp: Study's look over the desk lamp at home.
    await page.locator("[data-thing=lamp_books]").click();
    const study = page.locator("[data-region=dayoff-look][data-look=study]");
    await expect(study).toBeVisible();
    await expect(study.locator("[data-room='duty/study'] [data-asset='duty/study']")).toHaveCount(1);
    await expect(study.locator("[data-card-uid]").first()).toBeVisible();
    await hooks(page, (y) => y.settled());
    await shot(page, `hub-study-act${act}`);
    await study.locator("[data-control=look-back]").click();
    await expect(study).toHaveCount(0);
    // The map: the act's Fence is the one building with a day off's sign.
    await page.keyboard.press("m");
    await expect(page.locator("[data-region=map]")).toBeVisible();
    await expect(page.locator(`[data-building="${noirCity.acts[act].fence}"] [data-dayoff=fence]`)).toHaveCount(1);
    for (const gone of ["morgue", "library", "athenaeum"]) await expect(page.locator(`[data-building="${gone}"]`), gone).toHaveCount(0);
    await expect(page.locator("[data-region=map] [data-dayoff=rest], [data-region=map] [data-dayoff=study]")).toHaveCount(0);
    await hooks(page, (y) => y.settled());
    await shot(page, `hub-map-act${act}`);
    expect(errors).toEqual([]);
  });
}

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

// Seam's ask 5: the record of 2026-12-09 kept no Act 1 office on day 9, so the state is made (act1OfficeOnDay9). BUILD-
// WORDS W4: the day is a picture, the road kid at the glass with a cage in chalk on the frame, and his one line beside
// his face, the only line the office speaks; nothing waits for a click, and the notebook keeps the line.
test("on Act 1's day 9 the road kid speaks at the glass beside his face, the cage on the frame, and the notebook keeps it (look defect 4)", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await loadState(page, act1OfficeOnDay9());
  const line = page.locator("[data-region=at-glass]");
  await expect(line).toBeVisible();
  await expect(line).toHaveAttribute("data-speaker", "bust/road_kid");
  await expect(line.locator("[data-words=story]")).toHaveText("Old Tuesday sent me. The Ragman's men grabbed the girl you're after down at the yards this morning.");
  await expect(line.locator("[data-asset='bust/road_kid']")).toHaveCount(1);
  await expect(page.locator("[data-glass='office/glass/road_kid']")).toHaveCount(1);
  // Regression (Her Mark 4a's look, finding 10): the door showed Tuesday's circle and cross under "a cage".
  await expect(page.locator("[data-prop=chalk_cage]")).toHaveCount(1);
  await expect(page.locator("[data-prop=chalk]")).toHaveCount(0);
  await shot(page, "hub-day9");
  await page.locator("[data-thing=notebook]").click();
  await expect(page.locator("[data-region=drawer-notebook]")).toContainText("Old Tuesday sent me.");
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
  // The shoe repair's boot is the office's sign, with no word on it; "The office" under the pointer (first-run.new.md 15).
  await expect(page.locator("[data-walk-to=office]")).toHaveText("");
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

test("the close card types its speech, then the leads it told, and holds its size while it types (look defect 9)", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("normal"));
  // The first close the record tells that has words to type (a close with none, Down Number Nine's or a day off's,
  // is its picture alone: the record of 2026-12-10 drew such a one first). Every office that tells a case's close, not
  // only the place frames: the record of 2026-12-11 drew three closes, none with words (the water tower's, Down Number
  // Nine's, Stop the Presses').
  const close = page.locator("[data-region=close]");
  let typing = false;
  for (const f of allFrames().filter((x) => x.tags.includes("screen:close") || (x.tags.includes("screen:office") && x.tags.some((t) => t.startsWith("last:"))))) {
    await loadFrame(page, [f.id]);
    await hooks(page, (y) => y.place(["screen:close"]));
    if ((await close.count()) > 0 && (await close.getAttribute("data-typed")) === "typing") {
      typing = true;
      break;
    }
  }
  expect(typing, "a close with words").toBe(true);
  await expect(close).toHaveAttribute("data-typed", "typing");
  const words = page.locator("[data-region=close-card] .words");
  const a = (await words.boundingBox())!;
  await close.click();
  await expect(close).toHaveAttribute("data-typed", "done");
  const b = (await words.boundingBox())!;
  expect(Math.abs(a.width - b.width) + Math.abs(a.height - b.height)).toBeLessThan(1);
  if ((await page.locator("[data-lead-on]").count()) > 0) await expect(page.locator("[data-lead-on]").first()).toHaveAttribute("data-shown", "true");
  // A second click walks home.
  await close.click();
  await expect(page.locator("[data-region=walk], [data-region=office]").first()).toBeVisible();
  expect(errors).toEqual([]);
});

// BUILD-WORDS W4's frames: each kind of arrival drawn in the office (a lead's own picture, else its channel's), with no
// page and no words, and the act's days in pictures. Each state is an office frame made to the day: yesterday a Rest,
// so no close hands the lead on and it comes to the office.
const ARRIVALS: readonly { readonly act: ActNo; readonly lead: string; readonly drawn: string }[] = [
  { act: 1, lead: "a1_9_big_sal", drawn: "[data-prop=sal_card]" },
  { act: 1, lead: "a1_1_wine_cellar", drawn: "[data-ringing=true]" },
  { act: 1, lead: "a1_7_tar_street", drawn: "[data-glass='office/glass/ida']" },
  { act: 1, lead: "a1_7b_the_fire_bell", drawn: "[data-ringing=window] [data-smoke]" },
  { act: 1, lead: "a1_6_ninth_street", drawn: "[data-prop=note]" },
  { act: 1, lead: "a1_6b_the_cigar_box", drawn: "[data-prop=paper]" },
  { act: 1, lead: "a1_3_chalk_on_the_water_tower", drawn: "[data-glass='office/glass/road_kid']" },
  { act: 1, lead: "a1_midpoint_the_jungle_under_the_viaduct", drawn: "[data-glass='office/glass/tuesday']" },
  { act: 1, lead: "a1_10_twelve_dollars_and_a_watch", drawn: "[data-glass='office/glass/cobbler']" },
  { act: 1, lead: "a1_11_the_school_on_cable_street", drawn: "[data-glass='office/glass/kowalczyk']" },
  { act: 1, lead: "street_ragmans_cart_act1", drawn: "[data-prop=tag]" },
  // Her Mark 4b (C4, C6): Nell at the door's glass for the midpoint (a stand-in until office/glass/nell is painted), and
  // Pour Night's note under the door.
  { act: 2, lead: "a2_midpoint_down_number_nine", drawn: "[data-glass='office/glass/nell']" },
  { act: 2, lead: "a2_6_pour_night", drawn: "[data-prop=note]" },
  { act: 3, lead: "a3_4_ashworths_mirrors", drawn: "[data-prop=pawn_ticket]" },
  { act: 3, lead: "street_coal_cellar_act3", drawn: "[data-glass='office/glass/super']" },
  { act: 3, lead: "street_last_car_act3", drawn: "[data-glass='office/glass/motorman']" },
];

function officeOnDay(act: ActNo, day: number, leads: readonly string[]): GameState {
  const s = migrateSave(frameObs(["screen:office", `act:${act}`], (o) => o.screen.view === "board").save);
  const run = { ...s.run, day, leads: leads.map((lead) => ({ lead: lead as GameState["run"]["leads"][number]["lead"], lastDay: Math.min(11, day + 2), soured: false })), offered: leads as GameState["run"]["offered"], actLog: { followed: 2, lastOffDuty: day - 1 } };
  return { ...s, contentHash: contentHash(noir.content), run };
}

test("each kind of arrival is drawn in the office, with no page and no words (W4)", async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  for (const a of ARRIVALS) {
    await loadState(page, officeOnDay(a.act, 5, [a.lead]));
    await expect(page.locator(a.drawn), a.lead).toHaveCount(1);
    await expect(page.locator("[data-region=passage]"), a.lead).toHaveCount(0);
    await expect(page.locator("[data-region=office] [data-words=story]"), a.lead).toHaveCount(0);
    await expect(page.locator(".mini-pin[data-new=true]"), a.lead).not.toHaveCount(0);
    await hooks(page, (y) => y.settled());
    await shot(page, `hub-arrival-${a.lead}`);
  }
  expect(errors).toEqual([]);
});

// The words build's screen look (2026-12-09): the telephone, the face at the glass, the chalk and the note had no hover
// and no press, and nothing tied an arrival to its lead. Each names its lead under the pointer, and a press turns up
// that lead's card on the map. Sal's card and the handbill keep their own press (they open large).
test("an arrival in the office names its lead under the pointer and, pressed, turns up its card on the map", async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  for (const a of ARRIVALS.filter((x) => x.act === 1 && x.lead !== "a1_9_big_sal")) {
    await loadState(page, officeOnDay(a.act, 5, [a.lead]));
    const hot = page.locator(`[data-arrival="${a.lead}"]`);
    await expect(hot, a.lead).toHaveCount(1);
    const title = noir.content.leads[a.lead as keyof typeof noir.content.leads]!.title;
    await expect(hot, a.lead).toHaveAttribute("aria-label", title);
    await hot.click();
    await expect(page.locator("[data-region=map]"), a.lead).toBeVisible();
    await expect(page.locator(`[data-region=map] [data-lead-id="${a.lead}"]`), a.lead).toBeVisible();
  }
  expect(errors).toEqual([]);
});

test("the act's days are pictures in the office: Act 2's toe tag on day 5, glove from day 7 and handbill on day 10, Act 3's lamps on days 2, 5 and 9 (W4)", async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  for (const [act, day, drawn] of [[2, 5, "[data-prop=tag]"], [2, 7, "[data-prop=glove]"], [2, 10, "[data-prop=glove]"], [2, 10, "[data-prop=handbill]"], [3, 2, "[data-window-view='office/window.3']"], [3, 5, "[data-window-view='office/window.3.lamps']"], [3, 9, "[data-landing-lamp]"]] as const) {
    await loadState(page, officeOnDay(act, day, []));
    await expect(page.locator(drawn), `Act ${act} day ${day}`).toHaveCount(1);
    if (act === 3) await expect(page.locator("[data-thing=blotter]")).toHaveCount(0);
    await hooks(page, (y) => y.settled());
    await shot(page, `hub-days-a${act}-d${day}`);
    if (act === 2 && day === 7) {
      // Pointed at, the glove names itself and nothing more.
      await page.locator("[data-thing=glove]").hover();
      const tip = page.locator("[role=tooltip][data-tip-open]");
      await expect(tip).toHaveAttribute("data-tip-open", "A gray glove");
      await expect(tip).toHaveText("A gray glove");
      await page.mouse.move(2, 2);
    }
    if (act === 2 && day === 5) {
      // Her Mark 4b (W11): Doc's toe tag, pointed at, opens large with its words set on it, in pencil, and no title.
      await page.locator("[data-opens=tag]").hover();
      const large = page.locator("[role=tooltip][data-tip-open] [data-prop-large=tag]");
      await expect(large).toHaveCount(1);
      await expect(large.locator("[data-set-words='office/prop/tag@act2-day5']")).toHaveCount(1);
      await expect(large.locator("[data-set-word]").first()).toHaveAttribute("data-ink", "pencil");
      await hooks(page, (y) => y.settled());
      await shot(page, "hub-days-a2-d5-tag-open");
      await page.mouse.move(2, 2);
    }
  }
  // Day 6's toe tag, a street lead's (the tag channel's: Doc's Rye Under the Bread), is blank and opens nothing.
  await loadState(page, officeOnDay(2, 6, ["street_rye_under_the_bread_act2"]));
  await expect(page.locator("[data-prop=tag]")).toHaveCount(1);
  await expect(page.locator("[data-opens=tag]")).toHaveCount(0);
  expect(errors).toEqual([]);
});

// Her Mark 4b (W11): Pour Night's note, in its lead card's corner and, the day it comes, opened large under the pointer
// in the office: a miner's block capitals, legible (act2.pictures.md line 10).
test("Pour Night's note opens large in the office with its words, and stands in its card's corner", async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await loadState(page, officeOnDay(2, 5, ["a2_6_pour_night"]));
  await page.locator("[data-opens=note]").hover();
  const large = page.locator("[role=tooltip][data-tip-open] [data-prop-large=note]");
  await expect(large.locator("[data-set-words='office/prop/note.pour_night@a2_6_pour_night']")).toHaveCount(1);
  await hooks(page, (y) => y.settled());
  await shot(page, "hub-pour-night-note-open");
  await page.mouse.move(2, 2);
  await page.evaluate(() => (window as unknown as { __yard: { place(t: readonly string[]): Promise<void> } }).__yard.place(["screen:file"]));
  await expect(page.locator("[data-lead-id=a2_6_pour_night] [data-corner='office/prop/note.pour_night'] [data-set-words]")).toHaveCount(1);
  await hooks(page, (y) => y.settled());
  await shot(page, "hub-pour-night-card");
  expect(errors).toEqual([]);
});
