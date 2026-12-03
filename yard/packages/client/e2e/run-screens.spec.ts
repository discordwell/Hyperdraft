// The run screens in a real browser (SPEC §7): the title's save and profile,
// NEW RUN over a run in progress, the board's lead folders with their whole
// text at both sizes, Rest, Study's diff and stamp, and a lost Hard run's
// Room 9, account and AGAIN. Each fails on any console error.

import { expect, test } from "@playwright/test";
import { perform, waitIdle } from "./drive.ts";
import { hooks, shot, watchErrors } from "./helpers.ts";
import { Mirror } from "./mirror.ts";
import { GREEDY } from "./policy.ts";

/** Every lead folder on screen shows its whole text: no lead text scrolls inside its folder. */
async function leadTextsFit(page: import("@playwright/test").Page): Promise<string[]> {
  return page.$$eval("[data-lead-id] .lead-text", (els) => els.filter((e) => e.scrollHeight > e.clientHeight + 1).map((e) => e.closest("[data-lead-id]")!.getAttribute("data-lead-id")!));
}

test("the title keeps a save and the profile; NEW RUN says what it replaces", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await hooks(page, (y) => y.ready());
  // The very first launch puts the guided cellar first (SPEC §7.9).
  await expect(page.locator("[data-region=title] nav button").first()).toHaveAttribute("data-control", "guided");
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
  test(`the board's folders show every lead whole, and Rest heals, at ${size.width}`, async ({ page }) => {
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
      await expect(card).toContainText(lead.title, { ignoreCase: true });
      await expect(card.locator(".lead-text")).toHaveText(lead.text);
      await expect(card.locator(".facts")).toContainText(lead.reward);
      await expect(card.locator(".facts")).toContainText(lead.cold);
    }
    expect(await leadTextsFit(page)).toEqual([]);
    await shot(page, "run-board");
    const rest = obs.legal.find((l) => l.action.t === "offDuty" && l.action.what === "rest")!;
    await perform(page, rest.key, rest.action);
    await waitIdle(page);
    const after = await hooks(page, (y) => y.observation());
    await expect(page.locator("[data-region=run-bar] [data-hp]")).toHaveAttribute("data-hp", String(after.run.hp));
    await expect(page.locator(".cal-day[data-day='2'] .what")).toHaveText("REST");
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
  const mirror = Mirror.run(7, "regular", "somebodys_been_in_her_room", GREEDY);
  await page.evaluate(() => (window as unknown as { __yard: { load(s: unknown): Promise<void> } }).__yard.load({ newRun: { seed: 7, difficulty: "regular", coldOpen: "somebodys_been_in_her_room" } }));
  // The greedy bot's run reaches a board of five leads on day 10.
  for (let i = 0; i < 300; i++) {
    const o = mirror.obs();
    if (o.screen.view === "board" && o.screen.leads.length >= 5) break;
    const { key, action } = mirror.next();
    await page.evaluate((k) => (window as unknown as { __yard: { act(k: string): Promise<unknown> } }).__yard.act(k), key);
    mirror.apply(action);
  }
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

test("Study underlines what an upgrade changes and stamps the card it upgraded", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await hooks(page, (y) => y.load({ newRun: { seed: 3, difficulty: "regular" } }));
  expect(await hooks(page, (y) => y.driveTo("study"))).toBe(true);
  const obs = await hooks(page, (y) => y.observation());
  if (obs.screen.view !== "study") throw new Error("not in Study");
  const up = obs.screen.upgrades[0]!;
  const pair = page.locator(`[data-region=study] .pair[data-card-uid="${up.uid}"]`);
  await expect(pair.locator(".diff")).toContainText(up.text);
  expect(await pair.locator(".diff u").count()).toBeGreaterThan(0);
  const key = obs.legal.find((l) => l.action.t === "upgrade" && l.action.card === up.uid)!;
  await perform(page, key.key, key.action);
  await waitIdle(page);
  await expect(page.locator(`[data-region=study] .pair[data-done="true"][data-card-uid="${up.uid}"] .plus-stamp`)).toBeVisible();
  await expect(page.locator("[data-region=study] [data-left]")).toHaveAttribute("data-left", String(obs.screen.left - 1));
  await shot(page, "run-study");
  expect(errors).toEqual([]);
});

test("a lost Hard run: Room 9, the account of it, and AGAIN on Hard", async ({ page }) => {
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
  const rows = page.locator("[data-region=account] tr");
  expect(await rows.count()).toBeGreaterThan(0);
  await expect(page.locator("[data-region=account] tr[data-fatal=true]")).toContainText("went down on turn");
  await expect(page.locator("[data-region=fatal]")).toBeVisible();
  await shot(page, "run-over-lost");
  // A finished run offers its account on the title, never CONTINUE (owner: no continue after a loss).
  await page.reload();
  await hooks(page, (y) => y.ready());
  await expect(page.locator("[data-control=continue]")).toContainText("THE LAST RUN'S ACCOUNT");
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
