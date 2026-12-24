// The coach's margin notes (run/hub/Margin.tsx, office-and-city.md §8) stand where they are read: inside the window,
// and only over the place they teach. Regression (tidy, 2026-12-06, from the earlier looks): at 1024 "Spend a card for
// its symbols instead." ran off the right edge and "Days off are earned: close a case first." was clipped; the office's
// "The map is the way out." stayed over Study's and Rest's looks, and the map's notes over the Fence's, since a day
// off's look is drawn over the place it was opened from.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { openDayOff } from "../../e2e/drive.ts";
import { COVERS, KEEP_CLEAR, OFFERED, PRESSES } from "../../src/run/hub/note-place.ts";
import { firstTurnState } from "../../src/shared/hooks/fixtures.ts";
import { hooks, watchErrors } from "../../e2e/helpers.ts";
import { noir } from "@yard/content-noir";
import type { CardId, GameState, KitPiece, LeadId } from "@yard/core";
import { contentHash, initialRun, nobodyCalls, SCHEMA, seed, spendPayload } from "@yard/core";
import { act } from "../../../content-noir/test/verify/helpers.ts";
import { dayWayOn } from "../../src/run/hub/way-on.ts";
import { frameObs, loadFrame, loadState, officeWithDaysOff } from "./frames.ts";

const note = "[data-region=margin-note]";
/** A note the player sees: one is measured, unseen, until its thing has stood (Margin.tsx). */
const SHOWN = `${note}:not([data-comes])`;
/**
 * Whether one comes, within eight seconds of the page's clock, let on in small steps: a fight's notes wait for its showing
 * (BUILD-WORDS W7) and one of them for the next showing, and each stands its six seconds and goes.
 */
async function comes(page: Page): Promise<boolean> {
  for (let i = 0; i < 20; i++) {
    if (await page.locator(SHOWN).waitFor({ timeout: 300 }).then(() => true, () => false)) return true;
    await hooks(page, (y) => y.clock.advance(400));
  }
  return false;
}

test("a fight's spend note stands inside the window at 1024 by 768", async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  // As a run the player continues, with a new profile: every note untaught.
  await loadFrame(page, ["turn-start", "case:wine_cellar"], { save: true });
  await hooks(page, (y) => y.settle());
  await hooks(page, (y) => y.clock.freeze());
  // The first fight's showing comes first (BUILD-WORDS W7), then the notes.
  await hooks(page, (y) => y.clock.advance(6400));
  // Each note before the spend clip's stands its 6 s and goes.
  for (let i = 0; i < 4 && (await page.locator(`${note}[data-note=spend]`).count()) === 0; i++) {
    await expect(page.locator(note)).toHaveCount(1);
    await hooks(page, (y) => y.clock.advance(6100));
  }
  const spend = page.locator(`${note}[data-note=spend]`);
  await expect(spend).toBeVisible();
  const r = (await spend.boundingBox())!;
  expect(r.x, "the note's left edge").toBeGreaterThanOrEqual(0);
  expect(r.x + r.width, "the note's right edge").toBeLessThanOrEqual(1024);
  expect(errors).toEqual([]);
});

test("no note stands over a day off's look: Rest and Study over the office, the Fence over the map", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  // An Act 1 office whose cot can be rested on today (Rest and Study are in the office, the Fence on the map).
  await loadState(page, officeWithDaysOff(1), { save: true });
  await hooks(page, (y) => y.settle());
  await page.keyboard.press("Escape");
  // The office teaches its way out.
  await expect(page.locator(`${note}[data-note=office]`)).toBeVisible();
  for (const off of ["rest", "study"] as const) {
    await openDayOff(page, off);
    await expect(page.locator(note), `a note over ${off}'s look`).toHaveCount(0);
    await page.keyboard.press("Escape");
    await expect(page.locator(`[data-region=dayoff-look]`)).toHaveCount(0);
    await expect(page.locator(`${note}[data-note=office]`), `the office's note back after ${off}'s look`).toBeVisible();
  }
  // On the map a note teaches the pins; the Fence's look covers the map, and no note stands over it.
  await page.locator("[data-thing=wall_map]").click();
  await expect(page.locator("[data-region=map]")).toBeVisible();
  await expect(page.locator(note)).toHaveCount(1);
  await openDayOff(page, "fence");
  await expect(page.locator(note), "a note over the Fence's look").toHaveCount(0);
  expect(errors).toEqual([]);
});

/**
 * Every note shown in turn (each stands its 6 s and goes) stands over none of the screen's own words, faces and numbers
 * (note-place.ts KEEP_CLEAR and COVERS) and off its own thing. Regression (the tidy look, 2026-12-06): "The map is the
 * way out." on the office's caption at 1024 and on the passage's page at 1440, "Each pin is a lead." on another pin,
 * "Spend a card for its symbols instead." on the enemies' HP bars. `full`, for a page as full
 * as a fight on a phone: only what a hand goes to and what is on offer is asked for (PRESSES, OFFERED). Returns the notes that stood, in their order.
 */
