// The intent chips, the plates and their tooltips in the built page (audit
// 5.3 C1; ui-v2 D1 to D8, section 8). The owner, 2026-12-04 (BRIEF 5.4): an
// intent is "a symbol and then 2x10", statuses sit under each character, and
// "if you hover over it you get a tooltip". The owner will not playtest, so:
// on every reference state the HP an end of turn takes from Augie is the
// heart tag's number, read off the page before and after (audit 5.6 item 7);
// every word a chip stands for opens on hover, on keyboard focus and on a
// long-press; and the states are photographed with a tooltip open into
// shots/v2/ at the three sizes.

import { writeFileSync } from "node:fs";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { ReferenceId } from "../../src/shared/hooks/reference.ts";
import { REFERENCES } from "../../src/shared/hooks/reference.ts";
import { hooks, shot, watchErrors } from "../../e2e/helpers.ts";
import type { CaseId, GameState, KitPiece, Observation } from "@yard/core";
import { SCHEMA, contentHash, createLog, initialRun, seed, startEncounter } from "@yard/core";
import { noir } from "@yard/content-noir";
import type { Measure } from "../../e2e/palette.ts";
import { GREY_PICTURES, measure, oneHue, skinOf } from "../../e2e/palette.ts";

const OUT = new URL("../out/shots/v2/", import.meta.url).pathname;
const SIZES = [
  { width: 1440, height: 900 },
  { width: 1280, height: 720 },
  { width: 1024, height: 768 },
] as const;

/** Opens a reference state, in skin B, the one the client draws (README "Skins"). */
async function open(page: Page, id: ReferenceId, size: { readonly width: number; readonly height: number } = SIZES[0], skin?: "A" | "B"): Promise<string[]> {
  const errors = watchErrors(page);
  await page.setViewportSize(size);
  await page.goto(`index.html?hooks=1${skin === undefined ? "" : `&skin=${skin}`}`);
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await page.evaluate((r) => (window as unknown as { __yard: { load(x: unknown): Promise<void> } }).__yard.load({ reference: r }), id);
  await hooks(page, (y) => y.settle());
  await page.evaluate(() => document.fonts.ready);
  await expect.poll(() => page.evaluate(() => [...document.images].every((i) => i.complete))).toBe(true);
  return errors;
}

const tip = (page: Page) => page.locator("[role=tooltip][data-tip-open]");

test("a chip's words open on hover, on keyboard focus and on a long-press, and a tap closes a pinned one", async ({ page }) => {
  const errors = await open(page, "v2-elite");
  // Hover: the Peacoat's two swings, the title the action and its 2×n, the line its total, the small line how it is made.
  const swings = page.locator("[data-intent-of] [data-chip-hits='2']").first();
  await swings.hover();
  await expect(tip(page)).toHaveAttribute("data-tip-open", /^Two Swings 2×\d+$/);
  await expect(tip(page)).toContainText("Hits you 2 times");
  await expect(tip(page)).toContainText("These numbers count");
  await page.mouse.move(2, 2);
  await expect(tip(page)).toHaveCount(0);
  // Keyboard: Tab reaches a plate and then its chips; focus opens the tooltip at once.
  await page.locator("[data-enemy-uid]").first().focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await expect(tip(page)).toHaveCount(1);
  await page.keyboard.press("Tab");
  await expect(tip(page)).toHaveCount(1);
  // Long-press with a finger on a status chip: pinned until the next tap anywhere.
  const status = page.locator("[data-enemy-uid] [data-status]").first();
  const box = (await status.boundingBox())!;
  await page.locator("body").evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await status.dispatchEvent("pointerdown", { pointerType: "touch", isPrimary: true, clientX: box.x + 4, clientY: box.y + 4 });
  await page.waitForTimeout(450);
  await status.dispatchEvent("pointerup", { pointerType: "touch", isPrimary: true });
  await expect(tip(page)).toHaveAttribute("data-pinned", "true");
  await expect(tip(page)).toContainText(/Drops by 1|Lasts the whole fight|as its turn starts|until the case ends/);
  // Where nothing is: the player's plate has words of its own, which a tap there opens in their place.
  await page.locator("body").dispatchEvent("pointerdown", { pointerType: "touch", isPrimary: true });
  await expect(tip(page)).toHaveCount(0);
  expect(errors).toEqual([]);
});

