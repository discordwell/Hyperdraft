// The words this client sets itself, as large as the player has them (Settings, TEXT; client/text.ts). The owner's
// addendum, 2026-12-24: the shell's words grew and these did not, the phone's of 11 to 13 px among them.
// How they stand at each size is looked at in a browser; here, that none is left as it was drawn.

import { describe, expect, it } from "vitest";
import type { Size } from "../../../../packages/shell/src/game.ts";
import type { Form } from "../../../../packages/shell/src/layout/screens.ts";
import type { TextSize } from "../../../../packages/shell/src/theme/text.ts";
import { textPx } from "../../../../packages/shell/src/theme/text.ts";
import { chipsBy, chipsRoom, rowWide } from "../ahead.tsx";
import { countIn, platesU } from "../fight.tsx";
import { PLATE } from "../layout.tsx";
import { FOE_PLATE, GAUGE_W, HERO_PLATE, PILE, PLATE_ROW } from "../phone/fight.tsx";
import { textW } from "../phone/rect.tsx";
import type { TextPx } from "../text.ts";
import { DRAWN_PX, asTextTo, fitPx, triedFrom } from "../text.ts";
import { drawnAt, scripted } from "./page-at.tsx";

const LARGEST: TextPx = (px) => textPx(px, "largest");

/** Sizes a style sets in px alone on what the client draws, under `least`, each with the things it stands in: a card's own words and a picture's left out. */
function fixed(html: string, least: number): readonly string[] {
  const out: string[] = [], open: { readonly tag: string; readonly own: boolean; readonly name: string | undefined }[] = [];
  for (const [all, end, tag, rest] of html.matchAll(/<(\/?)([a-zA-Z][\w-]*)([^>]*)>/g)) {
    if (end === "/") {
      while (open.length > 0 && open.pop()!.tag !== tag);
      continue;
    }
    const own = (open.at(-1)?.own ?? true) && !/^(svg|style)$/.test(tag!) && !/ class="[^"]*\bcard\b/.test(all) && !/ data-(?:ticket|hand-card|tab-|head=|sheet-words|lay-price)/.test(all);
    const px = Number(/font-size:(\d+(?:\.\d+)?)px/.exec(rest!)?.[1] ?? Infinity);
    const name = / data-((?!tip)[\w-]+="[^"]{0,24}")/.exec(rest!)?.[1];
    if (own && px < least) out.push(`${px}px ${[...open.flatMap((x) => x.name ?? []).slice(-2), name ?? tag].join(" < ")}`);
    if (!rest!.endsWith("/") && !/^(img|br|input|hr|path|rect|circle)$/.test(tag!)) open.push({ tag: tag!, own, name });
  }
  return out;
}

const FORMS: readonly (readonly [Form, Size])[] = [["phone", { w: 844, h: 390 }], ["desk", { w: 1728, h: 934 }]];
const pages = (text: TextSize) => scripted.flatMap((f) => FORMS.map(([form, size]) => ({ where: `${f.id} ${form}`, html: drawnAt(f.id, size, form, form === "phone" ? "touch" : "mouse", (store) => store.setSettings({ text })).markup })));

describe("the client's own words", () => {
  it("leaves none under 14 px at Largest, on any page of either form", () => {
    const small = new Map<string, string>();
    for (const { where, html } of pages("largest")) for (const x of fixed(html, 14)) if (!small.has(x)) small.set(x, where);
    expect([...small].map(([x, where]) => `${x} (${where})`)).toEqual([]);
  });
});

