// The case band (audit 5.3 C2; ui-v2 D9 to D11, ui-v2-additions sections 2
// and 3) in the built page. The owner, 2026-12-04 (BRIEF 5.4): "there are way
// too many words", "I don't want a timer", and each case says whether its
// steps go "concurrently or ... in parallel". Each moment is photographed at
// the three sizes into shots/v2/, and what the page shows is checked against
// the engine: steps open together are lit together, a staged spend's ghost
// pips are where its symbols land when the turn ends, the fist stands only
// once the last wave is in, and no word on the band but the open steps' names.

import { mkdirSync, writeFileSync } from "node:fs";
import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { Observation } from "@yard/core";
import type { ReferenceId } from "../src/shared/hooks/reference.ts";
import { REFERENCES } from "../src/shared/hooks/reference.ts";
import { hooks, watchErrors } from "./helpers.ts";
import type { Measure } from "./palette.ts";
import { GREY_PICTURES, measure, oneHue, skinOf } from "./palette.ts";

const OUT = new URL("../shots/v2/", import.meta.url).pathname;
const SIZES = [
  { width: 1440, height: 900 },
  { width: 1280, height: 720 },
  { width: 1024, height: 768 },
] as const;
type Size = (typeof SIZES)[number];

type Yard = { load(x: unknown): Promise<void>; stage(u: readonly number[]): void; act(k: string): Promise<{ ok: boolean }> };

async function open(page: Page, spec: unknown, size: Size): Promise<string[]> {
  const errors = watchErrors(page);
  await page.setViewportSize(size);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await page.evaluate((s) => (window as unknown as { __yard: Yard }).__yard.load(s), spec);
  await hooks(page, (y) => y.settle());
  await page.evaluate(() => document.fonts.ready);
  await expect.poll(() => page.evaluate(() => [...document.images].every((i) => i.complete))).toBe(true);
  await hooks(page, (y) => y.clock.freeze());
  await page.waitForTimeout(200);
  return errors;
}

async function snap(page: Page, name: string, size: Size): Promise<void> {
  mkdirSync(OUT, { recursive: true });
  await page.screenshot({ path: `${OUT}band-${name}-${size.width}x${size.height}.png` });
}

const enc = (o: Observation) => {
  if (o.screen.view !== "encounter") throw new Error("not an encounter");
  return o.screen;
};

/** Every tile the band draws: its step, whether it is lit, filled, and its pips as placed, ghosts and count. */
async function tiles(page: Page) {
  return page.locator("[data-band] [data-step-key]").evaluateAll((els) =>
    els.map((t) => {
      const pips = t.querySelector<HTMLElement>("[data-pips]");
      const [placed, count] = (pips?.dataset["pips"] ?? "0/0").split("/").map(Number);
      return {
        key: (t as HTMLElement).dataset["stepKey"]!,
        optional: (t as HTMLElement).dataset["optional"] === "true",
        lit: (t as HTMLElement).dataset["current"] === "true",
        filled: (t as HTMLElement).dataset["filled"] === "true",
        placed: placed!,
        count: count!,
        ghost: Number(pips?.dataset["ghost"] ?? 0),
        tray: t.closest("[data-tray]") !== null,
      };
    }),
  );
}

for (const ref of REFERENCES) {
  test(`${ref.id}: the band at three sizes (${ref.title})`, async ({ page }) => {
    for (const size of SIZES) {
      const errors = await open(page, { reference: ref.id satisfies ReferenceId }, size);
      await snap(page, ref.id, size);
      expect(errors).toEqual([]);
    }
  });
}

const EXTRA: readonly { readonly name: string; readonly spec: unknown }[] = [
  { name: "two-way", spec: { example: "client-two-way", at: "end" } },
  { name: "rival-meter", spec: { example: "client-sorkin-runner", at: "start" } },
  { name: "optional", spec: { example: "client-pier-nine", at: "start" } },
  { name: "optional-rival", spec: { example: "optional-rival-rewrite", at: "start" } },
  { name: "on-fill-done", spec: { example: "client-viaduct-filled", at: "end" } },
];

for (const x of EXTRA) {
  test(`${x.name}: the band at three sizes`, async ({ page }) => {
    for (const size of SIZES) {
      const errors = await open(page, x.spec, size);
      await snap(page, x.name, size);
      expect(errors).toEqual([]);
    }
  });
}

