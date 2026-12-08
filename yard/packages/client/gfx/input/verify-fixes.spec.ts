// Regressions for the independent verification of the browser game
// (yard/VERIFY-client.md, 2026-12-03), each played through the page's own
// controls: keys, clicks on sprites and drags, as a person does them.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { waitIdle } from "../../e2e/drive.ts";
import { hooks, watchErrors } from "../../e2e/helpers.ts";

type Obs = { screen: { view: string; turn?: number; enemies?: { uid: number; hp: number }[]; window?: { name: string }[]; pending?: unknown; hand?: { uid: number; name: string }[] } };

const observation = (page: Page): Promise<Obs> => hooks(page, (y) => y.observation() as unknown as Obs);

async function open(page: Page, spec: unknown, save = false): Promise<string[]> {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await hooks(page, (y) => y.ready());
  await page.evaluate(([s, v]) => (window as unknown as { __yard: { load(s: unknown, o: unknown): Promise<void> } }).__yard.load(s, { save: v }), [spec, save] as const);
  await waitIdle(page);
  await page.waitForTimeout(350);
  return errors;
}

// Defect 4: E skipped the first encounter's prompt, and on a turn that kills it did nothing at all.
test("E asks before an empty end in the first encounter, and arms then ends a turn that kills", async ({ page }) => {
  const errors = await open(page, { newRun: { seed: 1, difficulty: "regular", coldOpen: "somebodys_been_in_her_room" } }, true);
  const turn = (await observation(page)).screen.turn;
  await page.keyboard.press("e");
  await expect(page.locator("[data-end-turn-ask]")).toHaveText("End without spending? Your hand is discarded.");
  expect((await observation(page)).screen.turn).toBe(turn);
  await page.keyboard.press("Escape");
  await expect(page.locator("[data-end-turn-ask]")).toHaveCount(0);

  await hooks(page, (y) => y.load({ example: "run-lost", at: "start" }));
  await waitIdle(page);
  await page.waitForTimeout(350);
  await page.keyboard.press("e");
  await expect(page.locator("[data-region=end-turn]")).toContainText("THIS KILLS YOU. PRESS AGAIN");
  await page.keyboard.press("e");
  await waitIdle(page);
  expect(["over", "room9"]).toContain(await page.locator("body").getAttribute("data-screen"));
  expect(errors).toEqual([]);
});

// Hub look (2026-12-06): "At 5 HP facing 15, END TURN stayed yellow and two presses didn't end the turn." The arm
// lapsed after 3 seconds, so a second click made after reading the warning armed it again.
test("END TURN on a turn that kills ends it on the second click, however long after the first", async ({ page }) => {
  const errors = await open(page, { example: "run-lost", at: "start" });
  const endTurn = page.locator("[data-region=end-turn] button").first();
  await endTurn.click();
  await expect(page.locator("[data-region=end-turn]")).toContainText("THIS KILLS YOU. PRESS AGAIN");
  await page.waitForTimeout(3500);
  await expect(page.locator("[data-region=end-turn]")).toContainText("THIS KILLS YOU. PRESS AGAIN");
  await page.locator("[data-region=end-turn] button").first().click();
  await waitIdle(page);
  expect(["over", "room9"]).toContain(await page.locator("body").getAttribute("data-screen"));
  expect(errors).toEqual([]);
});

// Defect 9: while aiming, Left, Right and Enter did nothing, and a click on a sprite or a bubble did nothing.
test("aiming moves with Left and Right, plays with Enter, and plays on a sprite that is clicked", async ({ page }) => {
  const errors = await open(page, { cellar: { shuffles: 1, emptyTurns: 0 } });
  const hand = (await observation(page)).screen.hand!;
  const slot = hand.findIndex((c) => c.name === "Rough Up") + 1;
  await page.keyboard.press(String(slot));
  await page.keyboard.press("Enter");
  await expect(page.locator("[data-aim-focus=true]")).toHaveAttribute("data-enemy-uid", "1");
  // Only the focused target previews its cut.
  await expect(page.locator("[data-hp-cut]")).toHaveCount(1);
  await page.keyboard.press("ArrowRight");
  await expect(page.locator("[data-aim-focus=true]")).toHaveAttribute("data-enemy-uid", "2");
  await page.keyboard.press("Enter");
  await waitIdle(page);
  expect((await observation(page)).screen.enemies!.map((e) => e.uid)).toEqual([1, 3]);

  const jab = (await observation(page)).screen.hand!.findIndex((c) => c.name === "Jab") + 1;
  await page.keyboard.press(String(jab));
  await page.keyboard.press("Enter");
  const sprite = page.locator('[data-enemy-hit="3"]');
  const box = (await sprite.boundingBox())!;
  await page.mouse.click(box.x + box.width / 2, box.y + box.height * 0.85);
  await waitIdle(page);
  expect((await observation(page)).screen.enemies!.map((e) => e.uid)).toEqual([1]);
  expect(errors).toEqual([]);
});

