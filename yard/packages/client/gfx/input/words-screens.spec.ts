// The words build's screens in a browser (BUILD-WORDS W7 to W10, 2026-12-09): what the board, the map and the plates
// draw in place of the words they no longer say, each on a new profile and on one that has seen it once, and the
// grit number's contrast the harness found under its floor.

import { expect, test } from "@playwright/test";
import { noir } from "@yard/content-noir";
import { hooks, watchErrors } from "../../e2e/helpers.ts";
import { firstTurnState } from "../../src/shared/hooks/fixtures.ts";
import { loadFrame } from "./frames.ts";

const note = "[data-region=margin-note]";

// Regression (yard/notes/harness-HF-check.md, 2026-12-09): the grit number on Augie's plate read 2.37:1 and 2.43:1 at
// 1024 by 768 against the floor of 2.5. Its chip was shorter than its number's box, so the yellow rim stood behind the
// number; the chip is now tall enough for it (Sym.tsx STATUS_CHIP_H).
test("the grit number on Augie's plate reads at the floor's contrast at 1024 by 768", async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1024, height: 768 });
  await page.goto("index.html?hooks=1&frozen=1");
  await hooks(page, (y) => y.ready());
  for (const grit of [8, 9]) {
    const state = firstTurnState(noir, "sorkin_writes_everything_down");
    if (state.screen.screen !== "encounter") throw new Error("not a fight");
    state.screen.enc.player.statuses.grit = grit;
    await page.evaluate((s) => (window as unknown as { __yard: { loadSave(s: unknown): Promise<void> } }).__yard.loadSave(s), state as unknown);
    await hooks(page, (y) => y.settled());
    await expect(page.locator('[data-status="grit"]').first()).toBeVisible();
    const png = (await page.screenshot()).toString("base64");
    const low = await page.evaluate((p) => (window as unknown as { __yard: { contrast(p: string): Promise<readonly string[]> } }).__yard.contrast(p), png);
    expect(low.filter((l) => l.startsWith(`"${grit}"`)), `grit ${grit}`).toEqual([]);
  }
  expect(errors).toEqual([]);
});

// The words build's look (2026-12-09): "Another one comes in next turn." pointed at the landlady in Dot's Room, a
// bystander, where the waiting figure stood at the window with its «1».
test("the wave's note points at the waiting figure, never a bystander", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await loadFrame(page, ["turn-start", "case:somebodys_been_in_her_room"], { save: true });
  await hooks(page, (y) => y.settle());
  await hooks(page, (y) => y.clock.freeze());
  // Past the first fight's showing, then each note its 6 s until the wave's.
  await hooks(page, (y) => y.clock.advance(6400));
  for (let i = 0; i < 4 && (await page.locator(`${note}[data-note=wave]`).count()) === 0; i++) await hooks(page, (y) => y.clock.advance(6100));
  await expect(page.locator(`${note}[data-note=wave]`)).toBeVisible();
  const head = await page.evaluate(() => {
    const d = document.querySelector(".margin-arrow path")?.getAttribute("d") ?? "";
    const n = d.match(/Q\s*[-\d.]+\s+[-\d.]+\s+([-\d.]+)\s+([-\d.]+)/);
    const app = document.querySelector<HTMLElement>('[data-region="app"]')!;
    const base = app.getBoundingClientRect();
    const k = base.width / (app.offsetWidth || 1);
    return n === null ? null : { x: base.left + Number(n[1]) * k, y: base.top + Number(n[2]) * k };
  });
  expect(head).not.toBeNull();
  for (const p of await page.locator('[data-stander="person"]').all()) {
    const b = (await p.boundingBox())!;
    const inside = head!.x >= b.x && head!.x <= b.x + b.width && head!.y >= b.y && head!.y <= b.y + b.height;
    expect(inside, "the arrow's head is on a bystander").toBe(false);
  }
  expect(errors).toEqual([]);
});

