// The hosted site in a real browser (docs/yard/site/DESIGN.md 7.3), against YARD_SITE_URL (skipped without it): the
// shelf lists each game games.json names; a new browser's new-run screen says runs are recorded; the first fight
// played out reaches the run log service; a second run abandons the first and its footer is sent; with RECORD RUNS off
// nothing is sent. The run ids go to YARD_SITE_OUT, for the caller to find the files on the service's volume.

import { writeFileSync } from "node:fs";
import type { Request } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { RECORD_NOTICE } from "@yard/protocol";
import { hooks, watchErrors } from "./helpers.ts";

const SITE = process.env["YARD_SITE_URL"];
test.skip(SITE === undefined, "no YARD_SITE_URL: the site check runs against a running site");

type Sent = { readonly runId: string; readonly kinds: readonly string[]; readonly status: number };

test("the shelf lists the games, and a run played on the site is recorded", async ({ page }) => {
  const games = ((await (await page.request.get(`${SITE}/roguelike/games.json`)).json()) as { games: { id: string; title: string }[] }).games;
  expect(games.length).toBeGreaterThan(0);
  await page.goto(`${SITE}/roguelike`);
  for (const g of games) await expect(page.getByTestId(`shelf-${g.id}`)).toContainText(g.title);
  const game = games[0]!;

  const sent: Sent[] = [];
  page.on("requestfinished", (r: Request) => {
    if (!r.url().endsWith("/runlog") || r.method() !== "POST") return;
    void r.response().then((res) => {
      const body = JSON.parse(r.postData() ?? "{}") as { runId: string; lines: { t: string }[] };
      sent.push({ runId: body.runId, kinds: body.lines.map((l) => l.t), status: res?.status() ?? 0 });
    });
  });
  const errors = watchErrors(page);
  const missing: string[] = [];
  page.on("response", (r) => {
    if (r.status() === 404) missing.push(new URL(r.url()).pathname);
  });
  const at = `${SITE}/roguelike/${game.id}/index.html?hooks=1&record=1`;
  await page.goto(at);
  await page.evaluate(() => localStorage.clear());
  await page.reload();
  await hooks(page, (y) => y.ready());

  // A browser that never started a run is told, once, at the title's foot.
  await expect(page.locator('[data-region="record-notice"]')).toHaveText(RECORD_NOTICE);
  await page.locator('[data-control="regular"]').click();
  expect(await hooks(page, (y) => y.driveTo("reward"))).toBe(true);
  await expect.poll(() => sent.filter((s) => s.status === 200 && s.kinds.includes("head")).length, { timeout: 15_000 }).toBe(1);
  const first = sent.find((s) => s.kinds.includes("head"))!.runId;

  // A second run replaces the first: the first is abandoned, and its footer is sent.
  await page.goto(at);
  await hooks(page, (y) => y.ready());
  await expect(page.locator('[data-region="record-notice"]')).toHaveCount(0);
  // Its button asks first, and a second press, no slip of the first, gives the saved run up.
  await page.locator('[data-control="regular"]').click();
  await expect(page.locator('[data-control="regular"]')).toHaveAttribute("data-asks", "true");
  await page.waitForTimeout(800);
  await page.locator('[data-control="regular"]').click();
  await expect.poll(() => sent.some((s) => s.runId === first && s.kinds.includes("end") && s.status === 200), { timeout: 15_000 }).toBe(true);
  // The new run's first chunk leaves at its first fight's end.
  expect(await hooks(page, (y) => y.driveTo("reward"))).toBe(true);
  await expect.poll(() => sent.filter((s) => s.runId !== first && s.kinds.includes("head") && s.status === 200).length, { timeout: 15_000 }).toBe(1);
  const second = sent.find((s) => s.runId !== first && s.kinds.includes("head"))!.runId;

  // RECORD RUNS off, in Settings: an action sends nothing.
  await page.goto(at);
  await hooks(page, (y) => y.ready());
  await page.locator('[data-control="settings"]').click();
  await page.locator('[data-setting="record-off"]').click();
  await expect(page.locator('[data-setting="record-off"]')).toHaveAttribute("aria-checked", "true");
  await page.goto(at);
  await hooks(page, (y) => y.ready());
  const before = sent.length;
  await page.locator('[data-control="continue"]').first().click();
  expect(await hooks(page, (y) => y.driveTo("board"))).toBe(true);
  await page.waitForTimeout(3000);
  expect(sent.slice(before)).toEqual([]);

  // A host whose art folder is not seeded (as local-site.sh mounts it) has no art manifest; the game draws in code, as
  // it did before the art moved to the pin's folder. Nothing else may be missing.
  const status = (await (await page.request.get(`${SITE}/roguelike/${game.id}/art/B/status.json`)).json()) as { real: Record<string, string> };
  const artMissing = (p: string) => Object.keys(status.real).length === 0 && p.startsWith(`/roguelike/${game.id}/art/`);
  expect(missing.filter((p) => !artMissing(p))).toEqual([]);
  // Each missing file is also a console error; those are the art manifest's, checked above.
  expect(errors.filter((e) => !e.includes("status of 404"))).toEqual([]);
  if (process.env["YARD_SITE_OUT"] !== undefined) writeFileSync(process.env["YARD_SITE_OUT"], `${JSON.stringify({ first, second, sent }, null, 1)}\n`);
});