async function eachNoteClear(page: Page, where: string, shot: string, full = false): Promise<string[]> {
  const seen: string[] = [];
  for (let i = 0; i < 12 && (await comes(page)); i++) {
    await page.screenshot({ path: new URL(`../../shots/tidy/notes/${shot}-${i}.png`, import.meta.url).pathname });
    const bad = await page.locator(note).evaluate(
      (n, [keep, covers, presses]) => {
        const r = n.getBoundingClientRect();
        const thing = document.querySelector(n.getAttribute("data-note-at")!);
        const cross = (b: DOMRect) => r.left < b.right - 1 && b.left < r.right - 1 && r.top < b.bottom - 1 && b.top < r.bottom - 1;
        const out: string[] = [];
        // A label that waits for the pointer is on no phone (Margin.tsx `shown`).
        const there = (e: Element) => e.closest("[inert]") === null && e.getBoundingClientRect().width > 0 && e.checkVisibility({ checkOpacity: true, checkVisibilityCSS: true });
        for (const e of document.querySelectorAll(`${keep}, ${covers}`)) {
          if (thing !== null && (e.contains(thing) || thing.contains(e))) continue;
          if (!there(e)) continue;
          if (cross(e.getBoundingClientRect())) out.push(`${n.getAttribute("data-note")} over ${e.outerHTML.slice(0, 90)}`);
        }
        // Regression (2026-12-24, on film): "Fill the steps to close the case." lay over Augie's whole head. Only the stage draws him.
        const his = (window as unknown as { __yardStage?: { probe(): { face: { x: number; y: number; w: number; h: number } | null } } }).__yardStage?.probe().face ?? null;
        const canvas = document.querySelector<HTMLElement>("[data-region=backdrop] canvas:not([data-cinema])");
        const stage = canvas?.getBoundingClientRect();
        // The stage counts in the page's own px, and a large window draws the whole page larger.
        const k = stage === undefined ? 1 : stage.width / canvas!.offsetWidth;
        if (his !== null && stage !== undefined && cross(new DOMRect(stage.x + his.x * k, stage.y + his.y * k, his.w * k, his.h * k))) out.push(`${n.getAttribute("data-note")} over Augie's face`);
        if (thing !== null && cross(thing.getBoundingClientRect())) out.push(`${n.getAttribute("data-note")} over its own thing`);
        // Its line ends on the thing it is about, and runs over nothing else a hand goes to.
        const own = [...(thing?.querySelectorAll(".hot-label, [data-pin-tag]") ?? []), ...(thing === null ? [] : [thing.getBoundingClientRect().width === 0 ? thing.closest("button")! : thing])].map((e) => e.getBoundingClientRect());
        const line = document.querySelector<SVGPathElement>(".margin-arrow path")!;
        const at = line.getScreenCTM()!;
        const [x1, y1, x2, y2] = /^M(\S+) (\S+) Q \S+ \S+ (\S+) (\S+)/.exec(line.getAttribute("d")!)!.slice(1).map(Number) as [number, number, number, number];
        const on = (k: number) => new DOMPoint(x1 + (x2 - x1) * k, y1 + (y2 - y1) * k).matrixTransform(at);
        const inside = (p: DOMPoint, b: DOMRect) => p.x >= b.left && p.x <= b.right && p.y >= b.top && p.y <= b.bottom;
        if (thing !== null && !own.some((b) => inside(on(1), b))) out.push(`${n.getAttribute("data-note")}'s line ends beside its thing`);
        for (const e of document.querySelectorAll(presses)) {
          if (thing !== null && (e.contains(thing) || thing.contains(e))) continue;
          if (!there(e)) continue;
          if (Array.from({ length: 50 }, (_, i) => on(i / 50)).some((p) => inside(p, e.getBoundingClientRect()))) out.push(`${n.getAttribute("data-note")}'s line runs over ${e.outerHTML.slice(0, 90)}`);
        }
        return out;
      },
      [full ? `${PRESSES}, ${OFFERED}` : `${KEEP_CLEAR}, ${PRESSES}, ${OFFERED}`, COVERS, `${PRESSES}, ${OFFERED}`] as const,
    );
    expect(bad, `${where}: a note over the screen's own things`).toEqual([]);
    seen.push((await page.locator(note).getAttribute("data-note"))!);
    await hooks(page, (y) => y.clock.advance(6100));
  }
  return seen;
}

