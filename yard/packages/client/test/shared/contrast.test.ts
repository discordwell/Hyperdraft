// Screen look 1, defect 12: some chips fell under 3:1 against the picture
// behind them (a red chip over a bright wall 2.3, the dashed chip over the
// cellar's cream wall 2.1), every red chip's cream number was 4.3:1, and bare
// HP numbers over a light floor 2.3:1. The look measured screenshots; the old
// tests measured none. The fix does not depend on the picture: every chip
// wears a light and a dark tone at its edge (its rim and a dark ring round it,
// or its fill), so against any picture one of them stands 3:1 or more, its
// number reads 4.5:1 or more on its own fill, and a bare plate's HP numbers
// stand on their own dark back. Checked here on skin B's tokens against every
// background luminance a picture can have, from black to white.

import { describe, expect, it } from "vitest";
import { skinB } from "../../src/shared/theme/skin-b.ts";
import { CSS as WIKI_CSS } from "../../../wiki/src/site/assets.ts";

type RGB = readonly [number, number, number];

/** A colour token as sRGB 0 to 255 and its alpha (0 to 1): #RRGGBB or #RRGGBBAA. */
function parse(hex: string): { readonly rgb: RGB; readonly a: number } {
  const m = /^#([0-9a-f]{6})([0-9a-f]{2})?$/i.exec(hex);
  if (m === null) throw new Error(`not a colour: ${hex}`);
  const n = m[1]!;
  return { rgb: [parseInt(n.slice(0, 2), 16), parseInt(n.slice(2, 4), 16), parseInt(n.slice(4, 6), 16)], a: m[2] === undefined ? 1 : parseInt(m[2], 16) / 255 };
}

const lin = (v: number) => (v / 255 <= 0.03928 ? v / 255 / 12.92 : ((v / 255 + 0.055) / 1.055) ** 2.4);
const lum = (c: RGB) => 0.2126 * lin(c[0]) + 0.7152 * lin(c[1]) + 0.0722 * lin(c[2]);
const ratio = (a: RGB, b: RGB) => (Math.max(lum(a), lum(b)) + 0.05) / (Math.min(lum(a), lum(b)) + 0.05);
/** A token as it shows over a background: its alpha blended in sRGB, as the page composites it. */
const over = (hex: string, bg: RGB): RGB => {
  const { rgb, a } = parse(hex);
  return [0, 1, 2].map((i) => rgb[i]! * a + bg[i]! * (1 - a)) as unknown as RGB;
};

/** Every background a picture can put behind a chip, by luminance: greys from black to white. */
const BACKGROUNDS: readonly RGB[] = Array.from({ length: 256 }, (_, v) => [v, v, v] as const);

const sym = skinB.color.symbol;
const FAMILIES = ["harm", "self", "board", "case", "none", "hurt", "help"] as const;

describe("chips and HP numbers read on any picture (skin B)", () => {
  it("keeps every chip's edge 3:1 or more from any background, by its rim, its dark ring or its fill", () => {
    const worst: string[] = [];
    for (const k of FAMILIES) {
      const f = sym[k];
      let least = Infinity;
      for (const bg of BACKGROUNDS) least = Math.min(least, Math.max(ratio(over(f.rim, bg), bg), ratio(over(sym.ring, bg), bg), ratio(over(f.fill, bg), bg)));
      if (least < 3) worst.push(`${k}: ${least.toFixed(2)}`);
    }
    expect(worst).toEqual([]);
  });

  it("puts every chip's number on its fill at 4.5:1 or more, whatever shows through the fill", () => {
    const worst: string[] = [];
    for (const k of FAMILIES) {
      const f = sym[k];
      let least = Infinity;
      for (const bg of BACKGROUNDS) least = Math.min(least, ratio(over(f.text, bg), over(f.fill, bg)));
      if (least < 4.5) worst.push(`${k}: ${least.toFixed(2)}`);
    }
    expect(worst).toEqual([]);
  });

  it("stands a bare plate's HP numbers on a back they read 4.5:1 or more on, over any picture", () => {
    const p = skinB.color.plate;
    let least = Infinity;
    for (const bg of BACKGROUNDS) least = Math.min(least, ratio(over(p.text, bg), over(p.back, bg)));
    expect(least).toBeGreaterThanOrEqual(4.5);
  });
});

// The tidy look (2026-12-06): in a hand of six or more, each card shows only its left edge, its frame, and in
// greyscale the uncommon's steel frame and the rare's gold were one grey (contrast 1.1), the steel 1.8:1 on the cream
// face. The three frames are three greys, and each marked frame reads on the face (the gold, a hue as well, at 2:1).
describe("a card's rarity reads by its frame alone, in greyscale too (skin B)", () => {
  const card = skinB.color.card;
  const frames = { common: parse(card.frame).rgb, uncommon: parse(card.rarity.uncommon.frame).rgb, rare: parse(card.rarity.rare.frame).rgb };
  it("common, uncommon and rare frames are three greys, each 1.5:1 or more from the next", () => {
    expect(ratio(frames.common, frames.uncommon)).toBeGreaterThanOrEqual(1.5);
    expect(ratio(frames.uncommon, frames.rare)).toBeGreaterThanOrEqual(1.5);
  });
  it("a marked frame stands 2:1 or more on the card's face (the steel was 1.8), and its corner's glyph 3:1 on the corner", () => {
    for (const m of ["uncommon", "rare"] as const) {
      expect(ratio(frames[m], parse(card.fill).rgb), m).toBeGreaterThanOrEqual(2);
      expect(ratio(parse(card.rarity[m].fill).rgb, parse(card.rarity[m].text).rgb), `${m}'s glyph`).toBeGreaterThanOrEqual(3);
    }
  });
  // The tidy look: the wiki's gold (#c9962a) was not the game's, and its upgraded faces took the red frame in place of
  // their rarity's.
  it("the wiki prints the game's rarity inks, and an upgraded face keeps its rarity's frame", () => {
    const ink = (name: string) => new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, "i").exec(WIKI_CSS)?.[1]?.toLowerCase();
    expect(ink("rarity-uncommon")).toBe(card.rarity.uncommon.frame.toLowerCase());
    expect(ink("rarity-uncommon-corner")).toBe(card.rarity.uncommon.fill.toLowerCase());
    expect(ink("rarity-rare")).toBe(card.rarity.rare.frame.toLowerCase());
    expect(WIKI_CSS).not.toMatch(/data-rarity="(uncommon|rare)"\]:not\(\.card-up\)/);
  });
});