describe("a size where the room is fixed", () => {
  it("stands as it is drawn at Normal, and never under that", () => {
    expect(triedFrom([15, 13, 12], DRAWN_PX)).toEqual([15, 13, 12]);
    expect(fitPx(12, 17, 10, DRAWN_PX)).toBe(17);
    expect(fitPx(12, 17, 10, LARGEST)).toBe(17);
    expect(asTextTo(15.5, 12)).toContain(", 15.5px)");
  });

  it("is the player's where that has room, and else the largest that has", () => {
    const tries = triedFrom([13, 12], LARGEST);
    expect([tries[0], ...tries.slice(-2)]).toEqual([LARGEST(13), 13, 12]);
    expect(tries).toEqual([...tries].sort((a, b) => b - a));
    expect(fitPx(5, 17, 1000, LARGEST)).toBe(LARGEST(17));
    const w = textW(5, 19);
    expect(fitPx(5, 17, w, LARGEST)).toBeCloseTo(19);
  });
});

// Regressions (a stranger's look, 2026-12-24): at Largest the piles' numbers ran out of their boxes on a phone, a health
// stood as at Normal with its most grown beside it, and three signs over a foe did not grow for want of a room that was there.
describe("the fight's numbers", () => {
  const TEXTS = ["normal", "large", "largest"] as const;

  it("keeps a pile's two figures inside its box", () => {
    const narrow = (GAUGE_W - PILE.gap) / 2;
    expect(countIn(narrow, DRAWN_PX)).toEqual({ gap: 4, px: 20 });
    for (const w of [narrow, PILE.w]) for (const text of ["large", "largest"] as const) {
      const { gap, px } = countIn(w, (x) => textPx(x, text));
      expect(18 + gap + textW(2, px, "digits"), `${w} at ${text}`).toBeLessThanOrEqual(w - 4);
      expect(px).toBeGreaterThan(20);
    }
  });

  it("grows a health on its plate, as far as the plate holds all it may", () => {
    const [desk, phone] = [(px: number) => Math.max(15.5, px), (px: number) => Math.max(11, px)];
    for (const text of TEXTS) {
      const tx: TextPx = (px) => textPx(px, text);
      const u = [platesU([{ w: PLATE.w, h: PLATE.row, max: 80 }], 1, tx, desk), platesU([{ w: HERO_PLATE.most, h: PLATE_ROW, max: 80 }], 0.8, tx, phone)] as const;
      if (text === "normal") expect(u).toEqual([1, 0.8]);
      else {
        expect(u[0]).toBeGreaterThan(1.1);
        expect(u[1]).toBeGreaterThan(0.89);
        // The numbers on their back stand inside the row, its frame not counted.
        expect(24 * u[0]).toBeLessThanOrEqual(PLATE.row - 4);
        expect(24 * u[1]).toBeLessThanOrEqual(PLATE_ROW - 4);
      }
      // One that has no room keeps the row of all of them as it is.
      expect(platesU([{ w: FOE_PLATE.most, h: PLATE_ROW, max: 80 }, { w: 84, h: PLATE_ROW, max: 300 }], 0.8, tx, phone)).toBe(0.8);
    }
  });

  it("grows three signs over a foe where nothing stands beside them, and never over a neighbour's", () => {
    const chip = (n: number | null) => ({ glyph: "hit", n, times: 1, tip: "" });
    const row = [chip(null), chip(3), chip(1)], wide = rowWide(row, 1, false);
    const by = (apart: number) => chipsBy(row, Math.max(132, chipsRoom({ x: 800, y: 410 }, [{ x: 800 + apart, y: 410, w: wide }], [], 1728)), false, LARGEST);
    expect(wide).toBeGreaterThan(132);
    expect(by(600)).toBeGreaterThan(1.1);
    for (let apart = Math.ceil(wide); apart < 300; apart += 5) expect(apart - rowWide(row, by(apart), false), `${apart} px apart`).toBeGreaterThanOrEqual(0);
    // Nor over a plate at its height, or out of the page.
    expect(chipsRoom({ x: 800, y: 410 }, [], [{ x: 880, y: 390, w: 200, h: 35 }], 1728)).toBeLessThanOrEqual(160);
    expect(chipsRoom({ x: 60, y: 410 }, [], [], 1728)).toBeLessThanOrEqual(120);
  });
});
