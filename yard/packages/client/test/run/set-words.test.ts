// The words set on pictures (story v3 section 7, BUILD.md K10): each block in its painting's measured blank, the story's
// words word for word, names and marks in the hand in the ink that wrote that paper, printed words in type. The page
// check (gfx/input/set-words.spec.ts) holds each drawn word inside its block at three window sizes.

import { describe, expect, it } from "vitest";
import { noirStory } from "@yard/content-noir";
import type { PictureWords, Quad, WordBlock } from "../../src/run/set-words.ts";
import { SET_WORDS, laid, quadBox, wordsOf } from "../../src/run/set-words.ts";

const text = (p: PictureWords): string[] => p.blocks.map((b) => b.lines.map((l) => l.map((r) => r.text).join("")).join(" · "));
const runs = (p: PictureWords) => p.blocks.flatMap((b) => b.lines.flat());

/** A block's corners as its turn lays them, in the painting's pixels. */
const corners = (b: Pick<WordBlock, "box" | "turn">): (readonly [number, number])[] => {
  const [x, y, w, h] = b.box;
  const t = ((b.turn ?? 0) * Math.PI) / 180;
  const [cx, cy] = [x + w / 2, y + h / 2];
  return [[-w / 2, -h / 2], [w / 2, -h / 2], [w / 2, h / 2], [-w / 2, h / 2]].map(([dx, dy]) => [cx + dx! * Math.cos(t) - dy! * Math.sin(t), cy + dx! * Math.sin(t) + dy! * Math.cos(t)] as const);
};

/** A block's box as shares of its painting, to three places. */
const shares = (p: PictureWords, i: number) => {
  const [x, y, w, h] = p.blocks[i]!.box;
  const [W, H] = p.size;
  return [x / W, y / H, w / W, h / H].map((v) => Math.round(v * 1000) / 1000);
};

