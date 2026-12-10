// The run screens in a real browser (SPEC §7, read by eye since screen R4):
// the title's save and profile, NEW RUN over a run in progress, the board's
// leads (picture, name, hook, the facts as symbols, the whole text a click
// away) at both sizes, Rest, Study's marked upgrade and stamp, and a lost Hard
// run's Room 9, its row of days and AGAIN. Each fails on any console error.

import { expect, test } from "@playwright/test";
import type { BoardView, RelicId } from "@yard/core";
import { lookOffDuty, observe, relicId } from "@yard/core";
import { leadHooks, noir } from "@yard/content-noir";
import { seamState } from "../../src/shared/hooks/fixtures.ts";
import { closedDayOffice, frameObs, frameWhere, loadFrame, loadState } from "./frames.ts";
import { perform, performLook, waitIdle } from "../../e2e/drive.ts";
import { hooks, leadsCut, shot, watchErrors } from "../../e2e/helpers.ts";

/** Every lead on screen shows its name, hook and facts whole, and its whole text when turned over: none is cut. */
const leadTextsFit = (page: import("@playwright/test").Page): Promise<string[]> => leadsCut(page, "[data-lead-id]", "data-lead-id");

test("the title keeps a save and the profile; NEW RUN says what it replaces", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await hooks(page, (y) => y.ready());
  // NEW RUN is the first choice and the guided cellar the second, the very first launch too (screen R4, 2026-12-05).
  await expect(page.locator("[data-region=title] nav button").nth(0)).toHaveAttribute("data-control", "new-run");
  await expect(page.locator("[data-region=title] nav button").nth(1)).toHaveAttribute("data-control", "guided");
  await expect(page.locator("[data-control=continue]")).toHaveCount(0);
  await hooks(page, (y) => y.setSpeed("instant"));
  await loadFrame(page, ["screen:office"], { save: true });
  const before = await hooks(page, (y) => y.observation());
  await page.reload();
  await hooks(page, (y) => y.ready());
  await expect(page.locator("[data-control=continue]")).toContainText(`day ${before.run.day}`, { ignoreCase: true });
  await page.locator("[data-control=new-run]").click();
  await expect(page.locator("[data-region=replaces]")).toContainText(`day ${before.run.day}`);
  await page.locator("[data-control=back]").click();
  await page.locator("[data-control=continue]").click();
  await expect(page.locator("body")).toHaveAttribute("data-screen", "board");
  expect(await hooks(page, (y) => y.observation())).toEqual(before);
  expect(errors).toEqual([]);
});

for (const size of [
  { width: 1440, height: 900 },
  { width: 1024, height: 768 },
]) {
  test(`the case file shows every lead read by eye, its one speech beside its bringer's face and no back, and Rest heals, at ${size.width}`, async ({ page }) => {
    const errors = watchErrors(page);
    await page.setViewportSize(size);
    await page.goto("index.html?hooks=1");
    await hooks(page, (y) => y.ready());
    await hooks(page, (y) => y.setSpeed("instant"));
    await loadFrame(page, [frameWhere(["screen:office"], (a) => a.t === "offDuty" && a.what === "rest").id]);
    const obs = await hooks(page, (y) => y.observation());
    if (obs.screen.view !== "board") throw new Error("not on the board");
    // The board's lead row is the office's case file (office-and-city.md §6): F opens it.
    await page.keyboard.press("f");
    await expect(page.locator("[data-region=case-file]")).toBeVisible();
    for (const lead of obs.screen.leads) {
      const card = page.locator(`[data-lead-id="${lead.lead}"]`);
      await expect(card.locator(".lead-title")).toContainText(lead.title, { ignoreCase: true });
      // BUILD-WORDS W5: one speech, beside the face of who brought the lead; a card whose title says it has none.
      await expect(card.locator("[data-hook]")).toHaveCount(leadHooks[lead.lead] === undefined ? 0 : 1);
      if (leadHooks[lead.lead] !== undefined) await expect(card.locator(".lead-corner")).toHaveCount(1);
      // The facts are the observation's, as symbols: what it pays and what going cold does.
      await expect(card.locator("[data-pays]")).toHaveAttribute("data-pays", lead.reward);
      for (const p of lead.pays) await expect(card.locator(`[data-pay-gold="${p.gold}"]`)).toHaveCount(1);
      await expect(card.locator("[data-cold]")).toHaveCount(lead.goesCold.cold === "never" ? 0 : 1);
      if (lead.goesCold.cold !== "never") await expect(card.locator("[data-cold]")).toHaveAttribute("data-cold", lead.goesCold.cold);
      await expect(card.locator(".lead-text")).toHaveCount(0);
    }
    expect(await leadTextsFit(page)).toEqual([]);
    await shot(page, "run-board");
    // The card has no back (BUILD-WORDS W5): a click on its picture turns nothing over.
    const first = obs.screen.leads[0]!;
    await page.locator(`[data-lead-id="${first.lead}"] .lead-pics`).click();
    await expect(page.locator("[data-control=lead-face], .lead-text")).toHaveCount(0);
    const rest = obs.legal.find((l) => l.action.t === "offDuty" && l.action.what === "rest")!;
    await perform(page, rest.key, rest.action);
    await waitIdle(page);
    const after = await hooks(page, (y) => y.observation());
    await expect(page.locator("[data-region=run-bar] [data-hp]")).toHaveAttribute("data-hp", String(after.run.hp));
    // The day off's close scene (§11.5's line), then home, where the wall calendar marks the day rested.
    await page.keyboard.press("Escape");
    await expect(page.locator("[data-region=office]")).toBeVisible();
    await page.locator("[data-thing=calendar]").click();
    await expect(page.locator(`.cal-day[data-day='${obs.run.day}'] [data-what=rest]`)).toHaveCount(1);
    expect(errors).toEqual([]);
  });
}

