// Words set on pictures in a real browser (story v3 section 7, BUILD.md K10): the intro's desk and stove, as the
// opening plays them, at 1440x900, 1280x720 and 1024x768; the cutscenes' pages and carbon (K1) at 1024 and 1440. On each, every set word's ink lies inside its block's
// measured blank and the word inside the picture as shown, the hand is the self-hosted face, and the words keep their
// size against the picture at every window size. The opening's beats are photographed for a look at the size the
// client plays them (K9: the freeze, black, panels 2 and 4). Fails on any console error.

import type { Page } from "@playwright/test";
import { expect, test } from "@playwright/test";
import { hooks, shot, watchErrors } from "../../e2e/helpers.ts";

const SIZES = [
  { width: 1440, height: 900 },
  { width: 1280, height: 720 },
  { width: 1024, height: 768 },
] as const;

/** The intro's panels with words set on them, by their place in the intro. */
const SET = [
  { panel: 1, key: "panel/intro/desk" },
  { panel: 3, key: "panel/intro/stove" },
] as const;

type Rect = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
type Measured = {
  readonly picture: Rect;
  /** Each word's drawn em box (`r`) and the box of its ink (`inked`: the glyphs as drawn, spaces left out). */
  readonly blocks: readonly { readonly box: Rect; readonly words: readonly { readonly text: string; readonly ink: string; readonly face: string; readonly r: Rect; readonly inked: Rect }[] }[];
  readonly handLoaded: boolean;
};

