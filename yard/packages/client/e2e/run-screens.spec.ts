// The run screens in a real browser (SPEC §7, read by eye since screen R4):
// the title's save and profile, NEW RUN over a run in progress, the board's
// leads (picture, name, hook, the facts as symbols, the whole text a click
// away) at both sizes, Rest, Study's marked upgrade and stamp, and a lost Hard
// run's Room 9, its row of days and AGAIN. Each fails on any console error.

import { expect, test } from "@playwright/test";
import { perform, waitIdle } from "./drive.ts";
import { hooks, shot, watchErrors } from "./helpers.ts";

/** Every lead on screen shows its name, hook and facts whole, and its whole text when turned over: none is cut. */
async function leadTextsFit(page: import("@playwright/test").Page): Promise<string[]> {
  return page.$$eval("[data-lead-id] :is(.lead-text, .lead-hook, .lead-title, .lead-facts, .lead-body)", (els) => [...new Set(els.filter((e) => e.scrollHeight > e.clientHeight + 1 || e.scrollWidth > e.clientWidth + 1).map((e) => e.closest("[data-lead-id]")!.getAttribute("data-lead-id")!))]);
}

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
  await hooks(page, (y) => y.load({ newRun: { seed: 3, difficulty: "regular" } }, { save: true }));
  expect(await hooks(page, (y) => y.driveTo("board"))).toBe(true);
  const before = await hooks(page, (y) => y.observation());
  await page.reload();
  await hooks(page, (y) => y.ready());
  await expect(page.locator("[data-control=continue]")).toContainText(`day ${before.run.day}`);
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
  test(`the board shows every lead read by eye and its whole text a click away, and Rest heals, at ${size.width}`, async ({ page }) => {
    const errors = watchErrors(page);
    await page.setViewportSize(size);
    await page.goto("index.html?hooks=1");
    await hooks(page, (y) => y.ready());
    await hooks(page, (y) => y.setSpeed("instant"));
    await hooks(page, (y) => y.load({ newRun: { seed: 3, difficulty: "regular" } }));
    expect(await hooks(page, (y) => y.driveTo("board"))).toBe(true);
    const obs = await hooks(page, (y) => y.observation());
    if (obs.screen.view !== "board") throw new Error("not on the board");
    for (const lead of obs.screen.leads) {
      const card = page.locator(`[data-lead-id="${lead.lead}"]`);
      await expect(card.locator(".lead-title")).toContainText(lead.title, { ignoreCase: true });
      await expect(card.locator("[data-hook]")).toHaveCount(1);
      // The facts are the observation's, as symbols: what it pays and what going cold does.
      await expect(card.locator("[data-pays]")).toHaveAttribute("data-pays", lead.reward);
      for (const p of lead.pays) await expect(card.locator(`[data-pay-gold="${p.gold}"]`)).toHaveCount(1);
      await expect(card.locator("[data-cold]")).toHaveCount(lead.goesCold.cold === "never" ? 0 : 1);
      if (lead.goesCold.cold !== "never") await expect(card.locator("[data-cold]")).toHaveAttribute("data-cold", lead.goesCold.cold);
      await expect(card.locator(".lead-text")).toHaveCount(0);
    }
    expect(await leadTextsFit(page)).toEqual([]);
    await shot(page, "run-board");
    // A click turns a lead over to its whole text, and a second click back.
    const first = obs.screen.leads[0]!;
    const face = page.locator(`[data-lead-id="${first.lead}"] [data-control=lead-face]`);
    await face.click();
    await expect(page.locator(`[data-lead-id="${first.lead}"] .lead-text`)).toHaveText(first.text);
    expect(await leadTextsFit(page)).toEqual([]);
    await face.click();
    await expect(page.locator(`[data-lead-id="${first.lead}"] .lead-text`)).toHaveCount(0);
    const rest = obs.legal.find((l) => l.action.t === "offDuty" && l.action.what === "rest")!;
    await perform(page, rest.key, rest.action);
    await waitIdle(page);
    const after = await hooks(page, (y) => y.observation());
    await expect(page.locator("[data-region=run-bar] [data-hp]")).toHaveAttribute("data-hp", String(after.run.hp));
    await expect(page.locator(".cal-day[data-day='2'] [data-what=rest]")).toHaveCount(1);
    expect(errors).toEqual([]);
  });
}

