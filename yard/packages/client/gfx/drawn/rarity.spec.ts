// A card shows its rarity (the owner, 2026-12-06, BRIEF 5.14: "Also card rarity should have a visual indication. Some
// sort of visual indication"). The rarity sheet (src/shared/hooks/rarity-sheet.tsx: a card of each rarity and type,
// plain, dimmed under the hand's veil, and upgraded) is photographed at each size the game draws a card (a reward's,
// the hand's at 1440 and at 1024, a pile drawer's) in colour and in greyscale into shots/rarity/; every face carries
// its row's rarity and the mark it has; and in greyscale the three rarities' corners differ in shape, not only in
// colour: a common has none, an uncommon a small corner and a diamond, a rare a large corner and a star.
// Every frame the loop draws is held to the same marks by checks.ts (`rarity`).

import { mkdirSync } from "node:fs";
import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import { hooks, watchErrors } from "../../e2e/helpers.ts";

const OUT = new URL("../../shots/rarity/", import.meta.url).pathname;
const SIZES = ["reward", "hand", "hand-narrow", "pile"] as const;
/** Two corners whose ink masks differ in less than this share of the rare corner's box read as one mark. */
const APART = 0.12;

async function sheet(page: Page, size: (typeof SIZES)[number], grey: boolean): Promise<void> {
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  // Over a fight: the title screen asks the wiki for a page this build may not have.
  await page.evaluate(() => (window as unknown as { __yard: { load(x: unknown): Promise<void> } }).__yard.load({ reference: "v2-first-turn" }));
  await page.evaluate(([s, g]) => (window as unknown as { __yard: { raritySheet(s: string, g: boolean): Promise<void> } }).__yard.raritySheet(s as string, g as boolean), [size, grey] as const);
  await page.evaluate(() => document.fonts.ready);
}

for (const size of SIZES)
  test(`every face on the ${size} rarity sheet carries its rarity, and the three differ in greyscale by shape`, async ({ page }) => {
    const errors = watchErrors(page);
    await page.setViewportSize({ width: 2400, height: 2000 });
    mkdirSync(OUT, { recursive: true });
    await sheet(page, size, false);
    await page.locator("#yard-rarity").screenshot({ path: `${OUT}chosen-${size}.png` });
    const marks = await page.evaluate(() =>
      [...document.querySelectorAll<HTMLElement>("[data-rarity-cell]")].map((cell) => {
        const face = cell.querySelector<HTMLElement>("[data-rarity]")!;
        const mark = face.querySelector<HTMLElement>("[data-rarity-mark]");
        const b = mark?.getBoundingClientRect();
        return { cell: cell.dataset["rarityCell"]!, row: cell.dataset["rarityRow"]!, rarity: face.dataset["rarity"]!, mark: mark?.dataset["rarityMark"] ?? null, w: b?.width ?? 0 };
      }),
    );
    expect(marks.length).toBeGreaterThan(30);
    for (const m of marks) {
      expect(m.rarity, m.cell).toBe(m.row);
      expect(m.mark, m.cell).toBe(m.row === "uncommon" || m.row === "rare" ? m.row : null);
      if (m.mark !== null) expect(m.w, `${m.cell}'s mark is drawn`).toBeGreaterThan(14);
    }
    // In greyscale, the corner of a plain Attack of each rarity (all on the red bar): their ink masks differ.
    await sheet(page, size, true);
    await page.locator("#yard-rarity").screenshot({ path: `${OUT}chosen-${size}-grey.png` });
    const rare = await page.locator('[data-rarity-cell="smoking_gun"] [data-rarity-mark]').boundingBox();
    const masks: Record<string, string> = {};
    for (const card of ["jab", "cheap_shot", "combination", "smoking_gun"]) {
      const face = (await page.locator(`[data-rarity-cell="${card}"] [data-rarity]`).boundingBox())!;
      const L = Math.round(rare!.width);
      const png = await page.screenshot({ clip: { x: face.x + face.width - L, y: face.y, width: L, height: L } });
      masks[card] = png.toString("base64");
    }
    const apart = await page.evaluate(async (pngs: Record<string, string>) => {
      const grey = async (b64: string): Promise<Uint8Array> => {
        const img = new Image();
        img.src = `data:image/png;base64,${b64}`;
        await img.decode();
        const c = document.createElement("canvas");
        c.width = img.width;
        c.height = img.height;
        const g = c.getContext("2d", { willReadFrequently: true })!;
        g.drawImage(img, 0, 0);
        const d = g.getImageData(0, 0, c.width, c.height).data;
        return new Uint8Array(c.width * c.height).map((_, i) => d[i * 4]!);
      };
      const greys = Object.fromEntries(await Promise.all(Object.entries(pngs).map(async ([k, v]) => [k, await grey(v)] as const)));
      // Three tones a reader parts: dark ink (under mid grey), light ink (24 or more levels off the paper), and the
      // paper itself (the card's face, in greyscale as the sheet's filter makes it). A light corner shows on a dark bar
      // and on the paper alike; a single threshold at mid grey measured the frame's colour instead (the uncommon's blue
      // frame, tidy look, 2026-12-06).
      const face = getComputedStyle(document.documentElement).getPropertyValue("--card").trim();
      const rgb = [1, 3, 5].map((i) => parseInt(face.slice(i, i + 2), 16));
      const paper = Math.round(0.2126 * rgb[0]! + 0.7152 * rgb[1]! + 0.0722 * rgb[2]!);
      const tone = (v: number) => (v < 128 ? 0 : Math.abs(v - paper) >= 24 ? 1 : 2);
      const m = Object.fromEntries(Object.entries(greys).map(([k, g]) => [k, g.map(tone)] as const));
      const differ = (a: Uint8Array, b: Uint8Array): number => a.reduce((n, v, i) => n + (v === b[i] ? 0 : 1), 0) / a.length;
      return { common: differ(m["jab"]!, m["cheap_shot"]!), commonUncommon: differ(m["cheap_shot"]!, m["combination"]!), uncommonRare: differ(m["combination"]!, m["smoking_gun"]!), commonRare: differ(m["cheap_shot"]!, m["smoking_gun"]!) };
    }, masks);
    expect(apart.commonUncommon, "a common's corner and an uncommon's, in greyscale").toBeGreaterThan(APART);
    expect(apart.uncommonRare, "an uncommon's corner and a rare's, in greyscale").toBeGreaterThan(APART);
    expect(apart.commonRare, "a common's corner and a rare's, in greyscale").toBeGreaterThan(APART);
    expect(errors).toEqual([]);
  });