test("steps open together are lit together, in one tray, and the beat after them waits", async ({ page }) => {
  await open(page, { reference: "v2-first-turn" }, SIZES[0]);
  const t = await tiles(page);
  const e = enc(await hooks(page, (y) => y.observation()));
  const open1 = e.beats.find((b) => b.state === "open")!;
  expect(open1.steps.length).toBe(2);
  expect(t.filter((x) => x.lit).map((x) => x.key)).toEqual(open1.steps.map((s) => s.key));
  expect(t.filter((x) => x.lit).every((x) => x.tray)).toBe(true);
  expect(t.filter((x) => !x.lit).map((x) => x.key)).toEqual(e.beats.filter((b) => b.state === "locked").flatMap((b) => b.steps.map((s) => s.key)));
  for (const s of open1.steps) await expect(page.locator(`[data-step-key="${s.key}"]`)).toBeVisible();
});

test("a staged spend's ghost pips are where its symbols land when the turn ends, on every reference state", async ({ page }) => {
  let checked = 0;
  for (const ref of REFERENCES) {
    await open(page, { reference: ref.id }, SIZES[0]);
    const o = await hooks(page, (y) => y.observation());
    // The spend that puts the most on the case: the end of turn a player staging two cards makes.
    const ends = o.legal.filter((l) => l.action.t === "endTurn" && l.action.spend.length > 0 && !l.action.optionalFirst);
    if (ends.length === 0) continue;
    const end = ends.reduce((a, b) => ((b.action.t === "endTurn" ? b.action.spend.length : 0) > (a.action.t === "endTurn" ? a.action.spend.length : 0) ? b : a));
    if (end.action.t !== "endTurn") continue;
    await page.evaluate((u) => (window as unknown as { __yard: Yard }).__yard.stage(u), end.action.spend);
    await page.waitForTimeout(120);
    const before = await tiles(page);
    const ghosts = before.reduce((n, x) => n + x.ghost, 0);
    await snap(page, `${ref.id}-staged`, SIZES[0]);
    await hooks(page, (y) => y.clock.release());
    const r = await page.evaluate((k) => (window as unknown as { __yard: Yard }).__yard.act(k), end.key);
    expect(r.ok).toBe(true);
    await hooks(page, (y) => y.settle());
    const after = await hooks(page, (y) => y.observation());
    if (after.screen.view !== "encounter") continue;
    const now = new Map(after.screen.beats.flatMap((b) => b.steps).map((s) => [s.key, s.placed]));
    for (const x of before) {
      if (x.optional || x.count === 0) continue;
      expect(now.get(x.key as never), `${ref.id}: ${x.key}, ${x.placed} placed and ${x.ghost} ghosts`).toBe(Math.min(x.count, x.placed + x.ghost));
    }
    checked += ghosts;
  }
  expect(checked).toBeGreaterThan(0);
});

const tip = (page: Page) => page.locator("[role=tooltip]");

test("a tile's words open on hover, on keyboard focus and on a long-press; the band's own on its edge", async ({ page }) => {
  const errors = await open(page, { reference: "v2-first-turn" }, SIZES[0]);
  const e = enc(await hooks(page, (y) => y.observation()));
  const [who, floor] = e.beats[0]!.steps;
  // Hover: the step's name, what it asks and who it is open with.
  await page.locator(`[data-step-key="${who!.key}"]`).hover();
  await expect(tip(page)).toHaveAttribute("data-tip-open", who!.name);
  await expect(tip(page)).toContainText(`${who!.text}.`);
  await expect(tip(page)).toContainText(`Open together with “${floor!.name}”, in any order.`);
  await page.mouse.move(700, 450);
  await expect(tip(page)).toHaveCount(0);
  // Keyboard: Tab from the band's panel reaches its first tile; focus opens the tooltip at once.
  await page.locator("[data-band]").focus();
  await page.keyboard.press("Tab");
  await page.keyboard.press("Shift+Tab");
  await expect(tip(page)).toHaveAttribute("data-tip-open", e.case.name);
  await page.keyboard.press("Tab");
  await expect(tip(page)).toHaveAttribute("data-tip-open", who!.name);
  // Long-press with a finger on the locked tile: pinned until the next tap anywhere.
  const locked = page.locator(`[data-step-key="${e.beats[1]!.steps[0]!.key}"]`);
  const box = (await locked.boundingBox())!;
  await page.locator("body").evaluate(() => (document.activeElement as HTMLElement | null)?.blur());
  await locked.dispatchEvent("pointerdown", { pointerType: "touch", isPrimary: true, clientX: box.x + 4, clientY: box.y + 4 });
  await page.waitForTimeout(450);
  await locked.dispatchEvent("pointerup", { pointerType: "touch", isPrimary: true });
  await expect(tip(page)).toHaveAttribute("data-pinned", "true");
  await expect(tip(page)).toContainText(`Opens when ${who!.name} and ${floor!.name} are done.`);
  await page.locator("[data-region=player-plate]").dispatchEvent("pointerdown", { pointerType: "touch", isPrimary: true });
  await expect(tip(page)).toHaveCount(0);
  // A click opens the step's panel, as a plate's does.
  await page.locator(`[data-step-key="${floor!.key}"]`).click();
  await expect(page.locator("[data-region=inspect]")).toContainText(floor!.name.toUpperCase());
  expect(errors).toEqual([]);
});

