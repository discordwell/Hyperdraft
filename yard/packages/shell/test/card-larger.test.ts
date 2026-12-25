// A card's words and its name for a player who has the text larger (src/ui/card/larger.ts). Regression (one game's lead,
// 2026-12-24): with the text at Largest every page followed him and no card did.

import { describe, expect, it } from "vitest";
import { TEXT_MORE } from "../src/theme/text.ts";
import { ART_STEPS, FACE_ASPECT, GLYPH_WINDOW, padOf, windowHeight } from "../src/ui/card/Card.tsx";
import { largerWords } from "../src/ui/card/larger.ts";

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

  // The same lead, 2026-12-25: for 1.7 px more of its words a card's picture went from 51 to 25 px, and one 59 px high would not go down to 29 at all.
  it("get half of its picture where they come out as large as he has it, and not for one px", () => {
    const at = { px: 16, art: 0, free: 5 }, half = ART_STEPS.indexOf(0.5), high = (px: number) => (step: number) => Math.floor(px * ART_STEPS[step]!);
    const upTo = (most: number) => (px: number, art: number) => (px === at.px || (px <= most && art >= half) ? 5 : null);
    expect(largerWords(at, upTo(20), high(59), steps, GLYPH_WINDOW, GROW)).toMatchObject({ px: 20, art: half });
    expect(largerWords(at, upTo(17), high(60), steps, GLYPH_WINDOW, GROW)).toBe(at);
  });
});
