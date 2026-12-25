// The counting of a hand's and a list's manners (../card-manners.ts) on a small page of its own (manners-page.ts): it finds
// nothing on one that keeps them all, and each fault where that is planted, by its own name.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Manner } from "../card-manners.ts";
import { allWell, cardManners, mannersOf } from "../card-manners.ts";
import type { Fault } from "./manners-page.ts";
import { bundled } from "./part.ts";

let code = "";
test.beforeAll(async () => void (code = await bundled("manners-page.ts", "Manners")));
test.use({ viewport: { width: 1440, height: 900 } });

type Win = { Manners: typeof import("./manners-page.ts") };
async function open(page: Page, fault: Fault | null, list: boolean): Promise<void> {
  await page.setContent("<!doctype html><title>A hand and a deck</title>");
  await page.addScriptTag({ content: code });
  await page.evaluate(([fault, list]) => (window as unknown as Win).Manners.putUp(fault, list), [fault, list] as const);
}
const said = (found: readonly Manner[]): readonly string[] => [...new Set(found.map((m) => m.kind))];

test("a page that keeps every manner has nothing said of it, and all its lists are read", async ({ page }) => {
  await open(page, null, true);
  const read = await mannersOf(page, { counts: [5, 9] });
  expect(read.found).toEqual([]);
  expect([read.hands, read.lists, read.unread]).toEqual([[5, 9], ["deck", "forge"], []]);
});

test("each fault of a hand and of a list is found by its name", async ({ page }) => {
  test.setTimeout(180_000);
  for (const [fault, count] of [["covered", 9], ["cut", 12], ["flat", 5], ["uneven", 5], ["skips", 9], ["jumps", 9]] as const) {
    await open(page, fault, false);
    expect(said((await mannersOf(page, { counts: [count] })).found), `a hand ${fault}`).toContain(fault);
  }
  for (const fault of ["covered", "wordless", "small", "flat", "wanders", "unmarked", "twice"] as const) {
    await open(page, fault, true);
    expect(said((await mannersOf(page, { counts: [] })).found), `a list ${fault}`).toEqual([fault]);
  }
});

// 2026-12-24: of a game with rules of its own it was said that no hand could be laid, and then that nothing was wrong.
test("a hand that cannot be laid is said not to have been looked at", async ({ page }) => {
  await open(page, "own", false);
  const read = await mannersOf(page, { counts: [5, 9] });
  expect([read.found, read.unread.length, allWell(read)]).toEqual([[], 1, null]);
  expect(await cardManners(page, { counts: [5, 9] })).toEqual([`not looked at: ${read.unread[0]}`]);
});
