// The combat screen's symbols as one sheet (src/shared/hooks/symbol-sheet.tsx),
// photographed at the three sizes into shots/v2/, and the check that no two
// look alike at fight size: each symbol is drawn alone, filled, at the
// smallest size a fight shows it (19 px status chips at 1024 by 768's scale of
// 0.8, so 15 px), and every pair that can stand side by side in one slot
// (symbols.ts SLOTS) has its overlap measured as the share of inked pixels
// they have in common, at the best of nine one-pixel nudges. Two symbols that
// overlap that much would be read as one at a glance; and two long, thin ones
// (a dagger, a club, a pencil) must point different ways, which an overlap
// cannot see. Neither measure knows what a drawing means: each redraw of
// screen look 1 was also shown bare to a fresh reader who named it
// (notes/screen-t2.notes.md), and no two symbols of a slot share a drawn part
// (test/shared/symbols.test.ts).

import { mkdirSync, writeFileSync } from "node:fs";
import { expect, test } from "@playwright/test";
import { hooks, watchErrors } from "../../e2e/helpers.ts";

const OUT = new URL("../out/shots/v2/", import.meta.url).pathname;

/**
 * Two symbols whose inked pixels coincide this much (intersection over union) look alike at a glance. 0.72 until screen
 * look 1's redraw (2026-12-04); the closest pair after it, the draw and discard piles, overlap 0.70.
 */
const ALIKE = 0.71;
/**
 * Two long, thin symbols in one slot point at least this many degrees apart (screen look 1, defect 10: the knife and the
 * club were each one diagonal stroke the same way, overlapping only 0.58, and were read as one at 1024 by 768).
 */
const APART = 30;
/** A symbol this much longer than it is wide reads by its direction first. */
const LONG = 3;
/** The smallest a symbol shows in a fight: a status chip's 19 px at the 0.8 scale (ui-v2 section 8). */
const PX = 15;

type Drawn = { readonly name: string; readonly family: string; readonly svg: string; readonly fight: number };

for (const size of [
  { width: 1440, height: 900, u: 1 },
  { width: 1280, height: 720, u: 0.8 },
  { width: 1024, height: 768, u: 0.8 },
]) {
  test(`the symbol sheet at ${size.width} by ${size.height}`, async ({ page }) => {
    const errors = watchErrors(page);
    await page.setViewportSize(size);
    await page.goto("index.html?hooks=1");
    await hooks(page, (y) => y.ready());
    // Over a fight, as the symbols are seen: the title screen asks the wiki for a page this build may not have.
    await page.evaluate(() => (window as unknown as { __yard: { load(x: unknown): Promise<void> } }).__yard.load({ reference: "v2-first-turn" }));
    await page.evaluate((u) => (window as unknown as { __yard: { symbols(u: number): Promise<unknown> } }).__yard.symbols(u), size.u);
    await page.evaluate(() => document.fonts.ready);
    mkdirSync(OUT, { recursive: true });
    await page.screenshot({ path: `${OUT}symbols-${size.width}x${size.height}.png` });
    // Every symbol on the sheet carries its accessible name.
    const names = await page.locator("[data-sheet-sym] svg[role=img]").evaluateAll((els) => els.map((e) => e.getAttribute("aria-label") ?? ""));
    expect(names.length).toBeGreaterThan(50);
    expect(names.filter((n) => n.trim() === "")).toEqual([]);
    expect(errors).toEqual([]);
  });
}

