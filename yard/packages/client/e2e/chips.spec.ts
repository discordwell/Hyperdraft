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
import type { ReferenceId } from "../src/shared/hooks/reference.ts";
import { REFERENCES } from "../src/shared/hooks/reference.ts";
import { hooks, watchErrors } from "./helpers.ts";

const OUT = new URL("../shots/v2/", import.meta.url).pathname;
const SIZES = [
  { width: 1440, height: 900 },
  { width: 1280, height: 720 },
  { width: 1024, height: 768 },
] as const;

async function open(page: Page, id: ReferenceId, size: { readonly width: number; readonly height: number } = SIZES[0], skin: "A" | "B" = "B"): Promise<string[]> {
  const errors = watchErrors(page);
  await page.setViewportSize(size);
  await page.goto(`index.html?hooks=1&skin=${skin}`);
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await page.evaluate((r) => (window as unknown as { __yard: { load(x: unknown): Promise<void> } }).__yard.load({ reference: r }), id);
  await hooks(page, (y) => y.settle());
  await page.evaluate(() => document.fonts.ready);
  await expect.poll(() => page.evaluate(() => [...document.images].every((i) => i.complete))).toBe(true);
  return errors;
}

const tip = (page: Page) => page.locator("[role=tooltip][data-tip-open]");

for (const ref of REFERENCES) {
  test(`${ref.id}: ending the turn takes the heart tag's HP from Augie, read off the page`, async ({ page }) => {
    const errors = await open(page, ref.id);
    const plate = page.locator("[data-region=player-plate]");
    const before = Number(await plate.locator("[data-hp]").getAttribute("data-hp"));
    const tag = plate.locator("[data-heart-tag]");
    const loss = (await tag.count()) === 0 ? 0 : Number(await tag.getAttribute("data-heart-tag"));
    // Each chip's number is what the observation's part says (displayed.ts compares the rest in a played run).
    const o = await hooks(page, (y) => y.observation());
    if (o.screen.view !== "encounter") throw new Error("not an encounter");
    for (const e of o.screen.enemies) {
      const hits = (e.intent?.parts ?? []).flatMap((p) => (p.part === "hit" && p.hits > 0 ? [`${p.perHit}x${p.hits}`] : []));
      const drawn = await page.locator(`[data-intent-of="${e.uid}"] [data-chip-hit]`).evaluateAll((els) => els.map((c) => `${(c as HTMLElement).dataset["chipHit"]}x${(c as HTMLElement).dataset["chipHits"]}`).filter((x) => !x.endsWith("x0")));
      expect(drawn, `${e.name} ${e.uid}`).toEqual(hits);
    }
    const key = o.legal.find((l) => l.action.t === "endTurn" && l.action.spend.length === 0)!.key;
    const r = await page.evaluate((k) => (window as unknown as { __yard: { act(k: string): Promise<{ ok: boolean }> } }).__yard.act(k), key);
    expect(r.ok).toBe(true);
    await hooks(page, (y) => y.settle());
    const after = Number(await page.locator("[data-region=player-plate] [data-hp]").getAttribute("data-hp"));
    expect(before - after, `${ref.id}: HP lost against the tag of ${loss}`).toBe(Math.min(before, loss));
    expect(errors).toEqual([]);
  });
}