// Regression (2026-12-03): at 1024 a fifth lead was out of reach. The case file sizes its cards to the width, so every
// lead of a full board stands in view.
test("at 1024 a case file of five leads shows every lead", async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  // The wiki's a-full-board example opens on a board of five leads.
  await page.evaluate(() => (window as unknown as { __yard: { load(s: unknown): Promise<void> } }).__yard.load({ example: "a-full-board", at: "start" }));
  await hooks(page, (y) => y.settle());
  const obs = await hooks(page, (y) => y.observation());
  if (obs.screen.view !== "board" || obs.screen.leads.length < 5) throw new Error("no board of five leads");
  await page.locator("[data-thing=case_file]").click();
  for (const l of obs.screen.leads) await expect(page.locator(`[data-lead-id="${l.lead}"] button[data-action-key]`).first()).toBeInViewport();
  expect(await leadTextsFit(page)).toEqual([]);
  await shot(page, "run-board-five");
  expect(errors).toEqual([]);
});

test("Study marks what an upgrade changes on the card, upgrades the card pressed, and stamps it", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  // A board with Study offered, and Study looked at (the owner, 2026-12-06): its first card pressed takes the day off
  // and upgrades it; the stamp marks what this visit upgraded (the journal's), so the visit starts in the page. Study
  // upgrades 1 since tune-economy (2026-12-06); the Forged Library Card makes it 2, so the visit goes on after the first.
  const board = structuredClone(frameWhere(["screen:office"], (a) => a.t === "offDuty" && a.what === "study").save);
  board.run.relics = [...board.run.relics, relicId("forged_library_card")];
  await page.evaluate((s) => (window as unknown as { __yard: { loadSave(s: unknown, o: unknown): Promise<void> } }).__yard.loadSave(s, {}), board as unknown);
  const look = lookOffDuty(noir, board, "study")!;
  await performLook(page, "study", look.legal.find((l) => l.action.t === "upgrade")!.key, look.legal.find((l) => l.action.t === "upgrade")!.action);
  await waitIdle(page);
  const obs = await hooks(page, (y) => y.observation());
  if (obs.screen.view !== "study" || look.screen.view !== "study") throw new Error("not in Study");
  const first = look.screen.upgrades[0]!;
  await expect(page.locator(`[data-region=study] .study-slot[data-done="true"][data-card-uid="${first.uid}"] .plus-stamp`)).toBeVisible();
  await expect(page.locator("[data-region=study] [data-day-mark=taken]")).toBeVisible();
  const up = obs.screen.upgrades[0]!;
  const slot = page.locator(`[data-region=study] .study-slot[data-card-uid="${up.uid}"]`);
  expect(await slot.locator("[data-up=new]").count()).toBeGreaterThan(0);
  expect(await slot.locator("[data-up]").count()).toBeGreaterThan(await slot.locator("[data-up=new]").count());
  const key = obs.legal.find((l) => l.action.t === "upgrade" && l.action.card === up.uid);
  if (key !== undefined) {
    await perform(page, key.key, key.action);
    await waitIdle(page);
  }
  await shot(page, "run-study");
  expect(errors).toEqual([]);
});