/** Loads a state as a run the player continues, and stops the clock with it: on a slow machine the first strip had stood its time before the test looked. */
async function loadStopped(page: Page, state: GameState): Promise<void> {
  await page.evaluate(async (s) => {
    const y = (window as unknown as { __yard: { loadSave(s: unknown, o: unknown): Promise<void>; clock: { freeze(): void } } }).__yard;
    await y.loadSave(s, { save: true });
    y.clock.freeze();
  }, state as unknown);
}

async function fresh(page: Page, size: { readonly width: number; readonly height: number }, id: string): Promise<string[]> {
  const errors = watchErrors(page);
  await page.setViewportSize(size);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  // As a run the player continues, with a new profile: every note untaught.
  await loadFrame(page, [id], { save: true });
  await hooks(page, (y) => y.settle());
  await hooks(page, (y) => y.clock.freeze());
  return errors;
}

// Regression (the hosted phone build, 2026-12-20): on a phone's map "Each pin is a lead. You can follow one a day." covered
// half of THE OFFICE.
const PHONES = [{ width: 844, height: 390 }, { width: 750, height: 340 }];
const DESKS = [{ width: 1024, height: 768 }, { width: 1440, height: 900 }, { width: 1920, height: 1080 }];

for (const size of [...PHONES, ...DESKS]) {
  test(`the office's and the map's notes stand over none of their screen's things at ${size.width} by ${size.height}`, async ({ page }) => {
    // A day the map goes out: on a day with one way on the office's door takes it, and its note waits (way-on.ts).
    const office = frameObs(["screen:office", "act:1"], (o) => o.screen.view === "board" && o.screen.leads.length > 0 && dayWayOn(o, noir.content) === null);
    const errors = await fresh(page, size, office.id);
    await page.keyboard.press("Escape");
    expect(await eachNoteClear(page, "the office", `office-${size.width}`)).not.toEqual([]);
    await page.locator("[data-thing=wall_map]").click();
    await expect(page.locator("[data-region=map]")).toBeVisible();
    expect(await eachNoteClear(page, "the map", `map-${size.width}`)).not.toEqual([]);
    expect(errors).toEqual([]);
  });
}

// Regression (the wiki in the game, 2026-12-22): the popouts mark their things with `data-thing`, the office's name for its
// furniture, and "Instead of a case today, you can rest, study or shop." pointed at the map's closed shop.
test("the note on days off never points at a day off that is closed", async ({ page }) => {
  const office = frameObs(["screen:office", "act:1"], (o) => o.screen.view === "board" && o.screen.leads.length > 0 && !o.legal.some((l) => l.action.t === "offDuty") && dayWayOn(o, noir.content) === null);
  const errors = await fresh(page, DESKS[1]!, office.id);
  await page.keyboard.press("Escape");
  await page.locator("[data-thing=wall_map]").click();
  await expect(page.locator("[data-region=map] [data-dayoff=fence][data-closed=true]")).toBeVisible();
  await expect(page.locator(`${note}[data-note=map]`)).toBeVisible();
  await hooks(page, (y) => y.clock.advance(6100));
  await page.waitForTimeout(300);
  await expect(page.locator(`${note}[data-note=day-off]`)).toHaveCount(0);
  expect(errors).toEqual([]);
});

for (const size of DESKS) {
  test(`a three-enemy fight's notes stand over none of its things at ${size.width} by ${size.height}`, async ({ page }) => {
    test.setTimeout(180_000);
    const errors = watchErrors(page);
    await page.setViewportSize(size);
    await page.goto("index.html?hooks=1");
    await hooks(page, (y) => y.ready());
    await hooks(page, (y) => y.setSpeed("instant"));
    await loadStopped(page, frameObs(["turn-start", "enemies:3"], () => true).save);
    expect(await eachNoteClear(page, "the fight", `fight-${size.width}`)).not.toEqual([]);
    expect(errors).toEqual([]);
  });
}

// The Her Mark 4c look, finding 6: on a fresh profile the office's first note, "Press the map to go out.", pointed at the
// map on a forced day, when the map takes nobody out and the lit door does. It waits for a day the map goes out.
test("on a day with one way on, no note points at the map; the door is lit with the case's name", async ({ page }) => {
  const office = frameObs(["screen:office", "act:1"], (o) => o.screen.view === "board" && dayWayOn(o, noir.content)?.to === "case");
  const errors = await fresh(page, { width: 1440, height: 900 }, office.id);
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-region=office][data-way-on-day=case]")).toBeVisible();
  await expect(page.locator("button.hot-lit [data-way-on]")).toHaveCount(1);
  for (let i = 0; i < 4; i++) {
    await expect(page.locator(`${note}[data-note=office]`)).toHaveCount(0);
    await hooks(page, (y) => y.clock.advance(6100));
  }
  expect(errors).toEqual([]);
});