test("the map names its districts on a profile's first visit, and after that only under the pointer", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  const opened = await loadFrame(page, ["screen:map"], { save: true });
  await hooks(page, (y) => y.place(["screen:map"]));
  await hooks(page, (y) => y.settle());
  void opened;
  const names = page.locator("[data-district-name]");
  expect(await names.count()).toBeGreaterThan(0);
  // The first visit: every name shows, the pins lift and today's square glows.
  for (const n of await names.all()) await expect(n).toHaveCSS("opacity", /^(1|0\.75)$/);
  await expect(page.locator('.day-strip [data-glow="true"]')).toHaveCount(1);
  expect(await page.locator('[data-pin][data-lift="true"]').count()).toBeGreaterThan(0);
  // The first note stands over no sign: the office's boot and the day-off signs are read with it.
  const noteBox = await page.locator(note).first().boundingBox();
  if (noteBox !== null)
    for (const sg of await page.locator(".building .sign").all()) {
      const b = (await sg.boundingBox())!;
      const apart = noteBox.x + noteBox.width <= b.x || b.x + b.width <= noteBox.x || noteBox.y + noteBox.height <= b.y || b.y + b.height <= noteBox.y;
      expect(apart, "the note stands over a sign").toBe(true);
    }
  // The office is its boot sign; its word shows under the pointer.
  const sign = page.locator("[data-control=home] .sign-word");
  await expect(sign).toBeHidden();
  await page.locator("[data-control=home]").hover();
  await expect(sign).toBeVisible();
  // A second visit, on a reload of the same profile: the names wait for the pointer.
  await page.reload();
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await page.locator("[data-control=continue]").click();
  await hooks(page, (y) => y.settle());
  await hooks(page, (y) => y.place(["screen:map"]));
  await hooks(page, (y) => y.settle());
  await expect(page.locator("[data-region=map]")).toBeVisible();
  const first = names.first();
  await expect(first).toHaveAttribute("data-quiet", "true");
  await expect(first).toHaveCSS("opacity", "0");
  await expect(page.locator('.day-strip [data-glow="true"]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("a bystander's name shows at their feet the first time a profile meets them, and not after", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  const sorkin = firstTurnState(noir, "sorkin_writes_everything_down");
  await page.evaluate((s) => (window as unknown as { __yard: { loadSave(s: unknown, o: unknown): Promise<void> } }).__yard.loadSave(s, { save: true }), sorkin as unknown);
  await hooks(page, (y) => y.settle());
  await expect(page.locator('[data-name-under="sorkin"]')).toHaveText("Abe Sorkin");
  // The page marked him met as his name showed: the next meeting, the same fight continued on this profile, shows him alone.
  await page.reload();
  await hooks(page, (y) => y.ready());
  await page.locator("[data-control=continue]").click();
  await hooks(page, (y) => y.settle());
  await expect(page.locator('[data-stander="person"][data-stander-id="sorkin"]')).toHaveCount(1);
  await expect(page.locator('[data-name-under="sorkin"]')).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("the first fight shows how to play once a profile, and then its notes", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await loadFrame(page, ["turn-start", "case:somebodys_been_in_her_room"], { save: true });
  await hooks(page, (y) => y.settle());
  await hooks(page, (y) => y.clock.freeze());
  const demo = page.locator("[data-region=demo]");
  await expect(demo).toHaveCount(1);
  await expect(page.locator(note)).toHaveCount(0);
  // Halfway, a pale card stands over the lit step; later the enemy's number drops; at the end the notes come.
  await hooks(page, (y) => y.clock.advance(1700));
  await expect(page.locator("[data-demo-card]")).toHaveCount(1);
  await expect(page.locator("[data-demo-lit]")).toHaveCount(1);
  await hooks(page, (y) => y.clock.advance(2800));
  await expect(page.locator("[data-demo-hp]")).toHaveCount(1);
  await hooks(page, (y) => y.clock.advance(2000));
  await expect(demo).toHaveCount(0);
  await expect(page.locator(`${note}[data-note=step]`)).toBeVisible();
  // The same fight continued on this profile: no showing.
  await page.reload();
  await hooks(page, (y) => y.ready());
  await page.locator("[data-control=continue]").click();
  await hooks(page, (y) => y.settle());
  await expect(page.locator("[data-region=demo]")).toHaveCount(0);
  expect(errors).toEqual([]);
});

test("Room 9 shows the scene's painting of the table, Strand's face beside his line, and no heading", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  const real = await page.evaluate(() =>
    fetch("art/B/status.json")
      .then((r) => r.json())
      .then((s: { real: Record<string, string> }) => "panel.room9.last_page" in s.real)
      .catch(() => false),
  );
  test.skip(!real, "Room 9's scene paintings are not on disk");
  await hooks(page, (y) => y.load({ example: "run-lost", at: "start" }));
  await hooks(page, (y) => y.setSpeed("instant"));
  const end = await page.evaluate(() => (window as unknown as { __yard: { legal(): { key: string }[] } }).__yard.legal().find((l) => l.key.startsWith("endTurn"))!.key);
  await page.evaluate((k) => (window as unknown as { __yard: { act(k: string): Promise<unknown> } }).__yard.act(k), end);
  await expect(page.locator("body")).toHaveAttribute("data-screen", "room9", { timeout: 20_000 });
  // A fixture's profile has no death, so Strand reads back from the statement's last page.
  await expect(page.locator('[data-region=room9] [data-asset="panel/room9.last_page"]')).toBeVisible();
  await expect(page.locator('[data-room9-line="read-back"] [data-face="strand"]')).toBeVisible();
  await expect(page.locator("[data-region=room9] h2")).toHaveCount(0);
  expect(errors).toEqual([]);
});