// Screen look 5, defect 1 (2026-12-05): the tooltip layer was mounted on the fight alone, so between fights no symbol,
// pip, closed day off or ware ever said its words, though each carried them. Between cases are the office and the map
// now (the hub, 2026-12-06); the map's pins have their own test in hub.spec.ts.
test("between fights a symbol's words open: a hover at 1440, a long press with a finger at 1024", async ({ page }) => {
  const errors = watchErrors(page);
  const tip = page.locator("[role=tooltip][data-tip-open]");
  const press = async (sel: string) => {
    const el = page.locator(sel).first();
    const b = (await el.boundingBox())!;
    await el.dispatchEvent("pointerdown", { pointerType: "touch", isPrimary: true, clientX: b.x + b.width / 2, clientY: b.y + b.height / 2 });
    await page.waitForTimeout(450);
    await el.dispatchEvent("pointerup", { pointerType: "touch", isPrimary: true });
  };
  // The office's frame, its passages folded, then the city map (M).
  const onMap = async (id: string) => {
    await loadFrame(page, [id]);
    await page.keyboard.press("Escape");
    await page.keyboard.press("m");
    await expect(page.locator("[data-region=map]")).toBeVisible();
  };
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  // A lead's pay in the case file, with the mouse (the board's hover, which went with the board in the trunk's merge).
  await loadFrame(page, [frameObs(["screen:office"], (o) => o.screen.view === "board" && o.screen.leads.some((l) => l.pays.length > 0)).id]);
  await page.keyboard.press("f");
  await page.locator("[data-region=leads] [data-pay-gold]").first().hover();
  await expect(tip).toHaveAttribute("data-tip-open", /gold$/);
  await page.mouse.move(2, 2);
  await expect(tip).toHaveCount(0);
  // The days off left on the map, with the mouse.
  await onMap(frameObs(["screen:office"], (o) => o.screen.view === "board" && o.screen.leads.length > 0 && o.legal.some((l) => l.action.t === "offDuty")).id);
  await page.locator("[data-off-duty-left]").hover();
  await expect(tip).toHaveAttribute("data-tip-open", /days? off left$/);
  await page.mouse.move(2, 2);
  await expect(tip).toHaveCount(0);
  // The Fence: a ware the player cannot pay for says how much more it needs.
  await loadFrame(page, [frameObs(["screen:shop"], (o) => o.screen.view === "fence" && o.screen.relics.some((r) => r.price > o.run.gold)).id]);
  await page.locator("[data-region=fence] [data-cannot=true]").first().hover();
  await expect(tip).toContainText(/You need \d+ more/);
  // A closed day off at 1024, with a finger: why it is closed, pinned until the next tap.
  await page.setViewportSize({ width: 1024, height: 768 });
  const closed = closedDayOffice(["screen:office"]);
  await loadState(page, closed);
  await page.keyboard.press("Escape");
  await page.keyboard.press("m");
  await expect(page.locator("[data-region=map]")).toBeVisible();
  // A closed Study or Fence is a button that opens its look; its words ride the button (dayoff.tsx DayOffSign).
  await press("[data-dayoff][data-closed=true] button[data-ask-off]");
  await expect(tip).toHaveAttribute("data-pinned", "true");
  await expect(tip).toContainText((observe(noir, closed).screen as BoardView).offDutyNot!);
  await press("[data-off-duty-left]");
  await expect(tip).toHaveAttribute("data-tip-open", /days? off left$/);
  expect(errors).toEqual([]);
});

