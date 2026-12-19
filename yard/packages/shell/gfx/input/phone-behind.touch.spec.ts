// A legal action whose control stands behind a click, made by a finger (page.ts `Gesture.behind`; gfx/drive.ts
// `perform`, `backOut`), at the first phone size held on its side: the hand-made shop of input/behind-page.ts, its
// removal behind REMOVE A CARD (the owner, 2026-12-19, LN539: "should only show your deck when you click and should
// allow you to back out"). The opener tapped, then the card; the way back tapped, nothing changed; a list with no way
// back named. The mouse's, with every break: input/behind.spec.ts. Run in the phone run (loops/client.ts `phoneRun`).

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { PHONE_GRID } from "../../../../harness/targets.ts";
import type { ShellHooks } from "../../src/page.ts";
import { backOut, perform } from "../drive.ts";
import type { Breaks } from "./behind-page.ts";
import { OPENER, behindPage, removal } from "./behind-page.ts";
import { finger } from "./finger.ts";

type Win = { __yard: ShellHooks };

const [W, H] = PHONE_GRID[0];
test.use({ viewport: { width: W, height: H }, deviceScaleFactor: 3, isMobile: true, hasTouch: true });

const shop = async (page: Page, breaks: Breaks = {}) => page.setContent(behindPage(breaks));
const revision = (page: Page) => page.evaluate(() => (window as unknown as Win).__yard.revision());

test("by a finger: the opener tapped, then the card; the way back tapped changes nothing", async ({ page, browserName }) => {
  const f = await finger(page, browserName);
  const by = { kind: "touch", finger: f } as const;
  await shop(page);
  expect(await backOut(page, "removeCard:2", by)).toMatch(/closed it with nothing changed$/);
  await expect(page.locator(OPENER)).toHaveCount(1);
  expect(await revision(page)).toBe(0);
  expect(await perform(page, "removeCard:2", by)).toBe("click");
  expect(await revision(page)).toBe(1);
  await expect(page.locator(removal(2))).toHaveCount(0);
});

test("by a finger: what opens with no way back is named", async ({ page, browserName }) => {
  const f = await finger(page, browserName);
  await shop(page, { noBack: true });
  await expect(backOut(page, "removeCard:1", { kind: "touch", finger: f })).rejects.toThrow(`removeCard:1: what pressing ${OPENER} opened has no way back`);
});
