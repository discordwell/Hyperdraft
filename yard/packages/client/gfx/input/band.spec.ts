// The case band (audit 5.3 C2; ui-v2 D9 to D11, ui-v2-additions sections 2
// and 3) in the built page. The owner, 2026-12-04 (BRIEF 5.4): "there are way
// too many words", "I don't want a timer", and each case says whether its
// steps go "concurrently or ... in parallel". Each moment is photographed at
// the three sizes into shots/v2/, and what the page shows is checked against
// the engine: steps open together are lit together, a staged spend's ghost
// pips are where its symbols land when the turn ends, the fist stands only
// once the last wave is in, and no word on the band but the open steps' names.

import { mkdirSync, writeFileSync } from "node:fs";
import type { Locator, Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import type { GameState, LeadId, Observation } from "@yard/core";
import { actElites, contentHash } from "@yard/core";
import { noir } from "@yard/content-noir";
import { frameObs } from "./frames.ts";
import type { ReferenceId } from "../../src/shared/hooks/reference.ts";
import { REFERENCES } from "../../src/shared/hooks/reference.ts";
import { hooks, watchErrors } from "../../e2e/helpers.ts";
import type { Measure } from "../../e2e/palette.ts";
import { GREY_PICTURES, measure, oneHue, skinOf } from "../../e2e/palette.ts";

const OUT = new URL("../out/shots/v2/", import.meta.url).pathname;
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

/**
 * A glyph against what it sits on: WCAG's contrast of its colour with the first painted background under it (its own,
 * or an ancestor's), and whether its cut lines, where it has any, are drawn. Regression (Her Mark 4a's look, finding 4): the hot tip drew
 * cream on cream paper on the lead card and the map pin, and on the band its cuts were not drawn (a yellow blob).
 */
async function glyphOn(mark: Locator): Promise<{ readonly ratio: number; readonly cut: boolean }> {
  return mark.evaluate((el) => {
    const rgb = (c: string): number[] => (c.match(/[\d.]+/g) ?? []).map(Number);
    const lum = (c: number[]): number => {
      const f = (v: number): number => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
      return 0.2126 * f(c[0]!) + 0.7152 * f(c[1]!) + 0.0722 * f(c[2]!);
    };
    const fg = rgb(getComputedStyle(el).color);
    let bg: number[] | null = null;
    for (let at: Element | null = el; at !== null && bg === null; at = at.parentElement) {
      const c = rgb(getComputedStyle(at).backgroundColor);
      if (c.length >= 3 && (c[3] ?? 1) > 0.5) bg = c;
    }
    const [a, b] = [lum(fg), lum(bg ?? [0, 0, 0])];
    const cuts = [...el.querySelectorAll("svg *")].filter((x) => x.getAttribute("stroke") === "var(--cut)");
    const cut = cuts.every((x) => !["none", ""].includes(getComputedStyle(x).stroke));
    return { ratio: (Math.max(a, b) + 0.05) / (Math.min(a, b) + 0.05), cut };
  });
}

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

const EXTRA: readonly { readonly name: string; readonly spec: unknown }[] = [
  { name: "two-way", spec: { example: "client-two-way", at: "end" } },
  { name: "rival-meter", spec: { example: "client-sorkin-runner", at: "start" } },
  { name: "optional", spec: { example: "client-pier-nine", at: "start" } },
  { name: "optional-rival", spec: { example: "optional-rival-rewrite", at: "start" } },
  { name: "on-fill-done", spec: { example: "client-viaduct-filled", at: "end" } },
];

const tip = (page: Page) => page.locator("[role=tooltip]");

test("a tile's words open on hover, on keyboard focus and on a long-press; the band's own on its edge", async ({ page }) => {
  const errors = await open(page, { reference: "v2-first-turn" }, SIZES[0]);
  const e = enc(await hooks(page, (y) => y.observation()));
  const [who, floor] = e.beats[0]!.steps;
  // Hover: the step's name and what it asks; the tray draws who it is open with, so the words no longer say it (the
  // words build's cold look, 2026-12-09).
  await page.locator(`[data-step-key="${who!.key}"]`).hover();
  await expect(tip(page)).toHaveAttribute("data-tip-open", who!.name);
  await expect(tip(page)).toContainText(`${who!.text}.`);
  await expect(tip(page)).not.toContainText(`Open together with “${floor!.name}”`);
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
  await expect(tip(page)).toContainText(`${e.beats[1]!.steps[0]!.text}.`);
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
  // The words table (2026-12-09): a case passed by fighting is stamped CASE CLOSED, as one closed by its steps.
  const stamp = page.locator("[data-fx=stamp]", { hasText: "CASE CLOSED" });
  await stamp.waitFor({ timeout: 15_000 });
  await snap(page, "passed", SIZES[0]);
  await hooks(page, (y) => y.settle());
  expect(errors).toEqual([]);
});

// R7 with K6 (story v2 BUILD K6; story v3 10.3; Her Mark 4a, 2026-12-09): every optional step pays something small, its
// glyph after the tile shows the pay, and its words say what it pays and no more ("The case never needs it." went). Each
// kind on its own case's first turn: gold, a heal, a card beside a flag, the hot tip, gold beside a flag.
const PAYS: readonly { readonly name: string; readonly case: string; readonly marks: readonly string[]; readonly pay: string }[] = [
  { name: "gold", case: "a_truck_off_pier_nine_act1", marks: ["coin"], pay: "10 gold." },
  { name: "heal", case: "coffee_in_the_jungle_act1", marks: ["heal"], pay: "You get 4 HP back." },
  { name: "card", case: "the_jungle_under_the_viaduct", marks: ["gift", "clue"], pay: "A card. In the casebook: " },
  { name: "tip", case: "rosa_hears_things", marks: ["tip"], pay: "Tomorrow brings a lead ringed in red, for one day only." },
  { name: "flag", case: "ashworth_study", marks: ["coin", "clue"], pay: "10 gold. In the casebook: " },
];

test("an optional step's pay of each kind: its glyphs after the tile, and its words without 'never needs'", async ({ page }) => {
  for (const p of PAYS) {
    const errors = await open(page, { firstTurn: p.case }, SIZES[0]);
    const o = enc(await hooks(page, (y) => y.observation()));
    expect(o.optional, p.case).not.toBe(null);
    const marks = await page.locator("[data-band] .enc-reward").evaluateAll((els) => els.map((e) => (e as HTMLElement).dataset["reward"]));
    expect(marks, p.name).toEqual(p.marks);
    // Each mark reads against the band, its cuts drawn (WCAG 1.4.11: 3 to 1 for a graphic).
    for (const m of await page.locator("[data-band] .enc-reward").all()) {
      const on = await glyphOn(m);
      expect(on.ratio, `${p.name} ${await m.getAttribute("data-reward")}`).toBeGreaterThanOrEqual(3);
      expect(on.cut, `${p.name} ${await m.getAttribute("data-reward")}`).toBe(true);
    }
    await page.locator(`[data-band] [data-step-key="${o.optional!.key}"]`).focus();
    await page.keyboard.press("Tab");
    await page.keyboard.press("Shift+Tab");
    await expect(tip(page)).toHaveAttribute("data-tip-open", `${o.optional!.name} · optional`);
    await expect(tip(page)).toContainText(`If it fills: ${p.pay}`);
    await expect(tip(page)).not.toContainText("never needs");
    await page.waitForTimeout(150);
    for (const size of SIZES) {
      await page.setViewportSize(size);
      await page.waitForTimeout(150);
      await snap(page, `optional-pays-${p.name}`, size);
    }
    expect(errors).toEqual([]);
  }
});

/**
 * The day a hot tip's elite arrives (rule 187): an office frame of real play, its board given the act's next elite not
 * yet offered as the tip's lead, open today only. A state made for the test, carrying this build's content hash.
 */
function boardWithTip(): { readonly save: GameState; readonly lead: LeadId } {
  const f = frameObs(["screen:office"], (o) => o.screen.view === "board" && o.screen.mustFollow === null && o.run.day < 11);
  const s = structuredClone(f.save);
  const lead = actElites(noir, s.run).find((l) => !s.run.offered.includes(l) && !s.run.leads.some((x) => x.lead === l));
  if (lead === undefined) throw new Error("the frame's act has no elite left to tip");
  s.run.offered.push(lead);
  s.run.leads.push({ lead, lastDay: s.run.day, soured: false, tip: true });
  return { save: { ...s, contentHash: contentHash(noir.content) }, lead };
}

test("the board on the day a hot tip's elite arrives: its card marked today only, in the story's words", async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize(SIZES[0]);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  const { save, lead } = boardWithTip();
  await page.evaluate((s) => (window as unknown as { __yard: { loadSave(s: unknown): Promise<void> } }).__yard.loadSave(s), save as unknown);
  const o = await hooks(page, (y) => y.observation());
  if (o.screen.view !== "board") throw new Error("not on the board");
  expect(o.screen.leads.find((l) => l.lead === lead)).toMatchObject({ tip: true, lastDay: o.run.day, goesCold: { cold: "vanishes" } });
  await page.keyboard.press("Escape");
  await page.keyboard.press("f");
  await expect(page.locator("[data-region=case-file]")).toBeVisible();
  const mark = page.locator(`[data-lead-id="${lead}"] [data-hot-tip="true"]`);
  await expect(mark).toHaveCount(1);
  expect((await glyphOn(mark)).ratio, "the lead card's tip mark").toBeGreaterThanOrEqual(3);
  await mark.hover();
  await expect(tip(page)).toHaveAttribute("data-tip-open", "Hot tip, today only");
  await expect(tip(page)).toContainText("Follow it today, or it is gone for the rest of the act.");
  await page.waitForTimeout(150);
  await snap(page, "board-hot-tip", SIZES[0]);
  // The map's pin carries it too, on its paper tag.
  await page.keyboard.press("Escape");
  await page.keyboard.press("m");
  const pin = page.locator(`[data-pin-tag="${lead}"] [data-hot-tip="true"]`);
  await expect(pin).toHaveCount(1);
  expect((await glyphOn(pin)).ratio, "the map pin's tip mark").toBeGreaterThanOrEqual(3);
  expect(errors).toEqual([]);
});
