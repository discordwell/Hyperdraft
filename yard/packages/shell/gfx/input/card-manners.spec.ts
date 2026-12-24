// The counting of a hand's and a list's manners (../card-manners.ts) on a small page of its own (manners-page.ts): it finds
// nothing on one that keeps them all, and each fault where that is planted, by its own name.

import { join } from "node:path";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { build } from "vite";
import type { Manner } from "../card-manners.ts";
import { allWell, cardManners, mannersOf } from "../card-manners.ts";
import type { Fault } from "./manners-page.ts";

let code = "";
test.beforeAll(async () => {
  const made = await build({ configFile: false, logLevel: "error", define: { "process.env.NODE_ENV": `"production"` }, build: { write: false, minify: false, lib: { entry: join(import.meta.dirname, "manners-page.ts"), formats: ["iife"], name: "Manners" } } });
  const out = (Array.isArray(made) ? made[0]! : made) as { readonly output: readonly { readonly type: string; readonly code?: string }[] };
  code = out.output.find((o) => o.type === "chunk")!.code!;
});
test.use({ viewport: { width: 1440, height: 900 } });

type Win = { Manners: typeof import("./manners-page.ts") };
async function open(page: Page, fault: Fault | null, list: boolean, picks = false): Promise<void> {
  await page.setContent("<!doctype html><title>A hand and a deck</title>");
  await page.addScriptTag({ content: `${code}\nwindow.Manners = Manners;` });
  await page.evaluate(([fault, list, picks]) => (window as unknown as Win).Manners.putUp(fault, list, picks), [fault, list, picks] as const);
}
const said = (found: readonly Manner[]): readonly string[] => [...new Set(found.map((m) => m.kind))];

test("a page that keeps every manner has nothing said of it, and all its lists are read", async ({ page }) => {
  await open(page, null, true);
  const read = await mannersOf(page, { counts: [5, 9] });
  expect(read.found).toEqual([]);
  expect([read.hands, read.lists, read.unread]).toEqual([[5, 9], ["deck", "forge"], []]);
});

for (const [fault, count] of [["covered", 9], ["cut", 12], ["flat", 5], ["uneven", 5], ["skips", 9], ["jumps", 9]] as const)
  test(`a hand's fault is found by its name: ${fault}`, async ({ page }) => {
    await open(page, fault, false);
    expect(said((await mannersOf(page, { counts: [count] })).found)).toContain(fault);
  });

test("a hand that begins anew at every save is judged by a card that draws, played as the game plays it", async ({ page }) => {
  await open(page, "anew", false);
  const read = await mannersOf(page, { counts: [5] });
  expect([read.found, read.unread]).toEqual([[], []]);
});

test("where no such card can be played, a hand that begins anew at every save is said not to have been looked at", async ({ page }) => {
  await open(page, "unplayed", false);
  const read = await mannersOf(page, { counts: [5] });
  expect(said(read.found)).not.toContain("jumps");
  expect(read.unread).toEqual(["a card drawn under the pointer: this hand lets go of its card as a save is opened, and no card that draws was found to play"]);
});

// Regression (2026-12-24, a game's lead): the slow way along began where the quick one had ended, so the last card was read first and "it goes back" to it.
test("a hand that a busy machine passes cards over in is read again from its first card, and nothing is said of it", async ({ page }) => {
  await open(page, "busy", false);
  expect((await mannersOf(page, { counts: [10] })).found).toEqual([]);
});

// Regression (2026-12-24, the same): one card's large face was held against another's better version, which stands beside it and is larger.
test("where a better version stands larger beside today's card, the place of the large one does not wander", async ({ page }) => {
  await open(page, "grown", true);
  expect((await mannersOf(page, { counts: [] })).found).toEqual([]);
});

// Regression (2026-12-24): of a game with rules of its own it was said that no hand could be laid, and then that nothing was wrong.
test("a hand that cannot be laid is said not to have been looked at, and nothing is said to be well with it", async ({ page }) => {
  await open(page, "own", false);
  const read = await mannersOf(page, { counts: [5, 9] }), why = "its hand: no saved page of it is a fight that holds cards in the way this command knows";
  expect(read).toEqual({ hands: [], lists: [], found: [], unread: [why] });
  expect(allWell(read)).toBeNull();
  expect(await cardManners(page, { counts: [5, 9] })).toEqual([`not looked at: ${why}`]);
});

for (const fault of ["covered", "wordless", "small", "flat", "wanders", "unmarked", "twice"] as const)
  test(`a list's fault is found by its name: ${fault}`, async ({ page }) => {
    await open(page, fault, true);
    expect(said((await mannersOf(page, { counts: [] })).found)).toEqual([fault]);
  });

test("a card whose press only picks it is known for one made better by the button beside the list", async ({ page }) => {
  await open(page, null, true, true);
  expect((await mannersOf(page, { counts: [] })).found).toEqual([]);
  await open(page, "unmarked", true, true);
  expect(said((await mannersOf(page, { counts: [] })).found)).toEqual(["unmarked"]);
});

test("what was found is said in a line for each kind, for whoever has a page open", async ({ page }) => {
  await open(page, "small", true);
  expect(await cardManners(page, { counts: [] })).toEqual(["small: the deck: words of 11.0 px on 6 of 6 cards; also the forge"]);
});
