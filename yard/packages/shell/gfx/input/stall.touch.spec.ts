// A finger on a page that stalls. A hold on a page busy as the finger lands (ui/Tip.tsx `Tips.touchDown`/`touchUp`):
// the page stalls 600 ms on the press before any anchor hears it, the finger lifts 400 ms or more after it landed, and
// the control under it opens its words and does not act; a quick tap on the same stalled page still acts. And the tap
// that closes a finger's open words over END TURN, on a page that stalls 1500 ms between its press and its release,
// still presses nothing (ui/click.ts). On a fight of the game served, at a tablet's size with a touch screen, in both
// browsers. The stores' rules are test/hold-stall.test.ts and test/click-guard.test.ts.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Point } from "./finger.ts";
import { ACT_MS, fightWhere, finger, opened, openTip, revision } from "./finger.ts";

test.skip(process.env["YARD_GAME"] === undefined || process.env["YARD_GAME"] === "", "no game is served: the contract page has no fight");

/** The control that moves on (END TURN), enabled and seen, with its words' title. */
const moveOnAt = (): (Point & { readonly title: string }) | null => {
  const b = document.querySelector<HTMLElement>("button[data-move-on][data-action-key][data-tip]:not(:disabled)");
  if (b === null) return null;
  const r = b.getBoundingClientRect();
  const x = r.left + r.width / 2;
  const y = r.top + r.height / 2;
  if (document.elementFromPoint(x, y)?.closest("button") !== b) return null;
  return { x, y, title: b.getAttribute("data-tip") ?? "" };
};

/** The page's main thread is held `ms` on the next `type` event (`pointerdown`: as the finger lands, before anything on the page hears it). */
const stallNext = (page: Page, type: "pointerdown" | "pointerup", ms: number) =>
  page.evaluate(
    ({ type, ms }) => {
      const stall = () => {
        window.removeEventListener(type, stall, { capture: true });
        const end = performance.now() + ms;
        while (performance.now() < end) {
          // busy: the page does nothing else
        }
      };
      window.addEventListener(type, stall, { capture: true });
    },
    { type, ms },
  );

/** An anchor on the fight that only explains (a status, a count), seen whole under its centre. */
const explainsAt = (): (Point & { readonly title: string }) | null => {
  const ACTING = "button, a[href], [data-control], [role=button], [data-action-key], input, select, textarea, summary";
  for (const el of document.querySelectorAll<HTMLElement>("[data-tip]")) {
    if (el.closest(ACTING) !== null || el.parentElement?.closest("[data-tip]") != null) continue;
    const r = el.getBoundingClientRect();
    const x = r.left + r.width / 2;
    const y = r.top + r.height / 2;
    if (r.width > 0 && document.elementFromPoint(x, y)?.closest("[data-tip]") === el) return { x, y, title: el.getAttribute("data-tip") ?? "" };
  }
  return null;
};

// Regression (delve-phone's second player, 2026-12-20): the hold's timer started when the anchor's handler ran, so on a
// page busy as the finger landed, a finger held 400 ms lifted before the timer ran, was read as a tap, and END TURN
// ended the turn instead of opening its words.
test("a hold on END TURN on a page stalled 600 ms as the finger lands opens its words and ends no turn", async ({ page, browserName }) => {
  await opened(page);
  const end = await fightWhere(page, moveOnAt);
  const f = await finger(page, browserName);
  const before = await revision(page);
  await stallNext(page, "pointerdown", 600);
  const landed = Date.now();
  await f.down(end);
  // The finger stays down 450 ms from when it landed, however long the press's handling held the page.
  await page.waitForTimeout(Math.max(0, 450 - (Date.now() - landed)));
  await f.up();
  await expect.poll(() => openTip(page), { message: `${end.title}'s words after a hold on a stalled page` }).toBe(end.title);
  await page.waitForTimeout(400);
  expect(await revision(page), "the hold ended no turn").toBe(before);
});

test("a quick tap on END TURN on a page stalled 600 ms as the finger lands still ends the turn", async ({ page, browserName }) => {
  // Chromium stamps the lift when the finger lifts; WebKit's finger here is script events, stamped when the stalled page
  // gets round to sending them, so a quick lift behind a stall cannot be made there.
  test.skip(browserName !== "chromium", "a lift queued behind a stall needs the browser's own touch");
  await opened(page);
  const end = await fightWhere(page, moveOnAt);
  const f = await finger(page, browserName);
  const before = await revision(page);
  await stallNext(page, "pointerdown", 600);
  await Promise.all([f.down(end), f.up()]);
  await expect.poll(() => revision(page), { message: "the tap ended the turn", timeout: ACT_MS }).toBeGreaterThan(before);
  expect(await openTip(page)).toBeNull();
});

// Regression (shell-touch verify, 2026-12-19): the guard on the closing tap's click ended on a 1000 ms clock, so a page
// that stalled over a second between that tap's press and its release let its click through to END TURN under it.
test("the tap that closes open words over END TURN, on a page stalled 1500 ms between press and release, presses nothing", async ({ page, browserName }) => {
  await opened(page);
  const found = await fightWhere(page, () => {
    const b = document.querySelector<HTMLElement>("button[data-move-on][data-action-key]:not(:disabled)");
    if (b === null) return null;
    const r = b.getBoundingClientRect();
    return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  });
  const explains = await page.evaluate(explainsAt);
  test.skip(explains === null, "no anchor on the fight only explains");
  const f = await finger(page, browserName);
  await f.down(explains!);
  await f.up();
  await expect.poll(() => openTip(page)).toBe(explains!.title);
  const before = await revision(page);
  await stallNext(page, "pointerup", 1500);
  await f.down(found);
  await f.up();
  await expect.poll(() => openTip(page), { message: "the tap closed the words" }).toBeNull();
  await page.waitForTimeout(600);
  expect(await revision(page), "the closing tap pressed nothing under it").toBe(before);
});
