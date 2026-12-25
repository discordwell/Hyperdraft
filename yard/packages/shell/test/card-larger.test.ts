// A card's words and its name for a player who has the text larger (src/ui/card/larger.ts). Regression (one game's lead,
// 2026-12-24): with the text at Largest every page followed him and no card did.

import { describe, expect, it } from "vitest";
import { TEXT_MORE } from "../src/theme/text.ts";
import { ART_STEPS, FACE_ASPECT, GLYPH_WINDOW, fitText, padOf, shareFace, windowHeight } from "../src/ui/card/Card.tsx";
import type { Settable } from "../src/ui/card/Card.tsx";
import type { NamedStep } from "../src/ui/card/larger.ts";
import { largerNames, largerShare, largerThan, largerWords } from "../src/ui/card/larger.ts";
import type { NameStep } from "../src/ui/card/name.ts";
import { NAME_INK, NAME_LINE, lineNameSteps, nameBox, nameSteps, phoneNameSteps } from "../src/ui/card/name.ts";

const GROW = 1 + TEXT_MORE.largest, W = 170, H = W / FACE_ASPECT, PAD = padOf(W);
const windowAt = (step: number): number => windowHeight(W - 2 * PAD, H, PAD, step);
const steps = ART_STEPS.map((_, i) => i);

/** Words so many lines long at 16 px, on a face whose words and picture share `room` px: more of them the larger they are. */
const words = (lines: number, room = 170) => (px: number, art: number): number | null => ((free) => (free < 0 ? null : free))(room - windowAt(art) - Math.ceil(lines * (px / 16)) * px * 1.2);

describe("a card's words where the player has the text larger", () => {
  it("stand as much larger as he has it where the card has the room, and as at the normal size where he has it so", () => {
    const holds = words(2), at = { px: 16, art: 0, free: holds(16, 0)! };
    expect(largerWords(at, holds, windowAt, steps, GLYPH_WINDOW, GROW)).toMatchObject({ px: 20, art: 0 });
    expect(largerWords(at, holds, windowAt, steps, GLYPH_WINDOW, 1)).toBe(at);
  });

  it("take half of the picture's height at the most, and are then as large as that holds", () => {
    for (const lines of [3, 4, 5, 6]) {
      const holds = words(lines), art = steps.find((a) => holds(12, a) !== null)!, at = { px: 12, art, free: holds(12, art)! }, now = largerWords(at, holds, windowAt, steps, GLYPH_WINDOW, GROW);
      expect(now.px).toBeGreaterThanOrEqual(at.px);
      expect(windowAt(now.art)).toBeGreaterThanOrEqual(windowAt(at.art) / 2);
      expect(holds(now.px, now.art)).not.toBeNull();
      // Nothing larger would have stood there.
      for (const px of largerThan(at.px, GROW).filter((n) => n > now.px)) expect(steps.filter((a) => a >= at.art && windowAt(a) >= windowAt(at.art) / 2 && holds(px, a) !== null)).toEqual([]);
    }
  });

  it("are fitted so on the page, whose elements stand after it as they stood", () => {
    const style = { height: "70px", marginBottom: "6px" }, own = { fontSize: "13px", lineHeight: "1.22" }, pic = { style } as HTMLElement;
    const tall = (): number => 3 * parseFloat(own.fontSize) * 1.2, room = (): number => 150 - parseFloat(style.height) - parseFloat(style.marginBottom);
    const range = { selectNodeContents: () => {}, getClientRects: () => [] };
    const text = { style: own, clientWidth: 150, scrollWidth: 150, ownerDocument: { createRange: () => range }, offsetHeight: 80, getBoundingClientRect: () => ({ height: 80, left: 0, right: 150, top: 0, bottom: 80 }), firstElementChild: { get offsetHeight() { return tall(); } } } as unknown as HTMLElement;
    Object.defineProperties(text, { clientHeight: { get: room }, scrollHeight: { get: tall } });
    const fit = (grow: number) => fitText(text, pic, windowAt, [16, 15, 14, 13, 12, 11], 0, [], false, 0, grow);
    const normal = fit(1), largest = fit(GROW);
    expect(normal).toMatchObject({ text: 0, art: 0 });
    expect("larger" in normal).toBe(false);
    expect(largest).toMatchObject({ text: 0, larger: 20 });
    expect([style, own]).toEqual([{ height: "70px", marginBottom: "6px" }, { fontSize: "13px", lineHeight: "1.22" }]);
  });

  it("grow on a face that opens on the first thing it does, with every sentence it had", () => {
    const set: Settable = { lines: 3, opens: true, at: (px, lines) => ({ px, first: px * 1.2, broken: false, tall: (lines + 1) * px * 1.15 }) }, room = 190, most = 80;
    const at = shareFace(set, H, room, most, 15, undefined), now = largerShare(at, (px) => set.at(px, at.lines), room, 4, 36, GROW);
    expect(now.px).toBeGreaterThan(at.px);
    expect([now.lines, now.first]).toEqual([at.lines, now.px * 1.2]);
    expect(now.high).toBeGreaterThanOrEqual(at.high / 2);
    expect(now.high + 4 + set.at(now.px, now.lines)!.tall).toBeLessThanOrEqual(room);
  });
});

describe("a card's name where the player has the text larger", () => {
  const plain = ({ at: _, over: __, ...step }: NamedStep): NameStep => step;

  it("is tried larger on one line, and then as it was", () => {
    const was = nameSteps(false, true), now = largerNames(was, GROW).map(plain);
    expect(now.slice(0, 5)).toEqual([23, 22, 21, 20, 19].map((px) => ({ px, wrap: false })));
    expect(now.slice(5)).toEqual(was);
    expect([largerNames(was, 1).map(plain), largerThan(14.5, 1), largerThan(14.5, 1.15)]).toEqual([was, [], [16, 15]]);
  });

  it("grows on a row of its own too, for one too long to stand beside the cost", () => {
    const own = largerNames(phoneNameSteps(false, false, 16), GROW).filter((s) => s.own === true && !s.wrap);
    expect(own.slice(0, 6).map((s) => s.px)).toEqual([23, 22, 21, 20, 19, 18]);
    // Its row is as high as it was, whatever the name's own box is.
    const high = (s: NameStep): number => Number(nameBox(s).paddingTop) * 2 + NAME_LINE * s.px;
    expect(own.slice(0, 6).map((s) => Math.round(100 * (high(s) - 2 * s.over)))).toEqual(Array(6).fill(Math.round(100 * high(own[5]!))));
  });

  it("stands over a row as high as the game says, which reads all its names at a size of its own", () => {
    const tall = NAME_LINE + 2 * NAME_INK, asked = largerNames(lineNameSteps(24.5), 1, 19);
    for (const s of asked) expect(tall * s.px - 2 * s.over).toBeCloseTo(tall * Math.min(s.px, 19), 6);
    expect(asked[0]!.over).toBeGreaterThan(0);
    expect(largerNames(lineNameSteps(24.5), 1).every((s) => s.over === 0)).toBe(true);
  });

  // One game's sheet draws the steps it knows by their numbers: "0 to 2 beside the price, 3 to 8 under it".
  it("keeps the numbers of its steps, whatever stands before them", () => {
    const was = phoneNameSteps(false, false, 16), now = largerNames(was, GROW);
    expect(now.filter((s) => s.px <= 18).map((s) => s.at)).toEqual(was.map((_, i) => i));
    expect(now.filter((s) => s.px > 18).map((s) => was[s.at]!.own === true)).toEqual(now.filter((s) => s.px > 18).map((s) => s.own === true));
  });
});
