// The words set on pictures (story v3 section 7, BUILD.md K10): each block in its painting's measured blank, the story's
// words word for word, names and marks in the hand in the ink that wrote that paper, printed words in type. The page
// check (gfx/input/set-words.spec.ts) holds each drawn word inside its block at three window sizes.

import { describe, expect, it } from "vitest";
import { noir, noirStory } from "@yard/content-noir";
import type { PictureWords, Quad, WordBlock } from "../../src/run/set-words.ts";
import { SET_WORDS, WALT_HOME_CRATES, artOf, dayWords, laid, leadWords, quadBox, wordsOf } from "../../src/run/set-words.ts";
import { LEDGER_BANDS, LEDGER_PAGES, ledgerWords } from "../../src/run/Ledger.tsx";
import { papersToday } from "../../src/run/hub/Office.tsx";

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

  it("writes on Ida's paper what she asks him to read, without the witness, whose name he leaves out", () => {
    expect(noirStory.intro.map((p) => p.panel)).toContain("panel/intro/desk");
    const paper = SET_WORDS["panel/intro/desk"]!;
    expect(text(paper)).toEqual(["OCT. 1921", "One girl, on account", "X  Ida Pruitt, her mark"]);
    expect(new Set(runs(paper).map((r) => r.ink))).toEqual(new Set(["carbon"]));
    expect(wordsOf(paper)).not.toMatch(/sloane|witness/i);
    // Read on a phone held sideways (844 wide), where the painting's 1672 px stand at half their size.
    for (const b of paper.blocks) expect((b.hand * 844) / paper.size[0]).toBeGreaterThan(18);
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

// Her Mark 4b, W11 (2026-12-10): Act 2's words set on its pictures, each from the words table by key.
describe("Act 2's words set on pictures", () => {
  /** Whether a point lies inside a convex polygon (either winding), `slack` px outside allowed. */
  const inside = (poly: readonly (readonly [number, number])[], [px, py]: readonly [number, number], slack = 0.5): boolean => {
    const sides = poly.map((a, i) => {
      const b = poly[(i + 1) % poly.length]!;
      return ((b[0] - a[0]) * (py - a[1]) - (b[1] - a[1]) * (px - a[0])) / Math.hypot(b[0] - a[0], b[1] - a[1]);
    });
    return sides.every((d) => d >= -slack) || sides.every((d) => d <= slack);
  };

  it("stencils Down Number Nine's two crates, two lines a crate, the table's string whole and in order", () => {
    const crates = SET_WORDS["close/down_number_nine"]!;
    // new:close:down_number_nine:painted, split at its middle «·» (words-art-report.md's two blanks).
    expect(crates.blocks.map((b) => b.lines.map((l) => l[0]!.text))).toEqual([["Consigned to", "C. Ashworth"], ["Civic Improvement League", "Crown Hill"]]);
    expect(wordsOf(crates)).toBe("Consigned to C. Ashworth Civic Improvement League Crown Hill");
    // Inside each painted panel (762-1204 x 294-394; 758-1216 x 570-672), upright.
    const [top, bottom] = crates.blocks;
    for (const [b, [x0, y0, x1, y1]] of [[top!, [762, 294, 1204, 394]], [bottom!, [758, 570, 1216, 672]]] as const) {
      const [x, y, w, h] = b.box;
      expect(b.turn ?? 0).toBeCloseTo(0, 5);
      expect(x).toBeGreaterThanOrEqual(x0);
      expect(y).toBeGreaterThanOrEqual(y0);
      expect(x + w).toBeLessThanOrEqual(x1);
      expect(y + h).toBeLessThanOrEqual(y1);
    }
  });

  // Her Mark 4c, item 5 (the split's ruling 25): the walt_home close paints no crates, so two are drawn in code by the
  // track and the same string is set on them, two lines a crate.
  it("stencils the two crates drawn on the walt_home close, each line inside its crate's blank, clear of Nell", () => {
    const home = SET_WORDS["close/down_number_nine.walt_home"]!;
    expect(home.blocks.map((b) => b.lines.map((l) => l[0]!.text))).toEqual([["Consigned to", "C. Ashworth"], ["Civic Improvement League", "Crown Hill"]]);
    expect(wordsOf(home)).toBe(wordsOf(SET_WORDS["close/down_number_nine"]!));
    expect(home.drawn).toContain("<rect");
    home.blocks.forEach((b, i) => {
      const [x, y, w, h] = b.box;
      const crate = WALT_HOME_CRATES[i]!;
      const [px, py, pw, ph] = crate.panel;
      expect(x >= px && y >= py && x + w <= px + pw && y + h <= py + ph, `block ${i} in its blank`).toBe(true);
      const [ex, ey, ew, eh] = crate.end;
      expect(px >= ex && py >= ey && px + pw <= ex + ew && py + ph <= ey + eh, `blank ${i} on its crate`).toBe(true);
      // Nell's coat reaches x 1335 below y 650 (measured on the painting); the tunnel's floor runs to the frame's edge.
      expect(ex).toBeGreaterThan(1340);
      expect(ex + ew).toBeLessThanOrEqual(1672);
      expect(ey + eh).toBeLessThanOrEqual(941);
      // At a 1024-wide window the close's found thing is about 900 px wide: every word at 13.5 px or more.
      expect(b.print * (900 / 1672)).toBeGreaterThanOrEqual(13.5);
    });
  });

  // Regression (the Her Mark 4b look, finding 4): the rally's three portraits of one face carried no years, so the family
  // resemblance showed only on a run that took Glass Plates. The close paints three brass plaques under them.
  it("sets a year on each of the three plaques under the portraits in the rally's close, left to right, inside each", () => {
    const close = SET_WORDS["close/last_rally"]!;
    expect(wordsOf(close)).toBe("Pay to the order of the Ashworth Trust 1889 1909 1929");
    const plaques = close.blocks.slice(-3);
    expect(plaques.map((b) => b.lines.map((l) => l[0]!.text))).toEqual([["1889"], ["1909"], ["1929"]]);
    expect(new Set(plaques.flatMap((b) => b.lines.flat().map((r) => r.ink)))).toEqual(new Set(["print"]));
    // Each inside its plaque as painted (close.last_rally, 1672 x 941): the brass between its edges, clear of the frames
    // above (their foot at about 340, 325, 315) and of the wall below.
    const brass = [[[904, 348], [1015, 341], [1015, 372], [904, 379]], [[1179, 335], [1295, 326], [1295, 357], [1179, 366]], [[1475, 326], [1596, 317], [1596, 349], [1475, 358]]] as const;
    plaques.forEach((b, i) => {
      for (const c of corners(b)) expect(inside(brass[i]!, c), `plaque ${i + 1}: ${c[0].toFixed(0)},${c[1].toFixed(0)}`).toBe(true);
    });
  });

  it("sets Doc's toe tag only on Act 2 day 5's: the tag channel lays the same picture blank for every other lead", () => {
    expect(SET_WORDS["office/prop/tag"]).toBeUndefined();
    expect(dayWords("office/prop/tag", 2, 5)).toBe("office/prop/tag@act2-day5");
    expect(artOf("office/prop/tag@act2-day5")).toBe("office/prop/tag");
    for (const [act, day] of [[1, 5], [2, 4], [2, 6], [3, 5]] as const) expect(dayWords("office/prop/tag", act, day)).toBeNull();
    const tag = SET_WORDS["office/prop/tag@act2-day5"]!;
    // plan:STORY.md §10.2 [2, day 5, Doc's toe tag], in pencil, with no name on it.
    expect(wordsOf(tag)).toBe("Two drowned miners came in with salt water in their lungs. Where'd they find salt water in Harrow?");
    expect(new Set(runs(tag).map((r) => r.ink))).toEqual(new Set(["pencil"]));
  });

  it("keeps the toe tag's words on the tag's face, along it and clear of its eyelet", () => {
    // The tag's yellow body, measured on the painting (office.prop.tag, 744 x 512): its long edges at about 27 degrees,
    // the eyelet's washer about (215, 152) with a radius of 52.
    const body = [[284, 50], [720, 262], [738, 288], [582, 502], [146, 290]] as const;
    const b = SET_WORDS["office/prop/tag@act2-day5"]!.blocks[0]!;
    expect(b.turn).toBeCloseTo(27, 0);
    for (const c of corners(b)) {
      expect(inside(body, c), `${c[0].toFixed(0)},${c[1].toFixed(0)} on the tag`).toBe(true);
      expect(Math.hypot(c[0] - 215, c[1] - 152), "clear of the eyelet").toBeGreaterThan(60);
    }
    // The box's left edge passes the eyelet at more than its radius.
    const [x, y, w, h] = b.box;
    const t = (b.turn! * Math.PI) / 180;
    const u = (215 - (x + w / 2)) * Math.cos(t) + (152 - (y + h / 2)) * Math.sin(t);
    expect(-u - w / 2).toBeGreaterThan(52);
  });

  it("sets Pour Night's note only on its lead's note, in pencilled block capitals", () => {
    expect(leadWords("office/prop/note", "a2_6_pour_night")).toBeNull();
    expect(leadWords("office/prop/note.pour_night", "a2_6_pour_night")).toBe("office/prop/note.pour_night@a2_6_pour_night");
    expect(leadWords("office/prop/note.pour_night", "a2_1_crates_off_the_molly_b")).toBeNull();
    const note = SET_WORDS["office/prop/note.pour_night@a2_6_pour_night"]!;
    // new:lead:a2_6_pour_night:note.
    expect(wordsOf(note)).toBe("GUS VUKOVICH POURS CONCRETE AT TEN TONIGHT. THE THREE WHO TALKED TO THE UNION LAWYER ARE ON HIS CREW.");
    expect(runs(note).every((r) => r.ink === "pencil" && r.text === r.text.toUpperCase())).toBe(true);
  });

  it("opens Act 2 day 5's toe tag large with its words, and no other day's tag", () => {
    const arrivals = [{ lead: "street_rye_under_the_bread_act2", show: { prop: "tag" as const } }];
    expect(papersToday(2, 5, { own: "tag", arrivals })).toEqual([{ id: "tag", art: "office/prop/tag", words: "office/prop/tag@act2-day5" }]);
    // The tag channel's own tag (Rye Under the Bread, Doc's) is blank: nothing opens.
    expect(papersToday(2, 6, { own: null, arrivals })).toEqual([]);
    expect(papersToday(1, 5, { own: "tag", arrivals: [] })).toEqual([]);
  });

  it("sets the Ledger's Act 2 line under its headline, inside the painted band, and none on the ending's page", () => {
    const act2 = ledgerWords(LEDGER_PAGES["2-closing"]);
    expect(act2.names).toEqual(["masthead", "headline", "below"]);
    expect(act2.set.blocks.map((b) => b.lines.map((l) => l[0]!.text))).toEqual([["THE HARROW LEDGER"], ["MAYOR LOST IN MINE FLOOD", "GORSKI ELECTED"], ["ASHWORTH TRUST SAYS MINERS STILL OWE"]]);
    const ending = ledgerWords(LEDGER_PAGES.ending);
    expect(ending.names).toEqual(["masthead", "headline"]);
    expect(ending.set.blocks.map((b) => b.lines.map((l) => l[0]!.text))).toEqual([["THE HARROW LEDGER"], ["ASHWORTH TRUST CLOSES ITS DOORS", "ALDERMAN ASHWORTH MISSING"]]);
    // Every block lies along its band and inside it; the smaller line below the headline's.
    for (const page of [act2, ending]) {
      const [mast, ...rest] = page.set.blocks;
      for (const c of corners(mast!)) expect(inside(LEDGER_BANDS.masthead, c)).toBe(true);
      for (const b of rest) for (const c of corners(b)) expect(inside(LEDGER_BANDS.headline, c), `${c[0].toFixed(0)},${c[1].toFixed(0)}`).toBe(true);
      for (const b of page.set.blocks) expect(b.turn!).toBeLessThan(-3);
    }
    const [, head, below] = act2.set.blocks;
    expect(below!.box[1]).toBeGreaterThan(head!.box[1] + head!.box[3] - 2);
    // At a 1024-wide window the closing's panel is about 901 px wide: the smaller line at 13.5 px or more.
    expect(below!.lines[0]![0]!.size! * (901 / 1672)).toBeGreaterThanOrEqual(13.5);
  });
});

// Her Mark 4c (W11 for Act 3): Act 3's set pictures checked where the built Act 3 shows them: every close the table's
// words are set on is a picture some case's close shows (Stop Press's proof with the fire unanswered, the Reading Room's
// row, Every Death's two signatures; Down Number Nine's two), and the opening's carbon a panel of Act 3's opening.
describe("Act 3's words set on pictures", () => {
  it("sets words only on closes the built game shows, and on the carbon Act 3's opening shows", () => {
    const shown = new Set(noirStory.cases.flatMap((c) => [c.picture?.cracked, c.picture?.passed, ...(c.picture?.when ?? []).map((w) => w.then)]).filter((k): k is string => k !== undefined));
    for (const key of Object.keys(SET_WORDS).filter((k) => k.startsWith("close/"))) expect(shown, key).toContain(artOf(key));
    for (const k of ["close/stop_press.fire_unanswered", "close/reading_room", "close/every_death", "close/down_number_nine", "close/down_number_nine.walt_home"]) expect(SET_WORDS[k], k).toBeDefined();
    expect(JSON.stringify(noir.content.acts.find((a) => a.act === 3)!.opening)).toContain("a3.carbon");
  });
});