describe("words set on pictures", () => {
  it("keeps every block inside its painting, a turned block's corners too", () => {
    for (const [key, p] of Object.entries(SET_WORDS)) {
      for (const b of p.blocks) {
        for (const [px, py] of corners(b)) expect(px >= 0 && py >= 0 && px <= p.size[0] && py <= p.size[1], `${key} ${b.box.join(",")} turned ${b.turn ?? 0}`).toBe(true);
      }
    }
  });

  // BUILD-WORDS W11 (2026-12-09): a painted blank measured as a quad (words-art-check-2.md) becomes a box turned along
  // its edges, inside the quad; one string of the table laid on lines and blocks keeps every word once, in order.
  it("turns a quad's blank along its edges, inside the quad", () => {
    const jungle: Quad = [[990, 347], [1390, 412], [1378, 484], [978, 419]];
    const { box, turn } = quadBox(jungle, 4);
    expect(turn).toBeCloseTo(9.23, 1);
    expect(box[2]).toBeCloseTo(405.2 - 8, 0);
    const inQuad = (px: number, py: number): boolean =>
      jungle.every((a, i) => {
        const b = jungle[(i + 1) % 4]!;
        return (b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0]) >= -0.5;
      });
    for (const [px, py] of corners({ box, turn })) expect(inQuad(px, py), `${px.toFixed(1)},${py.toFixed(1)}`).toBe(true);
  });

  it("lays one string on lines and blocks, every word once and in order, and drops a separator a line breaks at", () => {
    const blocks = laid({ text: "LAST RALLY BEFORE THE VOTE · MINERS' UNION HALL · GORSKI FOR MAYOR", ink: "print" }, [
      { at: [0, 0, 100, 100], lines: [2, 3], size: 10 },
      { at: [0, 100, 100, 50], lines: [4], size: 10 },
      { at: [0, 150, 100, 50], lines: [4], size: 10 },
    ]);
    expect(blocks.map((b) => b.lines.map((l) => l[0]!.text))).toEqual([["LAST RALLY", "BEFORE THE VOTE"], ["MINERS' UNION HALL"], ["GORSKI FOR MAYOR"]]);
    expect(() => laid({ text: "A B C", ink: "print" }, [{ at: [0, 0, 10, 10], lines: [2], size: 5 }])).toThrow(/leave out/);
    expect(() => laid({ text: "A B", ink: "print" }, [{ at: [0, 0, 10, 10], lines: [3], size: 5 }])).toThrow(/too few/);
  });

  it("sets Act 1's found things and Sal's card in the table's words: the ledger's row whole, Act 1's key fact", () => {
    const said = (k: string): string => text(SET_WORDS[k]!).join(" | ");
    expect(said("close/sal")).toBe("TAR STREET · COLLECTED FOR THE RAGMAN | PRUITT, IDA · ONE GIRL, ON ACCOUNT · OCT. 1921 · WITNESS: A. SLOANE");
    expect(said("close/jungle")).toBe("SERGEANT SLOANE TESTIFIES · AGAINST CAPTAIN");
    for (const k of ["close/study", "close/anchor"]) expect(wordsOf(SET_WORDS[k]!)).toBe("Have Friday's silver brought up the Hill as usual, and lend the Ragman whatever he asks. Burn this. C. A.");
    expect(SET_WORDS["close/under_the_pier"]!.blocks.map((b) => b.lines.map((l) => l[0]!.text).join(" · "))).toEqual(["CIVIC IMPROVEMENT LEAGUE · CROWN HILL", "CIVIC IMPROVEMENT LEAGUE · CROWN HILL"]);
    expect(said("office/prop/sal_card")).toBe("BIG SAL · LOANS · TAR STREET | SEE SAL");
  });

  it("sets no words on the intro's desk: Ida's paper is folded in her handkerchief (the words table, 2026-12-09)", () => {
    expect(noirStory.intro.map((p) => p.panel)).toContain("panel/intro/desk");
    expect(SET_WORDS["panel/intro/desk"]).toBeUndefined();
  });

  it("sets the 1921 note's foot on the stove, large: the date, Ida's X in the pen's ink with her mark written for her, and the witness line signed", () => {
    const stove = SET_WORDS["panel/intro/stove"]!;
    expect(noirStory.intro.at(-1)!.panel).toBe("panel/intro/stove");
    // first-run.new.md screen 8 (the words table, 2026-12-09): «OCT. 1921», her X with «Ida Pruitt, her mark», and the
    // patrolman's «Witness: A. Sloane, Fourth Pct.», on the clean paper between the hands and their shadows.
    expect(text(stove)).toEqual(["OCT. 1921 · X · Ida Pruitt, her mark · Witness: A. Sloane, · Fourth Pct."]);
    const all = runs(stove);
    expect(all.filter((r) => r.ink !== "print").map((r) => r.text)).toEqual(["OCT. 1921", "X", "Ida Pruitt, her mark"]);
    expect(new Set(all.filter((r) => r.ink !== "print").map((r) => r.ink))).toEqual(new Set(["pen"]));
    expect(wordsOf(stove)).toBe("OCT. 1921 X Ida Pruitt, her mark Witness: A. Sloane, Fourth Pct.");
    const [x, y, w, h] = stove.blocks[0]!.box;
    // Right of the left hand's fingertip and its shadow (x 712, 765), left of the glove's shadow (x 1017), under the
    // pen's nib (y 468), over the bottom border (y 688).
    expect(x).toBeGreaterThan(765);
    expect(x + w).toBeLessThan(1017);
    expect(y).toBeGreaterThan(468);
    expect(y + h).toBeLessThan(688);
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

  it("leaves the stove's blank empty on its stand-in, where the words go until the painting lands", () => {
    // draw/hub.ts draws the stove's form under the pen at y 438 to 464 and the glove from x 1120: the block sits below
    // the pen and left of the glove.
    const [sx, sy, sw] = SET_WORDS["panel/intro/stove"]!.blocks[0]!.box;
    expect(sy).toBeGreaterThan(464);
    expect(sx + sw).toBeLessThan(1120);
  });
});