// Regression (2026-12-03): at 1024 the "+N LEADS" control sat sticky inside the scrolling row and never showed, so a fifth lead was out of reach.
test("at 1024 a board of five leads scrolls to the leads past its edge", async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  // The wiki's a-full-board example opens on a board of five leads. This test used to play seed 7's greedy run to a board
  // of five on day 10; the encounter v2 content (core2) changed that run, which then won Act 1 without one, so the test
  // failed reaching its state, not on the board.
  await page.evaluate(() => (window as unknown as { __yard: { load(s: unknown): Promise<void> } }).__yard.load({ example: "a-full-board", at: "start" }));
  await hooks(page, (y) => y.settle());
  const obs = await hooks(page, (y) => y.observation());
  if (obs.screen.view !== "board" || obs.screen.leads.length < 5) throw new Error("no board of five leads");
  const more = page.locator("[data-control=more-leads]");
  await expect(more).toBeVisible();
  await expect(more).toBeEnabled();
  const last = obs.screen.leads.at(-1)!;
  await more.click();
  await expect(page.locator(`[data-lead-id="${last.lead}"] button[data-action-key]`)).toBeInViewport();
  expect(await leadTextsFit(page)).toEqual([]);
  await shot(page, "run-board-five");
  expect(errors).toEqual([]);
});

test("Study marks what an upgrade changes on the card, upgrades the card pressed, and stamps it", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await hooks(page, (y) => y.load({ newRun: { seed: 3, difficulty: "regular" } }));
  expect(await hooks(page, (y) => y.driveTo("study"))).toBe(true);
  const obs = await hooks(page, (y) => y.observation());
  if (obs.screen.view !== "study") throw new Error("not in Study");
  const up = obs.screen.upgrades[0]!;
  const slot = page.locator(`[data-region=study] .study-slot[data-card-uid="${up.uid}"]`);
  expect(await slot.locator("[data-up=new]").count()).toBeGreaterThan(0);
  expect(await slot.locator("[data-up]").count()).toBeGreaterThan(await slot.locator("[data-up=new]").count());
  const key = obs.legal.find((l) => l.action.t === "upgrade" && l.action.card === up.uid)!;
  await perform(page, key.key, key.action);
  await waitIdle(page);
  await expect(page.locator(`[data-region=study] .study-slot[data-done="true"][data-card-uid="${up.uid}"] .plus-stamp`)).toBeVisible();
  await expect(page.locator("[data-region=study] [data-left]")).toHaveAttribute("data-left", String(obs.screen.left - 1));
  await shot(page, "run-study");
  expect(errors).toEqual([]);
});

test("a lost Hard run: Room 9, its days, and AGAIN on Hard", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await hooks(page, (y) => y.load({ newRun: { seed: 2, difficulty: "hard" } }, { save: true }));
  expect(await hooks(page, (y) => y.driveTo("over", 3000))).toBe(true);
  const over = await hooks(page, (y) => y.observation());
  expect(over.screen).toEqual({ view: "over", result: "lost" });
  await expect(page.locator("body")).toHaveAttribute("data-screen", "room9");
  await page.locator("[data-control=room9-next]").click();
  await expect(page.locator("body")).toHaveAttribute("data-screen", "over");
  const days = page.locator("[data-region=account] [data-day-tile]");
  expect(await days.count()).toBeGreaterThan(0);
  // The fatal day says where he went down, never on which turn (screen look 1, defect 8; the owner: "I don't want a timer").
  const fatal = page.locator("[data-region=account] [data-fatal=true]");
  await expect(fatal).toHaveAttribute("aria-label", /went down/);
  await expect(fatal).not.toHaveAttribute("aria-label", /\bturn\b/i);
  await expect(page.locator("[data-region=fatal]")).toBeVisible();
  await shot(page, "run-over-lost");
  // A finished run offers its account on the title, never CONTINUE (owner: no continue after a loss).
  await page.reload();
  await hooks(page, (y) => y.ready());
  await expect(page.locator("[data-control=continue]")).toContainText("THE LAST RUN");
  await expect(page.locator("[data-control=new-run]")).toHaveClass(/spot-fill/);
  await page.locator("[data-control=continue]").click();
  await expect(page.locator("body")).toHaveAttribute("data-screen", "over");
  // Regression (2026-12-03): AGAIN after a Hard loss started a Regular run.
  await page.locator("[data-control=again]").click();
  await waitIdle(page);
  expect((await hooks(page, (y) => y.observation())).run.difficulty).toBe("hard");
  // The finished run counts on the title.
  await page.reload();
  await hooks(page, (y) => y.ready());
  await expect(page.locator("[data-profile-runs]")).toHaveAttribute("data-profile-runs", "1");
  expect(errors).toEqual([]);
});