test(`no two symbols look alike at ${PX} px`, async ({ page }) => {
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  const { symbols: drawn, slots } = (await page.evaluate(() => (window as unknown as { __yard: { symbols(u: number): Promise<unknown> } }).__yard.symbols(1))) as { symbols: readonly Drawn[]; slots: Readonly<Record<string, readonly string[]>> };
  const pairs = await page.evaluate(
    async ({ drawn, px, slots }) => {
      const mask = async (svg: string): Promise<Uint8Array> => {
        const doc = `<svg xmlns="http://www.w3.org/2000/svg" width="${px}" height="${px}" viewBox="0 0 24 24" color="#000" fill="#000" style="--cut:#fff">${svg.replaceAll("var(--cut)", "#fff")}</svg>`;
        const img = new Image();
        img.src = `data:image/svg+xml;charset=utf-8,${encodeURIComponent(doc)}`;
        await img.decode();
        const c = document.createElement("canvas");
        c.width = px + 2;
        c.height = px + 2;
        const g = c.getContext("2d", { willReadFrequently: true })!;
        g.fillStyle = "#fff";
        g.fillRect(0, 0, c.width, c.height);
        g.drawImage(img, 1, 1, px, px);
        const d = g.getImageData(0, 0, c.width, c.height).data;
        const m = new Uint8Array(c.width * c.height);
        for (let i = 0; i < m.length; i++) m[i] = d[i * 4]! < 128 ? 1 : 0;
        return m;
      };
      const w = px + 2;
      const masks = await Promise.all(drawn.map((d) => mask(d.svg)));
      const at = (m: Uint8Array, x: number, y: number): number => (x >= 0 && x < w && y >= 0 && y < w ? m[y * w + x]! : 0);
      /** The outline: an inked pixel with an unlinked 4-neighbour. */
      const edge = (m: Uint8Array): Uint8Array => m.map((v, i) => (v === 1 && [[-1, 0], [1, 0], [0, -1], [0, 1]].some(([dx, dy]) => at(m, (i % w) + dx!, Math.floor(i / w) + dy!) === 0) ? 1 : 0));
      /** Within a pixel of an inked one. */
      const near = (m: Uint8Array, x: number, y: number): boolean => [-1, 0, 1].some((dy) => [-1, 0, 1].some((dx) => at(m, x + dx, y + dy) === 1));
      const edges = masks.map(edge);
      /** The shape's long axis: its angle in degrees and how much longer than wide it is (second moments of its ink). */
      const axis = (m: Uint8Array): { long: number; angle: number } => {
        let n = 0;
        let sx = 0;
        let sy = 0;
        for (let i = 0; i < m.length; i++)
          if (m[i] === 1) {
            n++;
            sx += i % w;
            sy += Math.floor(i / w);
          }
        const cx = sx / n;
        const cy = sy / n;
        let xx = 0;
        let yy = 0;
        let xy = 0;
        for (let i = 0; i < m.length; i++)
          if (m[i] === 1) {
            const dx = (i % w) - cx;
            const dy = Math.floor(i / w) - cy;
            xx += dx * dx;
            yy += dy * dy;
            xy += dx * dy;
          }
        const t = (xx + yy) / 2;
        const d = Math.sqrt(((xx - yy) / 2) ** 2 + xy * xy);
        return { long: Math.sqrt((t + d) / Math.max(1e-6, t - d)), angle: (Math.atan2(2 * xy, xx - yy) * 90) / Math.PI };
      };
      const axes = masks.map(axis);
      /** At the best of nine one-pixel nudges: the silhouettes' overlap (intersection over union) and how much of each outline lies within a pixel of the other's. */
      const alike = (i: number, j: number): { iou: number; outline: number } => {
        const a = masks[i]!;
        const b = masks[j]!;
        const ea = edges[i]!;
        const eb = edges[j]!;
        let best = { iou: 0, outline: 0 };
        for (let dy = -1; dy <= 1; dy++)
          for (let dx = -1; dx <= 1; dx++) {
            let both = 0;
            let either = 0;
            let onB = 0;
            let onA = 0;
            let na = 0;
            let nb = 0;
            for (let y = 0; y < w; y++)
              for (let x = 0; x < w; x++) {
                const p = a[y * w + x]!;
                const q = at(b, x + dx, y + dy);
                both += p & q;
                either += p | q;
                if (ea[y * w + x] === 1) {
                  na++;
                  if (near(eb, x + dx, y + dy)) onB++;
                }
                if (at(eb, x + dx, y + dy) === 1) {
                  nb++;
                  if (near(ea, x, y)) onA++;
                }
              }
            const iou = either === 0 ? 0 : both / either;
            const outline = na + nb === 0 ? 0 : (onB + onA) / (na + nb);
            if (Math.min(iou, outline) > Math.min(best.iou, best.outline)) best = { iou, outline };
          }
        return best;
      };
      const out: { a: string; b: string; iou: number; outline: number; long: number; apart: number; slots: string }[] = [];
      for (let i = 0; i < drawn.length; i++)
        for (let j = i + 1; j < drawn.length; j++) {
          const together = Object.entries(slots).filter(([, names]) => names.includes(drawn[i]!.name) && names.includes(drawn[j]!.name)).map(([k]) => k);
          const ai = axes[i]!;
          const aj = axes[j]!;
          const turn = Math.abs(ai.angle - aj.angle) % 180;
          if (together.length > 0) out.push({ a: drawn[i]!.name, b: drawn[j]!.name, ...alike(i, j), long: Math.min(ai.long, aj.long), apart: Math.min(turn, 180 - turn), slots: together.join(" ") });
        }
      return out.sort((x, y) => Math.min(y.iou, y.outline) - Math.min(x.iou, x.outline));
    },
    { drawn, px: PX, slots },
  );
  mkdirSync(OUT, { recursive: true });
  writeFileSync(`${OUT}symbols-alike.json`, `${JSON.stringify(pairs.slice(0, 40), null, 1)}\n`);
  // A step's pips are one counting row whose three states are how full a ring is, told by the pip colour: empty, the
  // staged disc coming into it, placed (2026-12-04, screen look 2, defect 4: the ghost's dashed ring read as a gear, and a
  // disc alone as a placed pip). As bare silhouettes they are rings and discs by nature, so the overlap rule leaves pairs
  // that stand only in the pips' slot to the band's own checks (band.spec reads every ghost against the plan).
  const counting = (p: (typeof pairs)[number]) => p.slots === "pips";
  expect(pairs.filter((p) => p.iou >= ALIKE && !counting(p)).map((p) => `${p.a} ~ ${p.b}: overlap ${p.iou.toFixed(2)}, outline ${p.outline.toFixed(2)} (${p.slots})`)).toEqual([]);
  expect(pairs.filter((p) => p.long >= LONG && p.apart < APART).map((p) => `${p.a} ~ ${p.b}: both long, ${p.apart.toFixed(0)} degrees apart (${p.slots})`)).toEqual([]);
});