/** The set words on screen: each block's box, each word's drawn box and face, the picture they stand on. */
async function measure(page: Page, key: string): Promise<Measured> {
  return page.evaluate((k) => {
    const rect = (e: Element) => {
      const r = e.getBoundingClientRect();
      return { x: r.x, y: r.y, w: r.width, h: r.height };
    };
    // A word's ink: its glyphs' bounds as the canvas measures them in its face, from where the text lays out its
    // first glyph (SVG's central baseline is the canvas's middle one), carried to the screen by the word's own matrix.
    const g2d = document.createElement("canvas").getContext("2d")!;
    g2d.textBaseline = "middle";
    const inkOf = (t: SVGTSpanElement) => {
      const text = t.textContent ?? "";
      const lead = text.length - text.trimStart().length;
      const cs = getComputedStyle(t);
      g2d.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
      g2d.letterSpacing = cs.letterSpacing === "normal" ? "0px" : cs.letterSpacing;
      const m = g2d.measureText(text.trim());
      const p = t.getStartPositionOfChar(lead);
      const ctm = t.getScreenCTM()!;
      const a = new DOMPoint(p.x - m.actualBoundingBoxLeft, p.y - m.actualBoundingBoxAscent).matrixTransform(ctm);
      const b = new DOMPoint(p.x + m.actualBoundingBoxRight, p.y + m.actualBoundingBoxDescent).matrixTransform(ctm);
      return { x: Math.min(a.x, b.x), y: Math.min(a.y, b.y), w: Math.abs(b.x - a.x), h: Math.abs(b.y - a.y) };
    };
    const svg = document.querySelector(`svg[data-set-words="${k}"]`);
    if (svg === null) throw new Error(`no set words on ${k}`);
    const pic = svg.closest("[data-panel-pic]");
    if (pic === null) throw new Error(`the set words on ${k} stand on no panel`);
    return {
      picture: rect(pic),
      blocks: [...svg.querySelectorAll("g[data-word-block]")].map((g) => ({
        box: rect(g.querySelector("rect[data-word-box]")!),
        words: [...g.querySelectorAll<SVGTSpanElement>("tspan[data-set-word]")].map((t) => ({ text: t.dataset["setWord"]!, ink: t.dataset["ink"]!, face: getComputedStyle(t).fontFamily, r: rect(t), inked: inkOf(t) })),
      })),
      handLoaded: document.fonts.check('32px "Kalam"', "X") && [...document.fonts].some((f) => f.family.replace(/"/g, "") === "Kalam" && f.status === "loaded"),
    };
  }, key);
}

/** Opens a place by a frame's tags (test-hooks.ts `place`), then waits for its fonts and pictures. */
async function place(page: Page, tags: readonly string[]): Promise<void> {
  await page.evaluate((t) => (window as unknown as { __yard: { place(t: readonly string[]): Promise<void> } }).__yard.place(t), tags);
  await hooks(page, (y) => y.settled());
}

const inside = (a: Rect, b: Rect, slack = 1): boolean => a.x >= b.x - slack && a.y >= b.y - slack && a.x + a.w <= b.x + b.w + slack && a.y + a.h <= b.y + b.h + slack;
const show = (r: Rect): string => `${r.x.toFixed(1)},${r.y.toFixed(1)} ${r.w.toFixed(1)}x${r.h.toFixed(1)}`;

test("the words set on the intro's desk and stove stay in their blanks at every window size", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  await hooks(page, (y) => y.load({ newRun: { seed: 3, difficulty: "regular", coldOpen: "night_court" } }));
  // A word's height over its picture's, by picture and word, at the first size: the others must match it.
  const scale = new Map<string, number>();
  for (const size of SIZES) {
    await page.setViewportSize(size);
    for (const s of SET) {
      await place(page, ["screen:prologue", `prologue:panel${s.panel}`]);
      await expect(page.locator(`[data-region=prologue][data-panel="${s.panel}"]`)).toBeVisible();
      const m = await measure(page, s.key);
      expect(m.handLoaded, "the hand face loaded from the client's own files").toBe(true);
      expect(m.blocks.length, s.key).toBeGreaterThan(0);
      for (const b of m.blocks) {
        expect(inside(b.box, m.picture), `${s.key} at ${size.width}: its blank ${show(b.box)} inside the picture ${show(m.picture)}`).toBe(true);
        for (const w of b.words) {
          // The ink lies inside the word's own em box (the measure reads the same glyphs the page drew), and inside the blank.
          expect(inside(w.inked, w.r, 2), `${s.key} at ${size.width}: "${w.text}"'s ink ${show(w.inked)} inside its em box ${show(w.r)}`).toBe(true);
          expect(inside(w.inked, b.box), `${s.key} at ${size.width}: "${w.text}" ${show(w.inked)} inside its blank ${show(b.box)}`).toBe(true);
          expect(inside(w.r, m.picture), `${s.key} at ${size.width}: "${w.text}" whole on the picture`).toBe(true);
          expect(w.face, `${s.key}: "${w.text}"'s face`).toMatch(w.ink === "print" ? /League Gothic/ : /Kalam/);
          const id = `${s.key} ${w.text}`;
          const k = w.inked.h / m.picture.h;
          if (!scale.has(id)) scale.set(id, k);
          else expect(Math.abs(k / scale.get(id)! - 1), `${id} keeps its size against the picture at ${size.width}`).toBeLessThan(0.06);
        }
      }
      await shot(page, `set-words-${s.key.split("/").at(-1)}`);
    }
  }
  expect(errors).toEqual([]);
});

// K1 (story-v3 BUILD 5): the cutscenes' set words, Act 1's closing's pages ("A. Sloane", every row) and Act 3's
// opening's carbon (its band), at 1024 and 1440, as the notebook plays them on a run in Act 3.
const CUTSCENE_SET = [
  { cutscene: "1-closing", panel: 1, key: "panel/a1.pages" },
  { cutscene: "3-opening", panel: 1, key: "panel/a3.carbon" },
] as const;

test("the words set on the cutscenes' pages and carbon stay in their blanks at 1024 and 1440", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.setSpeed("instant"));
  // Act 2's boss at its reward; answered, the run is in Act 3 and has seen every cutscene between acts.
  await hooks(page, (y) => y.load({ seam: { act: 3 } }));
  for (let i = 0; i < 2; i++) {
    await page.evaluate(() => {
      const y = (window as unknown as { __yard: { observation(): { legal: { key: string; action: { t: string } }[] }; act(k: string): Promise<unknown> } }).__yard;
      const l = y.observation().legal;
      return y.act((l.find((x) => x.action.t === "takeRelic") ?? l.find((x) => x.action.t === "skipCard"))!.key);
    });
  }
  const scale = new Map<string, number>();
  for (const size of [SIZES[2], SIZES[0]]) {
    await page.setViewportSize(size);
    for (const s of CUTSCENE_SET) {
      await place(page, ["screen:cutscene", `cutscene:${s.cutscene}`, `panel:${s.panel}`]);
      await expect(page.locator(`[data-region=cutscene][data-cutscene="${s.cutscene}"][data-panel="${s.panel}"]`)).toBeVisible();
      const m = await measure(page, s.key);
      expect(m.handLoaded).toBe(true);
      expect(m.blocks.length, s.key).toBeGreaterThan(0);
      for (const b of m.blocks) {
        expect(inside(b.box, m.picture), `${s.key} at ${size.width}: its blank ${show(b.box)} inside the picture ${show(m.picture)}`).toBe(true);
        for (const w of b.words) {
          expect(inside(w.inked, b.box), `${s.key} at ${size.width}: "${w.text}" ${show(w.inked)} inside its blank ${show(b.box)}`).toBe(true);
          expect(inside(w.r, m.picture), `${s.key} at ${size.width}: "${w.text}" whole on the picture`).toBe(true);
          expect(w.face, `${s.key}: "${w.text}"'s face`).toMatch(w.ink === "print" ? /League Gothic/ : /Kalam/);
          const id = `${s.key} ${w.text}`;
          const k = w.inked.h / m.picture.h;
          if (!scale.has(id)) scale.set(id, k);
          else expect(Math.abs(k / scale.get(id)! - 1), `${id} keeps its size against the picture at ${size.width}`).toBeLessThan(0.06);
        }
      }
      // "A. Sloane" read on the pages, and the band on the carbon, by eye in these photographs.
      await shot(page, `set-words-${s.key.split("/").at(-1)}`);
    }
  }
  expect(errors).toEqual([]);
});

test("the opening's beats, every run's black with no words and the panels with their set words, for a look", async ({ page }) => {
  const errors = watchErrors(page);
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  await hooks(page, (y) => y.load({ newRun: { seed: 3, difficulty: "regular", coldOpen: "night_court" } }));
  for (const beat of ["freeze", "black", "panel0", "panel1", "panel2", "panel3", "act"]) {
    await place(page, ["screen:prologue", `prologue:${beat}`]);
    await expect(page.locator("[data-region=prologue]")).toBeVisible();
    // Black has no words since BUILD-WORDS W3 (first-run.new.md 4: "a breath of black, with no words").
    if (beat === "black") await expect(page.locator("[data-region=prologue]")).toHaveText("");
    await shot(page, `opening-${beat}`);
  }
  expect(errors).toEqual([]);
});