/** Opens one tooltip by keyboard focus (at once) and photographs it at every size. */
async function shootTip(page: Page, id: ReferenceId, name: string, sel: string): Promise<void> {
  for (const size of SIZES) {
    const errors = await open(page, id, size);
    await page.locator(sel).first().focus();
    // Focus from code is not :focus-visible; a Tab away and back is, as a player's would be.
    await page.keyboard.press("Tab");
    await page.keyboard.press("Shift+Tab");
    await expect(tip(page)).toHaveCount(1);
    await hooks(page, (y) => y.clock.freeze());
    await page.waitForTimeout(200);
    await page.screenshot({ path: `${OUT}${id}-${name}-${size.width}x${size.height}.png` });
    expect(errors).toEqual([]);
  }
}

test("photographs the tooltips on the elite: the two swings, a status, the heart tag", async ({ page }) => {
  await shootTip(page, "v2-elite", "tip-intent", "[data-intent-of] [data-chip-hits='2']");
  await shootTip(page, "v2-elite", "tip-status", "[data-enemy-uid] [data-status=exposed]");
  await shootTip(page, "v2-elite", "tip-heart", "[data-heart-tag]");
});

// Her Mark 4b (K5; rule 188): a trait in the status row from turn 1, drawn in code (a webbed hand, a brass helmet), its
// name and what it means under the pointer, with no count.
async function openFlood(page: Page): Promise<string[]> {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await page.evaluate(() => (window as unknown as { __yard: { load(x: unknown): Promise<void> } }).__yard.load({ firstTurn: "sluice_gate_nine" }));
  await hooks(page, (y) => y.settle());
  return errors;
}

test("Hale's and the Divers' traits stand in their status rows from turn 1, with no count, their words under the pointer", async ({ page }) => {
  const errors = await openFlood(page);
  const o = await page.evaluate(() => (window as unknown as { __yard: { observation(): Observation } }).__yard.observation());
  if (o.screen.view !== "encounter") throw new Error("not the flood");
  expect(o.screen.turn).toBe(1);
  for (const [enemy, trait] of [["mayor_hale", "amphibious"], ["diver", "diving_dress"]] as const) {
    const def = noir.content.enemies[enemy as keyof typeof noir.content.enemies]!.traits!.find((t) => t.id === trait)!;
    const uids = o.screen.enemies.filter((e) => e.enemy === enemy).map((e) => e.uid);
    expect(uids.length, enemy).toBeGreaterThan(0);
    for (const uid of uids) {
      const chip = page.locator(`[data-enemy-uid="${uid}"] [data-trait="${trait}"]`);
      await expect(chip, `${enemy} ${uid}`).toHaveCount(1);
      // No count: a trait never changes (rule 188).
      await expect(chip).toHaveText("");
      await expect(chip.locator(`[data-trait-glyph="${trait}"]`)).toHaveCount(1);
    }
    await page.locator(`[data-enemy-uid="${uids[0]}"] [data-trait="${trait}"]`).hover();
    await expect(tip(page)).toHaveAttribute("data-tip-open", def.name);
    await expect(tip(page)).toContainText(def.says);
    await shot(page, `flood-trait-${trait}`);
    await page.mouse.move(2, 2);
  }
  // Nobody else wears one.
  await expect(page.locator("[data-trait]")).toHaveCount(o.screen.enemies.filter((e) => e.enemy === "mayor_hale" || e.enemy === "diver").length);
  await hooks(page, (y) => y.settled());
  await shot(page, "flood-turn-1");
  expect(errors).toEqual([]);
});


// Her Mark 4c (K4; rules 189-193): every piece the kit can hold names itself under the pointer on the run bar's slot
// (its name is where it came from, the content's words), and a lead's find on its pin goes the day the kit would no
// longer take it (rule 190: a full kit refuses a non-elite's find).
async function openKit(page: Page, kit: readonly KitPiece[], leads: readonly string[]): Promise<void> {
  const run = initialRun(noir, { seed: seed(5), difficulty: "regular", forced: {}, hp: noir.content.economy.maxHp, gold: 0, relics: [], flags: [] });
  run.act = 3;
  run.day = 4;
  run.kit = [...kit];
  run.leads = leads.map((lead) => ({ lead: lead as GameState["run"]["leads"][number]["lead"], lastDay: 7, soured: false }));
  run.offered = run.leads.map((l) => l.lead);
  run.actLog = { ...run.actLog, followed: 1 };
  const save: GameState = { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } };
  await page.evaluate((s) => (window as unknown as { __yard: { loadSave(s: unknown): Promise<void> } }).__yard.loadSave(s), save as unknown);
  await hooks(page, (y) => y.settle());
}

/** Every piece content can put in the kit: each case's find, each carried piece, the boss's top-up. */
function everyPiece(): KitPiece[] {
  const c = noir.content;
  const out: KitPiece[] = [];
  for (const k of Object.values(c.cases)) if (k.find !== undefined) out.push({ ...k.find, from: k.id, elite: k.tier === "elite" });
  for (const a of c.acts) for (const x of a.carried ?? []) out.push({ ...x.find, from: "carried", elite: false });
  for (const a of c.acts) for (const [kind, name] of Object.entries(a.boss.topUp ?? {})) out.push({ kind: kind as KitPiece["kind"], name, from: "topUp", elite: false });
  return out;
}