test("a chip's words open on hover, on keyboard focus and on a long-press, and a tap closes a pinned one", async ({ page }) => {
  const errors = await open(page, "v2-elite");
  // Hover: the Peacoat's two swings, the title the action and its 2×n, the line its total, the small line how it is made.
  const swings = page.locator("[data-intent-of] [data-chip-hits='2']").first();
  await swings.hover();
  await expect(tip(page)).toHaveAttribute("data-tip-open", /^Two Swings 2×\d+$/);
  await expect(tip(page)).toContainText("2 hits of");
  await expect(tip(page)).toContainText("Counts");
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
  await expect(tip(page)).toContainText(/Drops by 1|Lasts the whole fight|as its turn starts/);
  await page.locator("[data-region=player-plate]").dispatchEvent("pointerdown", { pointerType: "touch", isPrimary: true });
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

// Big Sal's office after the marked Goon's turn: Big Sal's chips beside his head, a Grab with its rider, a number
// marked by then, and the chips of an action that would do nothing now dashed with 0 (rule 155) when the night deals
// one. Photographed at the three sizes; no chip over a face is checked in verify-b.spec.ts.
test("photographs Big Sal's office with the marked Goon", async ({ page }) => {
  for (const size of SIZES) {
    const errors = watchErrors(page);
    await page.setViewportSize(size);
    await page.goto("index.html?hooks=1");
    await hooks(page, (y) => y.ready());
    await hooks(page, (y) => y.setSpeed("instant"));
    await hooks(page, (y) => y.load({ example: "client-marked-goon", at: "end" }));
    await hooks(page, (y) => y.settle());
    await page.evaluate(() => document.fonts.ready);
    await expect.poll(() => page.evaluate(() => [...document.images].every((i) => i.complete))).toBe(true);
    await hooks(page, (y) => y.clock.freeze());
    await page.waitForTimeout(200);
    await page.screenshot({ path: `${OUT}marked-goon-${size.width}x${size.height}.png` });
    expect(errors).toEqual([]);
  }
});

// Skin A (the ink skin) draws the same chips and plates through the same components in its own tokens: its plates are
// paper panels (skin.ts `parts.plates`). Not designed here; it must not break.
test("skin A draws every chip row, the plates and the heart tag", async ({ page }) => {
  for (const id of ["v2-elite", "v2-cellar"] as const) {
    const errors = await open(page, id, SIZES[0], "A");
    const o = await hooks(page, (y) => y.observation());
    if (o.screen.view !== "encounter") throw new Error("not an encounter");
    await expect(page.locator("[data-intent-of]")).toHaveCount(o.screen.enemies.length);
    await expect(page.locator("[data-enemy-uid]")).toHaveCount(o.screen.enemies.length);
    await expect(page.locator("[data-region=player-plate] [data-heart-tag]")).toHaveCount(1);
    await hooks(page, (y) => y.clock.freeze());
    await page.screenshot({ path: `${OUT}A-${id}-1440x900.png` });
    expect(errors).toEqual([]);
  }
});

// The palette (the owner, 2026-12-03: "all of your designs are primarily orange/black. Go for authentic pupl novel
// cover"): each reference state photographed with every painting, sprite, face and card picture hidden on flat grey,
// as ui-v2 section 10 measured its mocks, and each remaining pixel classed by ui-v2's buckets. Saturated: HSV
// saturation at least 0.35 and value at least 0.25; near-black: value under 0.2; hue buckets red 345 to 15 degrees,
// orange 15 to 45, yellow 45 to 70, blue-slate 170 to 260. Measured over the whole interface and over the chips and
// plates alone; written to shots/v2/palette.json.
type Measure = { readonly pixels: number; readonly nearBlack: number; readonly saturated: number; readonly byHue: Readonly<Record<string, number>> };

async function measure(page: Page, clip: { readonly x: number; readonly y: number; readonly width: number; readonly height: number } | null): Promise<Measure> {
  const png = (await page.screenshot(clip === null ? {} : { clip })).toString("base64");
  return page.evaluate(async (b64) => {
    const img = new Image();
    img.src = `data:image/png;base64,${b64}`;
    await img.decode();
    const c = document.createElement("canvas");
    c.width = img.width;
    c.height = img.height;
    const g = c.getContext("2d")!;
    g.drawImage(img, 0, 0);
    const d = g.getImageData(0, 0, c.width, c.height).data;
    let pixels = 0;
    let nearBlack = 0;
    let saturated = 0;
    const byHue: Record<string, number> = { "blue-slate": 0, red: 0, yellow: 0, orange: 0, other: 0 };
    for (let i = 0; i < d.length; i += 4) {
      const [r, gg, b] = [d[i]!, d[i + 1]!, d[i + 2]!];
      // The grey stand-in for the pictures is not interface.
      if (Math.abs(r - 128) + Math.abs(gg - 128) + Math.abs(b - 128) < 18) continue;
      pixels++;
      const max = Math.max(r, gg, b) / 255;
      const min = Math.min(r, gg, b) / 255;
      const s = max === 0 ? 0 : (max - min) / max;
      if (max < 0.2) nearBlack++;
      if (s < 0.35 || max < 0.25) continue;
      saturated++;
      const dd = max - min;
      const [rr, g2, bb] = [r / 255, gg / 255, b / 255];
      let h = max === rr ? ((g2 - bb) / dd) % 6 : max === g2 ? (bb - rr) / dd + 2 : (rr - g2) / dd + 4;
      h = (h * 60 + 360) % 360;
      const bucket = h >= 345 || h < 15 ? "red" : h < 45 ? "orange" : h < 70 ? "yellow" : h >= 170 && h < 260 ? "blue-slate" : "other";
      byHue[bucket]!++;
    }
    const pc = (n: number, of: number) => Math.round((1000 * n) / Math.max(1, of)) / 10;
    return { pixels, nearBlack: pc(nearBlack, pixels), saturated: pc(saturated, pixels), byHue: Object.fromEntries(Object.entries(byHue).map(([k, n]) => [k, pc(n, saturated)])) };
  }, png);
}

test("the chips and plates stay in the skin's palette, not orange and black", async ({ page }) => {
  const rows: { id: string; scope: string; m: Measure }[] = [];
  for (const r of REFERENCES) {
    const errors = await open(page, r.id);
    await hooks(page, (y) => y.clock.freeze());
    await page.addStyleTag({ content: "canvas, img, [data-face] { visibility: hidden !important; } [data-region=encounter] { background: rgb(128, 128, 128) !important; }" });
    await page.waitForTimeout(150);
    rows.push({ id: r.id, scope: "screen", m: await measure(page, null) });
    // The chips and plates alone: the union of their boxes.
    const boxes = await page.locator("[data-intent-of], [data-enemy-uid], [data-region=player-plate]").evaluateAll((els) => els.map((e) => e.getBoundingClientRect().toJSON() as DOMRect));
    const x = Math.min(...boxes.map((b) => b.left));
    const y = Math.min(...boxes.map((b) => b.top));
    const clip = { x, y, width: Math.max(...boxes.map((b) => b.right)) - x, height: Math.max(...boxes.map((b) => b.bottom)) - y };
    const m = await measure(page, clip);
    rows.push({ id: r.id, scope: "chips and plates", m });
    expect(m.byHue["orange"]!, `${r.id}: orange among the saturated`).toBeLessThan(3);
    expect(m.nearBlack, `${r.id}: near-black`).toBeLessThan(12);
    expect(errors).toEqual([]);
  }
  writeFileSync(`${OUT}palette.json`, `${JSON.stringify(rows, null, 1)}\n`);
});