// Rule 186 (story-v3 BUILD 5, K2): from Act 1's boss reward to Act 2's first turn, in order: the boss's close typed, the
// closing cutscene, the heal (the HP bar filling), the act card, the opening cutscene, then Act 2's office on day 1,
// its call the first passage and its cold open the one pin. No fight shows before the pin is followed; Rest, Study, the
// map and the door are shut, the cold open first, in their tooltips; the pin opens the case card, then the fight.
test("between acts no fight shows before the office's pin is followed, and day 1's shut places say why", async ({ page }) => {
  const errors = watchErrors(page);
  const tip = page.locator("[role=tooltip][data-tip-open]");
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.load({ seam: { act: 2, hp: 30 } }));
  // The boss's reward as a player answers it: the first boss relic, then no rare.
  for (const t of ["takeRelic", "skipCard"] as const) {
    const o = await hooks(page, (y) => y.observation());
    const l = o.legal.find((x) => x.action.t === t)!;
    await perform(page, l.key, l.action);
  }
  const seen: string[] = [];
  for (let i = 0; i < 30; i++) {
    const phase = await page.locator("body").getAttribute("data-seam");
    if (phase === null || phase === "office") break;
    if (seen.at(-1) !== phase) seen.push(phase);
    await expect(page.locator("body"), `no fight under the ${phase}`).not.toHaveAttribute("data-screen", "encounter");
    await expect(page.locator("[data-region=intro]")).toHaveCount(0);
    if (phase === "heal") {
      await expect(page.locator("[data-heal-bar]")).toBeVisible();
      await shot(page, "seam-heal");
    }
    if (phase === "act") {
      await expect(page.locator("[data-region=act-card] h1")).toHaveText("BLACK WATER");
      await expect(page.locator("[data-region=act-card] blockquote")).toHaveCount(0);
      await shot(page, "seam-act-card");
    }
    // Esc goes on: the close to the closing, a cutscene to what follows it; any key past the heal and the card.
    await page.keyboard.press("Escape");
  }
  expect(seen).toEqual(["close", "closing", "heal", "act", "opening"]);
  await expect(page.locator("body")).toHaveAttribute("data-seam", "office");
  await expect(page.locator("body")).toHaveAttribute("data-screen", "board");
  await expect(page.locator("[data-region=office]")).toBeVisible();
  // The act's call is the office's first passage.
  await expect(page.locator("[data-region=passage]")).toBeVisible();
  await shot(page, "seam-office-call");
  await page.keyboard.press("Escape");
  for (const thing of ["cot", "lamp_books", "wall_map", "door"]) {
    await page.locator(`[data-thing=${thing}][data-closed=true]`).hover();
    await expect(tip, thing).toContainText("Day 1 is the act's cold open. Follow it first.");
    await page.mouse.move(2, 2);
  }
  await page.keyboard.press("m");
  await expect(page.locator("[data-region=map]")).toHaveCount(0);
  await shot(page, "seam-office");
  await page.keyboard.press("f");
  await expect(page.locator("[data-region=case-file] [data-cold-open]")).toHaveCount(1);
  await expect(page.locator("[data-region=case-file] [data-lead-id]")).toHaveCount(0);
  await shot(page, "seam-case-file");
  await expect(page.locator("body")).not.toHaveAttribute("data-screen", "encounter");
  await page.locator("[data-control=follow-cold-open]").click();
  await expect(page.locator("body")).not.toHaveAttribute("data-seam", /./);
  await expect(page.locator("[data-region=intro]")).toBeVisible();
  await expect(page.locator("[data-region=intro] [data-call]")).toHaveCount(0);
  await shot(page, "seam-case-card");
  await page.keyboard.press(" ");
  await page.keyboard.press(" ");
  await waitIdle(page);
  await expect(page.locator("body")).toHaveAttribute("data-screen", "encounter");
  const turn = await hooks(page, (y) => y.observation());
  expect(turn.run).toMatchObject({ act: 2, day: 1 });
  expect(turn.screen.view === "encounter" && turn.screen.turn).toBe(1);
  expect(errors).toEqual([]);
});

// Regression (Her Mark 4a's look, finding 8): at 1024 by 768 the heal between Acts 2 and 3, with five relics, wrapped the
// run bar's act name ("ACT 2 BLACK / WATER") and its days (10 + 2), the one moment the bar is all there is on screen.
test("the heal between acts keeps the run bar on one line at 1024 with five relics", async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  const save = seamState(noir, 3, 30);
  save.run.relics = Object.keys(noir.content.relics).slice(0, 5) as RelicId[];
  await loadState(page, save);
  for (const t of ["takeRelic", "skipCard"] as const) {
    const o = await hooks(page, (y) => y.observation());
    const l = o.legal.find((x) => x.action.t === t)!;
    await perform(page, l.key, l.action);
  }
  for (let i = 0; i < 12 && (await page.locator("body").getAttribute("data-seam")) !== "heal"; i++) await page.keyboard.press("Escape");
  await expect(page.locator("body")).toHaveAttribute("data-seam", "heal");
  const bar = page.locator("[data-region=heal] [data-region=run-bar]");
  expect(await bar.locator("[data-relic-id]").count()).toBeGreaterThanOrEqual(5);
  const parts = await bar.evaluate((b) => {
    const box = b.getBoundingClientRect();
    return [...b.children].map((c) => {
      const r = c.getBoundingClientRect();
      return { text: (c.textContent ?? "").trim().slice(0, 20), top: r.top - box.top, bottom: box.bottom - r.bottom, right: box.right - r.right, h: r.height };
    });
  });
  for (const p of parts) {
    expect(p.top, `${p.text} inside the bar`).toBeGreaterThanOrEqual(-1);
    expect(p.bottom, `${p.text} inside the bar`).toBeGreaterThanOrEqual(-1);
    expect(p.right, `${p.text} inside the bar`).toBeGreaterThanOrEqual(-1);
  }
  // The act's name and the days, one line each.
  expect(parts[0]!.h).toBeLessThan(30);
  expect(await bar.locator("[aria-label^='Day ']").evaluate((d) => d.getBoundingClientRect().height)).toBeLessThan(20);
  await shot(page, "seam-heal-1024");
  expect(errors).toEqual([]);
});
