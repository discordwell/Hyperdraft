// The words set on pictures (story v3 section 7, BUILD.md K10): each block in its painting's measured blank, the story's
// words word for word, names and marks in the hand in the ink that wrote that paper, printed words in type. The page
// check (gfx/input/set-words.spec.ts) holds each drawn word inside its block at three window sizes.

import { describe, expect, it } from "vitest";
import { noirStory } from "@yard/content-noir";
import type { PictureWords } from "../../src/run/set-words.ts";
import { SET_WORDS, wordsOf } from "../../src/run/set-words.ts";
import { hubSvg } from "../../src/shared/assets/draw/hub.ts";

const text = (p: PictureWords): string[] => p.blocks.map((b) => b.lines.map((l) => l.map((r) => r.text).join("")).join(" · "));
const runs = (p: PictureWords) => p.blocks.flatMap((b) => b.lines.flat());

/** A block's box as shares of its painting, to three places. */
const shares = (p: PictureWords, i: number) => {
  const [x, y, w, h] = p.blocks[i]!.box;
  const [W, H] = p.size;
  return [x / W, y / H, w / W, h / H].map((v) => Math.round(v * 1000) / 1000);
};

describe("words set on pictures", () => {
  it("keeps every block inside its painting", () => {
    for (const [key, p] of Object.entries(SET_WORDS)) {
      for (const b of p.blocks) {
        const [x, y, w, h] = b.box;
        expect(x >= 0 && y >= 0 && x + w <= p.size[0] && y + h <= p.size[1], `${key} ${b.box.join(",")}`).toBe(true);
      }
    }
  });

  it("sets the carbon's band on the intro's desk in its middle third, the names and the X in carbon violet", () => {
    const desk = SET_WORDS["panel/intro/desk"]!;
    expect(noirStory.intro.map((p) => p.panel)).toContain("panel/intro/desk");
    // Story v3 7.1: IDA PRUITT, HER X MARK · WITNESS A. SLOANE, FOURTH PCT.
    expect(text(desk)).toEqual(["IDA PRUITT, HER X MARK · WITNESS A. SLOANE, FOURTH PCT."]);
    // Art top-up 6: the carbon's middle third, between its folds.
    expect(shares(desk, 0)).toEqual([0.389, 0.616, 0.254, 0.128]);
    expect(runs(desk).filter((r) => r.ink !== "print").map((r) => [r.text.trim(), r.ink])).toEqual([["IDA PRUITT,", "carbon"], ["X", "carbon"], ["A. SLOANE,", "carbon"]]);
  });

  it("sets an X in the pen's ink on the stove's form, and the witness line signed (the words table, 2026-12-09)", () => {
    const stove = SET_WORDS["panel/intro/stove"]!;
    expect(noirStory.intro.at(-1)!.panel).toBe("panel/intro/stove");
    expect(shares(stove, 0)).toEqual([0.431, 0.515, 0.173, 0.223]);
    const all = runs(stove);
    expect(all.filter((r) => r.ink !== "print").map((r) => [r.text, r.ink])).toEqual([["X", "pen"]]);
    // The patrolman has signed: the blank holds his name, and no blank line follows it.
    expect(all.filter((r) => r.ink === "print").map((r) => r.text)).toEqual(["Witness: A. Sloane, Fourth Pct."]);
    expect(wordsOf(stove)).toBe("X Witness: A. Sloane, Fourth Pct.");
  });

  it("writes A. Sloane in pencil in every row of the Ragman's pages, right of each page's rule, no two rows meeting", () => {
    const pages = SET_WORDS["panel/a1.pages"]!;
    expect(pages.blocks).toHaveLength(17 + 8);
    for (const b of pages.blocks) expect(b.lines).toEqual([[{ text: "A. Sloane", ink: "pencil" }]]);
    const left = pages.blocks.slice(0, 17);
    const right = pages.blocks.slice(17);
    // The left page's rule runs from x 710 at y 45 to x 650 at y 775; the right page's at 1170 to 1160.
    for (const b of left) expect(b.box[0]).toBeGreaterThan(650 + 10);
    for (const b of right) expect(b.box[0]).toBeGreaterThan(1160 + 10);
    for (const col of [left, right]) for (let i = 1; i < col.length; i++) expect(col[i]!.box[1]).toBeGreaterThanOrEqual(col[i - 1]!.box[1] + col[i - 1]!.box[3]);
    expect(wordsOf(pages)).toBe("A. Sloane");
  });

  it("sets the carbon's whole band on Act 3's opening, turned along the paper between its folds (story v3 7.3, K1)", () => {
    const carbon = SET_WORDS["panel/a3.carbon"]!;
    // The words table (2026-12-09): the form's printed words in capitals, the two hands' names as they wrote them.
    expect(text(carbon)).toEqual(["Ida Pruitt, HER X MARK · ONE GIRL, ON ACCOUNT · PAY TO THE ASHWORTH TRUST · WITNESS A. Sloane, FOURTH PCT."]);
    expect(runs(carbon).filter((r) => r.ink !== "print").map((r) => [r.text.trim(), r.ink])).toEqual([["Ida Pruitt,", "carbon"], ["X", "carbon"], ["A. Sloane,", "carbon"]]);
    // Measured on the kept painting: the folds fall 0.13 px a pixel to the right, the upper through (800, 305), the lower
    // through (800, 583); turned so, the block's corners stay between them and right of Dot's fingertips (x 790).
    const b = carbon.blocks[0]!;
    expect(b.turn).toBeCloseTo(7.4, 1);
    const [x, y, w, h] = b.box;
    const t = (b.turn! * Math.PI) / 180;
    const [cx, cy] = [x + w / 2, y + h / 2];
    const corners = [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([dx, dy]) => [cx + dx! * Math.cos(t) - dy! * Math.sin(t), cy + dx! * Math.sin(t) + dy! * Math.cos(t)] as const);
    for (const [px, py] of corners) {
      expect(py, `${px},${py} below the upper fold`).toBeGreaterThan(305 + (px - 800) * 0.13 + 20);
      expect(py, `${px},${py} above the lower fold`).toBeLessThan(583 + (px - 800) * 0.127 - 20);
      expect(px).toBeGreaterThan(800);
    }
  });

  it("leaves each set picture's blank empty on its stand-in, where the words go until the painting lands", () => {
    // draw/hub.ts draws the desk's carbon from x 640 to 1080 with folds at y 577 and 693, and the stove's form under the
    // pen at y 438 to 464 and the glove from x 1120: the blocks sit inside the carbon's middle third and below the pen.
    expect(hubSvg("panel/intro/desk")).toContain('<rect x="640" y="460" width="440" height="350"');
    const [dx, dy, dw, dh] = SET_WORDS["panel/intro/desk"]!.blocks[0]!.box;
    expect(dx >= 640 && dx + dw <= 1080 && dy >= 577 && dy + dh <= 700).toBe(true);
    const [sx, sy, sw] = SET_WORDS["panel/intro/stove"]!.blocks[0]!.box;
    expect(sy).toBeGreaterThan(464);
    expect(sx + sw).toBeLessThan(1120);
  });
});