test("every piece of the kit names itself under the pointer on the run bar, and a pin's piece goes the day the kit fills", async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  const pieces = everyPiece();
  expect(pieces.length).toBeGreaterThanOrEqual(16);
  for (const p of pieces) {
    await openKit(page, [p], []);
    const slot = page.locator(`[data-region=kit] [data-kit-piece="${p.kind}"]`);
    await expect(slot, p.name).toHaveCount(1);
    await expect(slot.locator("img"), p.name).toHaveAttribute("data-asset-status", "real");
    await slot.hover();
    await expect(tip(page), p.name).toHaveAttribute("data-tip-open", p.name);
    await page.mouse.move(2, 2);
  }
  // A lead whose case gives a chalk, with room in the kit: its pin carries the chalk beside its pay, named.
  const book = pieces.find((p) => p.kind === "book")!;
  const [bell, candle, chant] = (["bell", "candle", "chant"] as const).map((k) => pieces.find((p) => p.kind === k && !p.elite)!);
  const rain = "a3_1_the_man_in_the_rain";
  await openKit(page, [book, bell!], [rain]);
  await page.keyboard.press("m");
  const find = page.locator(`[data-pin="${rain}"] [data-pin-find="chalk"]`);
  await expect(find).toHaveCount(1);
  await shot(page, "kit-pin-find");
  // The kit full (three besides the book): the same lead's pin has no piece, its 15 gold the receipt's.
  await openKit(page, [book, bell!, candle!, chant!], [rain]);
  await page.keyboard.press("m");
  await expect(page.locator(`[data-pin="${rain}"]`)).toHaveCount(1);
  await expect(page.locator(`[data-pin="${rain}"] [data-pin-find]`)).toHaveCount(0);
  await page.keyboard.press("Escape");
  await hooks(page, (y) => y.settled());
  await shot(page, "kit-office-four");
  expect(errors).toEqual([]);
});

// Her Mark 4c (R5, K4; BUILD-WORDS C8: no case card lists them): the exhibits that started Serve the papers are named
// under its pointer, each by its name, and the Ball's step wears no piece.
test("names the exhibits that started Serve the papers under its pointer", async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  // Her Mark 4d (C1, item 2): Big Sal's page is the eighth exhibit, and each exhibit is named, never by its id.
  const flags = ["letter_found", "sorkin_tickets", "sal_page", "survey_read", "lapel_lamp"].filter((f) => noir.content.flags[f as keyof typeof noir.content.flags] !== undefined);
  const run = initialRun(noir, { seed: seed(3), difficulty: "regular", forced: {}, hp: noir.content.economy.maxHp, gold: 0, relics: [], flags: flags as GameState["run"]["flags"] });
  run.act = 3;
  run.day = 1;
  const state: GameState = { schema: SCHEMA, contentHash: contentHash(noir.content), run, screen: { screen: "board" } };
  startEncounter({ game: noir, state, log: createLog(false) }, { caseId: "the_civic_improvement_ball" as CaseId, soured: false, street: null });
  await page.evaluate((s) => (window as unknown as { __yard: { loadSave(s: unknown): Promise<void> } }).__yard.loadSave(s), state as unknown);
  await hooks(page, (y) => y.settle());
  const o = await page.evaluate(() => (window as unknown as { __yard: { observation(): Observation } }).__yard.observation());
  if (o.screen.view !== "encounter") throw new Error("not the Ball");
  const serve = o.screen.beats[0]!.steps.find((s) => s.key === "serve_the_papers")!;
  expect(serve.startedBy?.length ?? 0).toBeGreaterThan(0);
  const names = Object.values(noir.content.flags).flatMap((f) => (f.name === undefined ? [] : [f.name]));
  for (const n of serve.startedBy!) expect(names, n).toContain(n);
  expect(serve.startedBy).toContain(noir.content.flags["sal_page" as keyof typeof noir.content.flags]!.name);
  const tile = page.locator('[data-step-key="serve_the_papers"]');
  await expect(tile).toHaveAttribute("data-started", String(serve.startedBy!.length));
  await expect(tile.locator("[data-tile-piece]")).toHaveCount(0);
  await tile.hover();
  for (const name of serve.startedBy!) await expect(tip(page).locator(`[data-started-by="${name}"]`), name).toHaveCount(1);
  await shot(page, "ball-exhibits");
  expect(errors).toEqual([]);
});
