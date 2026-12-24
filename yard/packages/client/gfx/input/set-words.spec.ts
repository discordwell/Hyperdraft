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
const SET = [{ panel: 1, key: "panel/intro/desk" }, { panel: 3, key: "panel/intro/stove" }] as const;

type Rect = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
type Measured = {
  readonly picture: Rect;
  /** Each word's drawn em box (`r`) and the box of its ink (`inked`: the glyphs as drawn, spaces left out). */
  readonly blocks: readonly { readonly box: Rect; readonly words: readonly { readonly text: string; readonly ink: string; readonly face: string; readonly r: Rect; readonly inked: Rect; readonly px: number }[] }[];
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
    // The picture sheet's (`__yard.picture`) stands over the page: it first.
    const svg = document.querySelector(`[data-picture-sheet] svg[data-set-words="${k}"]`) ?? document.querySelector(`svg[data-set-words="${k}"]`);
    if (svg === null) throw new Error(`no set words on ${k}`);
    const pic = svg.closest("[data-panel-pic],[data-picture-sheet]");
    if (pic === null) throw new Error(`the set words on ${k} stand on no panel`);
    return {
      picture: rect(pic),
      blocks: [...svg.querySelectorAll("g[data-word-block]")].map((g) => ({
        box: rect(g.querySelector("rect[data-word-box]")!),
        words: [...g.querySelectorAll<SVGTSpanElement>("tspan[data-set-word]")].map((t) => {
          // Its size on screen: its face's size in the painting's pixels times every scale round it (the viewBox's, a
          // line shrunk to fit, the block's turn).
          const m = (t.parentElement as unknown as SVGTextElement).getScreenCTM()!;
          return { text: t.dataset["setWord"]!, ink: t.dataset["ink"]!, face: getComputedStyle(t).fontFamily, r: rect(t), inked: inkOf(t), px: Number(t.getAttribute("font-size")) * Math.hypot(m.a, m.b) };
        }),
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

test("the words set on the intro's paper and stove stay in their blanks at every window size", async ({ page }) => {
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

// BUILD-WORDS W11 (2026-12-09): every painting with words set on it, drawn by the client at the width the screen that
// shows it gives it, at a 1024-wide and a 1440-wide window (`__yard.picture`, picture-sheet.tsx): each word's ink inside
// its blank and on the picture, in its face, and at about 14 px or more at 1024. The widths, read off the screens:
// the intro's panels min(1100, 90% of the frame, (its height - 230) x 16/9) (Prologue, style.ts); the cutscenes'
// Seam.tsx panelBox; a close's found thing Close.tsx foundBox under a one-speech card (about 140 px tall); the office's
// papers opened large, Sal's card at OPEN_W and the handbill at 0.62 of it by its shape (Office.tsx PropOpens).
// Her Mark 4b (W11, 2026-12-10): Act 2's Ledger pages at the cutscene's width (a key a page's own: Ledger.tsx
// ledgerKey), Down Number Nine's crates, and Act 2 day 5's toe tag and Pour Night's note opened large at OPEN_W.
// Her Mark 4c (item 5): the crates drawn in code on Down Number Nine's walt_home close.
const PLAYED: readonly { readonly key: string; readonly at1024: number; readonly at1440: number }[] = [
  ...["panel/intro/desk", "panel/intro/stove"].map((key) => ({ key, at1024: 922, at1440: 1100 })),
  ...["panel/a1.pages", "panel/a2.pithead", "panel/a3.carbon", "panel/ledger@2-closing", "panel/ledger@ending"].map((key) => ({ key, at1024: 901, at1440: 1262 })),
  ...["jungle", "study", "anchor", "under_the_pier", "sal", "last_call", "bennys_envelope", "coyles_furnace", "last_rally", "sluice_gate", "hill_account", "stewards_report", "glass_plates", "numbers_man", "bag_man", "down_number_nine", "down_number_nine.walt_home", "stop_press.fire_unanswered", "reading_room", "every_death"].map((c) => ({ key: `close/${c}`, at1024: 900, at1440: 1200 })),
  { key: "office/prop/sal_card", at1024: 520, at1440: 520 },
  { key: "office/prop/handbill", at1024: 300, at1440: 300 },
  { key: "office/prop/tag@act2-day5", at1024: 520, at1440: 520 },
  { key: "office/prop/note.pour_night@a2_6_pour_night", at1024: 520, at1440: 520 },
];

test("every painting's set words stand in their blanks, and at 1024 at about 14 px or more", async ({ page }) => {
  const errors = watchErrors(page);
  await page.goto("index.html?hooks=1");
  await hooks(page, (y) => y.ready());
  for (const size of [SIZES[2], SIZES[0]]) {
    await page.setViewportSize(size);
    for (const p of PLAYED) {
      const width = size.width === 1024 ? p.at1024 : p.at1440;
      await page.evaluate(([k, w]) => (window as unknown as { __yard: { picture(k: string, w: number): void } }).__yard.picture(k as string, w as number), [p.key, width] as const);
      await hooks(page, (y) => y.settled());
      const m = await measure(page, p.key);
      expect(m.handLoaded, "the hand face loaded from the client's own files").toBe(true);
      expect(m.blocks.length, p.key).toBeGreaterThan(0);
      for (const b of m.blocks) {
        expect(inside(b.box, m.picture), `${p.key} at ${size.width}: its blank ${show(b.box)} inside the picture ${show(m.picture)}`).toBe(true);
        for (const w of b.words) {
          expect(inside(w.inked, b.box), `${p.key} at ${size.width}: "${w.text}" ${show(w.inked)} inside its blank ${show(b.box)}`).toBe(true);
          expect(inside(w.inked, m.picture), `${p.key} at ${size.width}: "${w.text}" on the picture`).toBe(true);
          expect(w.face, `${p.key}: "${w.text}"'s face`).toMatch(w.ink === "print" || w.ink === "stamp" ? /League Gothic/ : /Kalam/);
          if (size.width === 1024) expect(w.px, `${p.key} at 1024: "${w.text}" at ${w.px.toFixed(1)} px`).toBeGreaterThanOrEqual(13.5);
        }
      }
      await shot(page, `set-words-${p.key.replace(/[/@]/g, "-")}-${size.width}`);
    }
  }
  await page.evaluate(() => (window as unknown as { __yard: { picture(k: null): void } }).__yard.picture(null));
  expect(errors).toEqual([]);
});