// Regressions (2026-12-24, a first player's first half hour, on the desk and on a phone): "Press it and it goes first." on
// the step itself, a line through the symbols of another step, a line that ended at the MAP and not at the door's sign.
for (const size of [{ width: 1728, height: 934 }, { width: 844, height: 390 }]) {
  test(`every strip of a fight lies beside its thing, its line on it, at ${size.width} by ${size.height}`, async ({ page }) => {
    test.setTimeout(180_000);
    const errors = watchErrors(page);
    await page.setViewportSize(size);
    const stood = new Set<string>();
    // A case's own rule hangs under its steps through the first turn, and a strip it leaves no place waits for the next.
    const second = (s: GameState) => act(noir, s, { t: "endTurn", payload: spendPayload([], false) }).state;
    const turns = [
      ["somebodys_been_in_her_room", firstTurnState(noir, "somebodys_been_in_her_room")],
      ["mrs_toths_furniture", second(firstTurnState(noir, "mrs_toths_furniture", { day: 3 }))],
      ["taken_for_a_ride", firstTurnState(noir, "taken_for_a_ride", { day: 6 })],
    ] as const;
    for (const [name, state] of turns) {
      await page.goto("index.html?hooks=1");
      await hooks(page, (y) => y.ready());
      await hooks(page, (y) => y.setSpeed("instant"));
      await loadStopped(page, state);
      // The first fight's showing goes before its notes.
      for (let i = 0; i < 16 && (await page.locator(note).count()) === 0; i++) await hooks(page, (y) => y.clock.advance(500));
      for (const n of await eachNoteClear(page, name, `strips-${name}-${size.width}`, size.width < 1000)) stood.add(n);
    }
    expect([...stood].sort()).toEqual(["optional", "spend", "step", "wave"]);
    expect(errors).toEqual([]);
  });
}

/** The last act's fourth day with two pieces in the kit; `calls`: somebody is in the office. */
function lastAct(calls = false): GameState {
  const run = initialRun(noir, { seed: seed(5), difficulty: "regular", forced: {}, hp: noir.content.economy.maxHp, gold: 120, relics: [], flags: [] });
  run.act = 3;
  run.day = 4;
  run.kit = [
    { kind: "book", name: "The Trust's books", picture: "piece/page_one", from: "the_reading_room" as KitPiece["from"], elite: false },
    { kind: "chalk", name: "Tuesday's mark", from: "carried", elite: false },
  ];
  run.leads = ["a3_1_the_man_in_the_rain", "a3_2_the_lamplighters_round"].map((lead) => ({ lead: lead as LeadId, lastDay: 7, soured: false }));
  run.offered = run.leads.map((l) => l.lead);
  run.offDutyLeft = 2;
  run.actLog = { ...run.actLog, followed: 1, lastOffDuty: 0 };
  if (!calls) nobodyCalls(noir, run);
  return { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } };
}

// Regression (an act played, 2026-12-24): his things hang on every page of the last act, and the kit's first note lay for its
// six seconds on the words of a card in Study, on the shopkeeper's face, and on the picture of a morning's caller.
for (const size of [{ width: 1728, height: 934 }, { width: 1024, height: 768 }, { width: 844, height: 390 }]) {
  test(`the kit's note lies on nothing he chooses from, and comes on a page with room for it, at ${size.width} by ${size.height}`, async ({ page }) => {
    test.setTimeout(180_000);
    const errors = watchErrors(page);
    await page.setViewportSize(size);
    const day = lastAct();
    const uncommon = Object.values(noir.content.cards).filter((c) => c.rarity === "uncommon").slice(0, 3);
    const pages: Readonly<Record<string, GameState>> = {
      study: act(noir, day, { t: "offDuty", what: "study" }).state,
      fence: act(noir, day, { t: "offDuty", what: "fence" }).state,
      caller: lastAct(true),
      reward: { ...day, screen: { screen: "reward", queue: [{ choice: "card", options: uncommon.map((c) => ({ card: c.id as CardId, tier: 0 })) }], later: [], followUps: [], bossClosed: false } },
      office: day,
    };
    const stood: Record<string, string[]> = {};
    for (const [name, state] of Object.entries(pages)) {
      await page.goto("index.html?hooks=1");
      await hooks(page, (y) => y.ready());
      await hooks(page, (y) => y.setSpeed("instant"));
      await loadState(page, state, { save: true, taught: ["first-fight"] });
      await hooks(page, (y) => y.settle());
      await hooks(page, (y) => y.clock.freeze());
      stood[name] = await eachNoteClear(page, name, `kit-${name}-${size.width}`, size.width < 1000);
    }
    expect(stood["office"], "the kit's note in the office").toContain("kit");
    expect(errors).toEqual([]);
  });
}
