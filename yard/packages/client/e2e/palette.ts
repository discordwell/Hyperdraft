// The palette measure (ui-v2 section 10; the owner, 2026-12-03: "all of your
// designs are primarily orange/black. Go for authentic pupl novel cover"): a
// screenshot with every painting, sprite, face and card picture hidden on flat
// grey, each remaining pixel classed by ui-v2's buckets. Saturated: HSV
// saturation at least 0.35 and value at least 0.25; near-black: value under
// 0.2; hue buckets red 345 to 15 degrees, orange 15 to 45, yellow 45 to 70,
// blue-slate 170 to 260.

import type { Page } from "@playwright/test";

/** The skin the page draws in (`html[data-skin]`): a spec's own `?skin=`, else YARD_E2E_SKIN's (e2e/serve.ts), else B. */
export async function skinOf(page: Page): Promise<"A" | "B"> {
  return (await page.locator("html").getAttribute("data-skin")) === "A" ? "A" : "B";
}

/**
 * Skin A's palette (README "Skins"): the first ink-and-paper look, ink, paper and the act's spot colour only, so every
 * saturated pixel of its interface is one hue. Skin B's buckets, slate first and not orange and black, are each test's.
 */
export const oneHue = (m: Measure): boolean => m.saturated === 0 || Math.max(...Object.values(m.byHue)) >= 97;

/** The style that hides the pictures on flat grey, so only the interface is measured. */
export const GREY_PICTURES = "canvas, img, [data-face] { visibility: hidden !important; } [data-region=encounter] { background: rgb(128, 128, 128) !important; }";

export type Measure = { readonly pixels: number; readonly nearBlack: number; readonly saturated: number; readonly byHue: Readonly<Record<string, number>> };

export async function measure(page: Page, clip: { readonly x: number; readonly y: number; readonly width: number; readonly height: number } | null): Promise<Measure> {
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

