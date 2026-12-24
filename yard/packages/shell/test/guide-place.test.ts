// Where the first fight's guide stands (wiki/Tutorial.tsx `guidePlace`): beside what it points at, never over it, and
// with its Skip over no control a finger or the pointer can press now.

import { describe, expect, it } from "vitest";
import { placeTip } from "../src/ui/Tip.tsx";
import { guidePlace, mayStay, seenIn, waitsFor } from "../src/wiki/Tutorial.tsx";

type Box = { readonly x: number; readonly y: number; readonly w: number; readonly h: number };
const meets = (a: Box, b: Box): boolean => a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe("the guide's place", () => {
  // A phone's box (844 by 390) with the bench's column of UNDO over FIRE at its right edge; the guide points at FIRE.
  const room = { w: 844, h: 390 };
  const fire = { x: 760, y: 300, w: 70, h: 44 };
  const undo = { x: 760, y: 250, w: 70, h: 44 };
  const hand = [0, 1, 2, 3, 4].map((i) => ({ x: 120 + i * 100, y: 270, w: 96, h: 134 }));
  const size = { w: 200, h: 60 };
  const skip = { x: 140, y: 8, w: 52, h: 44 };
  const at = (p: { readonly x: number; readonly y: number }): Box => ({ ...p, ...size });
  const skipAt = (p: { readonly x: number; readonly y: number }): Box => ({ x: p.x + skip.x, y: p.y + skip.y, w: skip.w, h: skip.h });

  // Regression (shell-wiki verify, round 3): the guide cleared only its target, so step 2 of bench-wiki's guide ("Then
  // press FIRE.") stood over UNDO with its SKIP over UNDO's centre; a tap meant for UNDO ended the guide.
  it("stands over no live control beside the target where it can, its Skip over none", () => {
    const old = placeTip(fire, size, room, [fire]);
    expect(meets(skipAt(old), undo), "the old place: Skip over UNDO").toBe(true);
    const p = guidePlace(fire, size, skip, room, [fire, undo, ...hand]);
    expect(meets(at(p), fire)).toBe(false);
    for (const c of [undo, ...hand]) expect(meets(at(p), c)).toBe(false);
  });

  it("in a box with no place clear of every control, takes the least pressed one, its Skip over no control", () => {
    // Rows of controls 50 tall with 20 between: no 60-tall box clears them, but a Skip of 44 fits between two rows.
    const rows = [0, 1, 2, 3, 4, 5].map((i) => ({ x: 0, y: i * 70, w: 844, h: 50 }));
    const target = { x: 400, y: 0, w: 44, h: 44 };
    const controls = [target, ...rows.slice(1)];
    const p = guidePlace(target, size, { x: 140, y: 8, w: 52, h: 18 }, room, controls);
    expect(meets(at(p), target)).toBe(false);
    for (const c of controls) expect(meets({ x: p.x + 140, y: p.y + 8, w: 52, h: 18 }, c), `Skip over ${JSON.stringify(c)}`).toBe(false);
  });

  it("stands where it stood before wherever the old place met no control (the desk's guide, as it was)", () => {
    const desk = { w: 1440, h: 900 };
    const t = { x: 600, y: 700, w: 200, h: 150 };
    const far = [{ x: 1300, y: 820, w: 120, h: 60 }];
    expect(guidePlace(t, size, skip, desk, far)).toEqual(placeTip(t, size, desk, [t]));
  });

  // Regression (the owner, 2026-12-22): the Beast's first words, "Click a card, then click a thing to frighten it.", stood
  // on the numbers of two of the three things. The page of that fight at 1728 by 934 (1665 by 900): a hand of five under
  // three things, each with its line, its intent over it.
  describe("with what its words speak about on the page", () => {
    const desk = { w: 1665, h: 900 };
    const words = { w: 260, h: 58 };
    const skipOf = { x: 196, y: 15, w: 54, h: 28 };
    const cards = [0, 1, 2, 3, 4].map((i) => ({ x: 102 + i * 178, y: 664, w: 168, h: 200 }));
    const things = [860, 1160, 1460].flatMap((x) => [{ x: x - 140, y: 380, w: 280, h: 196 }, { x: x - 110, y: 580, w: 220, h: 56 }, { x: x - 30, y: 320, w: 60, h: 34 }]);

    it("stands on none of it, from any card of the hand, nor on a card", () => {
      for (const [i, t] of cards.entries()) {
        const p = { ...guidePlace(t, words, skipOf, desk, cards, things), ...words };
        for (const x of [...things, ...cards]) expect(meets(p, x), `from card ${i + 1}, over ${JSON.stringify(x)}`).toBe(false);
      }
      // Without being told what its words speak about it stood on a thing's line from the last two cards.
      expect(things.some((x) => meets({ ...guidePlace(cards[4]!, words, skipOf, desk, cards), ...words }, x))).toBe(true);
    });

    // Regression (measured 2026-12-23): every place of the page was told whole, over and over while a card was in the air,
    // 25 to 50 ms of each step of a first fight.
    it("is found without telling at every place what it covers", () => {
      let asked = 0;
      const counted = things.map((x) => ({ ...x, get h() { asked++; return x.h; } }));
      guidePlace(cards[4]!, words, skipOf, desk, cards, counted);
      const places = Math.ceil((desk.w - words.w) / 8) * Math.ceil((desk.h - words.h) / 8);
      expect(asked / things.length).toBeLessThan(places / 4);
    });

    it("covers a control before what its words speak about, where no place is clear of both", () => {
      const room = { w: 600, h: 200 };
      const t = { x: 0, y: 150, w: 60, h: 40 };
      const about = [{ x: 0, y: 0, w: 600, h: 100 }];
      const control = { x: 80, y: 110, w: 520, h: 90 };
      const p = { ...guidePlace(t, { w: 200, h: 60 }, { x: 0, y: 0, w: 0, h: 0 }, room, [t, control], about), w: 200, h: 60 };
      expect(meets(p, about[0]!)).toBe(false);
      expect(meets(p, control)).toBe(true);
    });
  });

  it("beside a whole hand, stands at its middle and not over the button past its end", () => {
    const table = { w: 1494, h: 934 };
    const whole = { x: 155, y: 741, w: 1094, h: 185 };
    const line = { x: 16, y: 656, w: 910, h: 42 };
    const end = { x: 1318, y: 843, w: 156, h: 66 };
    const p = guidePlace(whole, { w: 356, h: 64 }, { x: 288, y: 18, w: 68, h: 28 }, table, [whole, line, end]);
    expect(p.y + 64).toBeLessThanOrEqual(line.y);
    expect(Math.abs(p.x + 178 - (whole.x + whole.w / 2))).toBeLessThan(40);
  });

  // Regression (filmed, 2026-12-23): as a card was taken up the guide stood in up to four places within a second.
  it("stays where it was put for the whole step, unless that is on what it points at now, on more of what it speaks about, or its Skip on a control", () => {
    const put = at({ x: 300, y: 60 }), thing = { x: 520, y: 40, w: 100, h: 120 };
    const stays = (t: Box, controls: readonly Box[] = hand, about: readonly Box[] = [thing], on = 0): boolean => mayStay(put, t, skip, room, controls, about, on);
    for (const t of [...hand, thing, fire]) expect(stays(t), JSON.stringify(t)).toBe(true);
    expect(stays(hand[1]!, [...hand, { x: 310, y: 70, w: 60, h: 30 }]), "a card on its way under its words").toBe(true);
    expect(stays({ x: 480, y: 40, w: 100, h: 120 })).toBe(false);
    expect(stays(hand[1]!, [undo, { x: 440, y: 70, w: 52, h: 30 }])).toBe(false);
    const comes = { x: 460, y: 40, w: 100, h: 120 };
    expect(stays(hand[1]!, hand, [comes])).toBe(false);
    expect(stays(hand[1]!, hand, [comes], 40 * 60), "it lay there from the first").toBe(true);
  });

  it("stands where it is while cards in the air make another place the best one for a moment, and goes there once it stays the best", () => {
    let w = waitsFor(null, { x: 342, y: 750 }, 0);
    for (const [x, y, now] of [[241, 750, 250], [143, 808, 350], [143, 808, 600]] as const) {
      expect(w).not.toBeNull();
      w = waitsFor(w, { x, y }, now);
    }
    expect(w).not.toBeNull();
    expect(waitsFor(w, { x: 143, y: 808 }, 700)).toBeNull();
  });

  it("knows what it points at is out of the picture for a moment, and does not take it for something in the corner", () => {
    const at = (left: number, top: number, width: number, height: number) => ({ offsetWidth: width, getBoundingClientRect: () => ({ left, top, width, height }) }) as unknown as HTMLElement;
    const box = at(10, 10, 864, 467);
    expect(seenIn(box, at(110, 60, 20, 10))).toEqual({ x: 100, y: 50, w: 20, h: 10 });
    expect(seenIn(box, at(0, 0, 0, 0))).toBeNull();
  });
});