// Defect 12: dragging the scried card into a gap did nothing. The panel (2026-12-06, BRIEF 5.12) shows every card at
// once: a card dragged before another goes there (and Snoop then draws it).
test("a scried card dragged in front of another goes into the window there", async ({ page }) => {
  const errors = await open(page, { example: "scry-and-the-window", at: 1 });
  expect((await observation(page)).screen.pending).not.toBeNull();
  const card = (await page.locator("[data-scry-card]").nth(2).locator("[data-card]").boundingBox())!;
  const first = (await page.locator("[data-scry-card]").nth(0).locator("[data-card]").boundingBox())!;
  await page.mouse.move(card.x + card.width / 2, card.y + card.height / 2);
  await page.mouse.down();
  await page.mouse.move(card.x + card.width / 2 + 20, card.y + card.height / 2, { steps: 3 });
  await expect(page.locator("[data-scry-held]")).toHaveCount(1);
  await page.mouse.move(first.x + first.width * 0.2, first.y + first.height / 2, { steps: 6 });
  await page.mouse.up();
  await page.locator("[data-region=scry-panel] button").filter({ hasText: "DONE" }).click();
  await waitIdle(page);
  const o = await observation(page);
  expect(o.screen.window!.map((c) => c.name)).toEqual(["Case File", "Gumshoe"]);
  expect(o.screen.hand!.map((c) => c.name)).toContain("Sweet Talk");
  expect(errors).toEqual([]);
});

// Defect 14: Enter did nothing on the walk-the-beat board.
test("Enter walks the beat when that is the only thing to do", async ({ page }) => {
  const errors = await open(page, { example: "rest-and-walk-the-beat", at: 1 });
  await expect(page.locator("[data-action-key^=walkBeat]")).toBeVisible();
  await page.keyboard.press("Enter");
  await waitIdle(page);
  expect((await observation(page)).screen.view).toBe("encounter");
  expect(errors).toEqual([]);
});

// Defect 2: the guided cellar only printed an action code. (Defect 1, margin notes that never showed, went with the
// notes themselves: screen R4, 2026-12-05, made what they taught the tooltips of the symbols they were about.)
test("the guided cellar points at its next move", async ({ page }) => {
  const errors = await open(page, { newRun: { seed: 1, difficulty: "regular", coldOpen: "somebodys_been_in_her_room" } }, true);

  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await page.locator("[data-control=guided]").click();
  await waitIdle(page);
  await expect(page.locator("[data-region=guide]")).toContainText("Play Jab on Sewer Rat 1.");
  await expect(page.locator('[data-guide="play"]')).toHaveCount(1);
  await expect(page.locator('[data-enemy-uid="1"][data-guide="target"]')).toHaveCount(1);
  await expect(page.locator("[data-region=guide]")).not.toContainText("#");
  expect(errors).toEqual([]);
});

// Defect 14: staging and unstaging made no sound (SPEC §6.3: "snaps into the next free slot with a paper-clip sound").
test("staging a card clips it in with a sound, and returning it taps", async ({ page }) => {
  const errors = await open(page, { newRun: { seed: 1, difficulty: "regular", coldOpen: "somebodys_been_in_her_room" } });
  await page.mouse.click(5, 5);
  await page.waitForFunction(() => (window as unknown as { __yardAudio: { state(): { context: string } } }).__yardAudio.state().context === "running");
  const drain = () => page.evaluate(() => (window as unknown as { __yardAudio: { drain(): { event: string; sound: string; outcome: string }[] } }).__yardAudio.drain());
  await drain();
  const uid = (await observation(page)).screen.hand![0]!.uid;
  await page.locator(`[data-spend="${uid}"]`).click();
  await expect(page.locator(`[data-staged="true"][data-card-uid="${uid}"]`)).toHaveCount(1);
  await page.locator(`[data-staged="true"][data-card-uid="${uid}"]`).click();
  await page.waitForTimeout(300);
  const log = await drain();
  expect(log.filter((e) => e.event === "stage" || e.event === "unstage").map((e) => `${e.event} ${e.sound} ${e.outcome}`)).toEqual(["stage card.pin played", "unstage card.tap played"]);
  expect(errors).toEqual([]);
});