/** Opens one tile's tooltip by keyboard focus and photographs it at every size. */
async function shootTip(page: Page, spec: unknown, name: string, sel: string): Promise<void> {
  for (const size of SIZES) {
    const errors = await open(page, spec, size);
    await page.locator(sel).first().focus();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Shift+Tab");
    await expect(tip(page)).toHaveCount(1);
    await page.waitForTimeout(150);
    await snap(page, name, size);
    expect(errors).toEqual([]);
  }
}

test("photographs the tooltips of a step with an on-fill, the two-way step and the rival's meter", async ({ page }) => {
  await shootTip(page, { reference: "v2-boss" }, "tip-on-fill", "[data-band] [data-step-key][data-current=true]");
  await shootTip(page, { example: "client-two-way", at: "end" }, "tip-two-way", "[data-band] [data-step-key][data-current=true]");
  await shootTip(page, { example: "client-sorkin-runner", at: "start" }, "tip-meter", "[data-band] [data-region=rival]");
  await shootTip(page, { reference: "v2-tell-after" }, "tip-fist", "[data-band] [data-fist]");
});

// The band's colours (the owner, 2026-12-03: "all of your designs are primarily orange/black. Go for authentic pupl
// novel cover"): the panel with its tiles and tabs, the pictures and faces on flat grey, by ui-v2 section 10's buckets
// (e2e/palette.ts); written to shots/v2/palette-band.json.
test("the band stays in the skin's palette, not orange and black", async ({ page }) => {
  const rows: { name: string; m: Measure }[] = [];
  const states: readonly { readonly name: string; readonly spec: unknown }[] = [...REFERENCES.map((r) => ({ name: r.id, spec: { reference: r.id } })), ...EXTRA];
  for (const st of states) {
    const errors = await open(page, st.spec, SIZES[0]);
    await page.addStyleTag({ content: GREY_PICTURES });
    await page.waitForTimeout(150);
    // The panel and its tabs, which hang under it.
    const boxes = await page.locator("[data-band], [data-band] .enc-tab").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON() as DOMRect));
    const x = Math.min(...boxes.map((b) => b.left));
    const y = Math.min(...boxes.map((b) => b.top));
    const m = await measure(page, { x, y, width: Math.max(...boxes.map((b) => b.right)) - x, height: Math.max(...boxes.map((b) => b.bottom)) - y });
    rows.push({ name: st.name, m });
    if ((await skinOf(page)) === "A") expect(oneHue(m), `${st.name}: skin A's ink, paper and spot colour, ${JSON.stringify(m.byHue)}`).toBe(true);
    else {
      expect(m.byHue["orange"]!, `${st.name}: orange among the saturated`).toBeLessThan(3);
      expect(m.nearBlack, `${st.name}: near-black`).toBeLessThan(12);
    }
    expect(errors).toEqual([]);
  }
  mkdirSync(OUT, { recursive: true });
  writeFileSync(`${OUT}palette-band.json`, `${JSON.stringify(rows, null, 1)}\n`);
});

// Rule 181 (the owner, 2026-12-04: "If you beat them you don't get anything extra but you can pass just by fighting"):
// the wiki's passed-by-fighting example before its last blow, the fist lit with a hat for each of the last wave, then
// the blow at normal speed and PASSED stamped over the band.
test("a case passed by fighting: the fist lit before the last blow, PASSED stamped over the band", async ({ page }) => {
  const errors = await open(page, { example: "passed-by-fighting", at: 2 }, SIZES[0]);
  await expect(page.locator("[data-band] [data-fist='3']")).toBeVisible();
  await snap(page, "passed-before", SIZES[0]);
  const o = await hooks(page, (y) => y.observation());
  const brawl = enc(o).hand.find((h) => h.name === "Bar Brawl")!;
  const key = o.legal.find((l) => l.action.t === "play" && l.action.card === brawl.uid)!.key;
  await hooks(page, (y) => y.setSpeed("normal"));
  await hooks(page, (y) => y.clock.release());
  await page.evaluate((k) => void (window as unknown as { __yard: Yard }).__yard.act(k), key);
  const stamp = page.locator("[data-fx=stamp]", { hasText: "PASSED" });
  await stamp.waitFor({ timeout: 15_000 });
  await snap(page, "passed", SIZES[0]);
  await hooks(page, (y) => y.settle());
  expect(errors).toEqual([]);
});
