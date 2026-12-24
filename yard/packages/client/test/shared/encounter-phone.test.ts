// The encounter on the phone form (encounter-phone.ts), over the phone's sizes from 660 by 340 to 932 by 430: every
// region inside the screen, no two presses on each other, every press at least 44 on its smaller side, the hand a row
// (or two) of tabs whose names have room, END TURN at the bottom right, and the figures with room to be seen.

import { placeRow } from "../../src/encounter/IntentChips.tsx";
import { tabFoot, tabLines } from "../../src/encounter/PhoneHand.tsx";
import { describe, expect, it } from "vitest";
import type { EncounterCounts, EncounterLayout } from "../../src/shared/layout/encounter.ts";
import { CHIP_H, STAGE, encounterLayout, slipRects } from "../../src/shared/layout/encounter.ts";
import { PHONE_ENC, PHONE_PILES, RAISED, phoneRaisedRects, phoneSlotRects } from "../../src/shared/layout/encounter-phone.ts";
import type { Frame, Rect } from "../../src/shared/layout/screens.ts";
import { frameOf } from "../../src/shared/layout/screens.ts";

const WIDTHS = [660, 700, 712, 750, 800, 844, 880, 932];
const HEIGHTS = [340, 360, 375, 390, 410, 430];
const TAP = 44;

function phone(w: number, h: number): Frame {
  const r = frameOf({ w, h });
  if (!r.ok || r.frame.form !== "phone") throw new Error(`${w}x${h} is no phone frame`);
  return r.frame;
}

const inside = (r: Rect, f: Frame) => r.x >= -1e-6 && r.y >= -1e-6 && r.x + r.w <= f.size.w + 1e-6 && r.y + r.h <= f.size.h + 1e-6;
const overlap = (a: Rect, b: Rect) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 0.5 && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 0.5;
/** The undo press left of END TURN (SpendClip.tsx `UndoButton` on the phone). */
const undo = (l: EncounterLayout): Rect => ({ x: l.endTurn.x - TAP - 12, y: l.endTurn.y + (l.endTurn.h - TAP) / 2, w: TAP, h: TAP });

const CROWDS: readonly (readonly number[])[] = [[1], [1, 1], [1.2, 1, 1], [1.5, 1], Array(6).fill(1), Array(9).fill(0.4)];

/** Where a card is let go to be spent: a slot each, or the one clip that holds them as slips. */
const takes = (l: EncounterLayout): readonly Rect[] => (l.slips !== undefined ? [l.clip] : l.clipSlots);

function each(fn: (f: Frame, l: EncounterLayout, c: EncounterCounts) => void): void {
  for (const w of WIDTHS)
    for (const h of HEIGHTS) {
      const f = phone(w, h);
      for (const heights of CROWDS)
        for (const hand of [0, 1, 5, 7, 10])
          for (const spendSlots of [1, 2, 3, 10])
            for (const kit of [false, true]) {
              const c: EncounterCounts = { heights, tallest: Math.max(1, ...heights), hand, spendSlots, augie: STAGE.detectiveX, kit };
              fn(f, encounterLayout(f, c), c);
            }
    }
}

describe("the phone's encounter", () => {
  it("is the phone's own layout at every phone size", () => {
    each((f, l) => {
      expect(l.phone).toBe(true);
      expect(f.scale).toBeLessThanOrEqual(1);
    });
  });

  it("keeps every region inside the screen", () => {
    each((f, l) => {
      const named: Record<string, Rect> = { runBar: l.runBar, caseBand: l.caseBand, band: l.band, stage: l.stage, hand: l.hand, clip: l.clip, endTurn: l.endTurn, leftColumn: l.leftColumn, playerPlate: l.playerPlate, undo: undo(l), bottom: l.bottom };
      l.handCards.forEach((r, i) => (named[`tab${i}`] = r));
      takes(l).forEach((r, i) => (named[`slot${i}`] = r));
      l.enemyPlates.forEach((r, i) => (named[`plate${i}`] = r));
      for (const [k, r] of Object.entries(named)) expect(inside(r, f), `${k} at ${f.size.w}x${f.size.h}`).toBe(true);
    });
  });

  it("puts no press on another", () => {
    each((f, l) => {
      const presses: [string, Rect][] = [["endTurn", l.endTurn], ["undo", undo(l)], ...takes(l).map((r, i): [string, Rect] => [`slot${i}`, r]), ...l.handCards.map((r, i): [string, Rect] => [`tab${i}`, r]), ["leftColumn", l.leftColumn], ["runBar", l.runBar]];
      for (let i = 0; i < presses.length; i++)
        for (let j = i + 1; j < presses.length; j++) expect(overlap(presses[i]![1], presses[j]![1]), `${presses[i]![0]} on ${presses[j]![0]} at ${f.size.w}x${f.size.h}`).toBe(false);
      // The band's panel and the bar's buttons share the strip, side by side.
      expect(overlap(l.band, l.runBar)).toBe(false);
      // The plates: each enemy's clear of the next and of Augie's, and none on the left column or the bottom row.
      for (let i = 1; i < l.enemyPlates.length; i++) expect(l.enemyPlates[i]!.x - l.enemyPlates[i - 1]!.x).toBeGreaterThan(0);
      if (l.enemyPlates[0] !== undefined) expect(overlap(l.playerPlate, l.enemyPlates[0])).toBe(false);
      expect(overlap(l.playerPlate, l.leftColumn)).toBe(false);
      for (const p of [l.playerPlate, ...l.enemyPlates]) expect(p.y + p.h).toBeLessThanOrEqual(l.hand.y + 1e-6);
    });
  });

  it("makes every press at least 44 on its smaller side", () => {
    each((f, l, c) => {
      for (const r of [l.endTurn, undo(l), ...takes(l)]) expect(Math.min(r.w, r.h)).toBeGreaterThanOrEqual(TAP);
      for (const r of l.handCards) expect(Math.min(r.w, r.h), `a tab of ${c.hand} at ${f.size.w}x${f.size.h}`).toBeGreaterThanOrEqual(TAP);
      expect(l.runBar.h).toBeGreaterThanOrEqual(TAP);
      // The column holds the energy and the piles, each a press wide.
      expect(l.leftColumn.w).toBeGreaterThanOrEqual(TAP);
    });
  });

  it("lays the hand as tabs on the foot, END TURN at the bottom right and the energy at the bottom left", () => {
    each((f, l, c) => {
      expect(l.handCards).toHaveLength(c.hand);
      expect(l.endTurn.x + l.endTurn.w).toBeGreaterThan(f.size.w - 12);
      expect(l.endTurn.y + l.endTurn.h).toBeGreaterThan(f.size.h - 12);
      expect(l.leftColumn.x).toBeLessThan(12);
      expect(l.leftColumn.y + l.leftColumn.h).toBeGreaterThan(f.size.h - 12);
      // A tab has room for a short name on one line, or a long one on two.
      for (const r of l.handCards) expect(r.w).toBeGreaterThanOrEqual(TAP);
      // A whole face fits over the stage, under the strip.
      expect(l.card.h).toBeGreaterThanOrEqual(190);
      expect(l.hand.y - 6 - l.card.h).toBeGreaterThanOrEqual(0);
    });
  });

  // Regression (a player with a phone, 2026-12-24): each place to spend was a slot in the hand's own row, and a witness who
  // spends ten had a hand of slivers 15 px wide.
  it("gives a hand the same room however many cards he can spend, and lays those he spends as slips in one clip, clear of each other", () => {
    each((f, l, c) => {
      if (c.spendSlots <= 2) return;
      const at = `${c.hand} cards, ${c.spendSlots} to spend, at ${f.size.w}x${f.size.h}`;
      expect(l.handCards, at).toEqual(encounterLayout(f, { ...c, spendSlots: 2 }).handCards);
      const slips = slipRects(l.clip, c.spendSlots, c.spendSlots);
      expect(slips).toHaveLength(c.spendSlots);
      slips.forEach((r, i) => {
        expect(inside(r, f), at).toBe(true);
        expect(r.x >= l.clip.x && r.y >= l.clip.y && r.x + r.w <= l.clip.x + l.clip.w && r.y + r.h <= l.clip.y + l.clip.h, at).toBe(true);
        for (const o of slips.slice(i + 1)) expect(overlap(r, o), at).toBe(false);
      });
    });
  });

  // Regression (a player with a phone, 2026-12-24): in the Dance, whose band plays under the file, the count of the cards in
  // play lay on the pile of those gone for good.
  it("keeps the count of the cards in play off his health and off the pile of cards gone for good", () => {
    for (const w of WIDTHS)
      for (const h of HEIGHTS)
        for (const tune of [false, true]) {
          const f = phone(w, h);
          const l = encounterLayout(f, { heights: [1, 1, 1], tallest: 1, hand: 5, spendSlots: 2, augie: STAGE.detectiveX, inPlay: 4, ...(tune ? { tune } : {}) });
          const { left, bottom, w: wide, h: high } = PHONE_PILES.exhausted;
          // Their edges may meet.
          const gone = { x: l.leftColumn.x + left, y: l.leftColumn.y + l.leftColumn.h - bottom - high + 4, w: wide, h: high - 4 };
          const at = `at ${f.size.w}x${f.size.h}${tune ? ", the band playing" : ""}`;
          expect(overlap(l.inPlay, l.health!), at).toBe(false);
          expect(overlap(l.inPlay, gone), at).toBe(false);
        }
  });

  // Regression (a picture of ten cards on a phone, 2026-12-24): the tabs had a name and symbols and no card's picture.
  it("shows as much of each card's picture over its name as the screen has height for, alike on every tab", () => {
    each((f, l, c) => {
      const over = l.handCards.map((r) => r.h - PHONE_ENC.row);
      if (c.hand === 0 || new Set(l.handCards.map((r) => r.y)).size > 1) return;
      expect(new Set(over).size).toBe(1);
      const at = `at ${f.size.w}x${f.size.h}`;
      if (f.size.h >= 390) expect(over[0], at).toBeGreaterThanOrEqual(24);
      else expect(over[0], at).toBeGreaterThanOrEqual(0);
      // The slots and END TURN stay a tap tall, on the foot.
      if (l.slips === undefined) expect(l.clip.h, at).toBe(PHONE_ENC.row);
    });
  });

  it("gives the figures room: the detective at least 90 px tall, standing on the plates", () => {
    each((f, l) => {
      // A hand too big for one row of presses takes a second, and the figures give up its height.
      const rows = new Set(l.handCards.map((r) => r.y)).size;
      expect(l.figureH, `at ${f.size.w}x${f.size.h}`).toBeGreaterThanOrEqual(rows > 1 ? 54 : 90);
      expect(l.floor).toBeLessThan(l.playerPlate.y + 1e-6);
      expect(l.augie.feet.y).toBeLessThanOrEqual(l.floor + 1e-6);
    });
  });

  // Regression (2026-12-24): at the Lamplighters' Round the third man's head rose into the lane, so his chips stood beside
  // it, on the second man's.
  it("a tall man's chips stand over his head where there is room under the run's bar, and every man's in a stretch of its own", () => {
    each((f, l) => {
      const at = `at ${f.size.w}x${f.size.h}, ${l.chips.length} foes`;
      l.chips.forEach((c, i) => {
        if (c.beside !== undefined) {
          expect(c.align, at).toBe("centre");
          expect(c.foot, at).toBeLessThan(l.enemyFeet[i]!.y - l.enemyDrawn[i]!);
          expect(c.foot - CHIP_H * l.u, at).toBeGreaterThan(l.runBar.y + l.runBar.h);
        }
        if (i > 0) expect(l.chips[i - 1]!.x + l.chips[i - 1]!.w, at).toBeLessThanOrEqual(c.x + 1e-6);
      });
    });
    const round = encounterLayout(phone(844, 390), { heights: [1, 1, 1.17], tallest: 1.17, hand: 6, spendSlots: 2, augie: 0.17 });
    expect(round.chips.map((c) => c.beside !== undefined)).toEqual([false, false, true]);
  });

  // Regression (a phone, 2026-12-24): at Mrs. Toth's Furniture the $99 lay over the 10 of the big cousin's second blow, a
  // line of its own over his first.
  it("leaves the purse a place in the top strip where a step is bought with money: no man's second line rises there, and the case's file ends before it", () => {
    const men = { heights: [1.17, 0.9, 1], tallest: 1.17, hand: 5, spendSlots: 2, augie: 0.3 };
    const [with_, without] = [true, false].map((purse) => encounterLayout(phone(844, 390), { ...men, purse })) as [EncounterLayout, EncounterLayout];
    const purse = { ...with_.runBar, w: without.runBar.x - with_.runBar.x };
    expect(purse.w).toBe(PHONE_ENC.purse);
    expect(with_.band.x + with_.band.w).toBeLessThan(purse.x);
    const row = { own: 72, tail: 84, line: 34, high: 70 };
    with_.chips.forEach((c, i) => {
      const p = placeRow(row, 5, c, 19, [with_.runBar], i === 0, with_.chips.filter((o) => o !== c));
      const h = (p.lines === 2 ? row.high : row.line) * p.k;
      expect(overlap({ x: p.slot.x + p.left, y: p.slot.foot - h, w: p.w, h }, purse), `man ${i}`).toBe(false);
    });
  });

  it("draws the slots a card opens within the clip, clear of the hand and END TURN", () => {
    const f = phone(844, 390);
    const l = encounterLayout(f, { heights: [1], tallest: 1, hand: 5, spendSlots: 2, augie: STAGE.detectiveX });
    for (const n of [2, 3, 5])
      for (const r of phoneSlotRects(l.clip, PHONE_ENC.slot, n)) {
        expect(r.x).toBeGreaterThanOrEqual(l.clip.x - 1e-6);
        expect(r.x + r.w).toBeLessThanOrEqual(l.clip.x + l.clip.w + 1e-6);
      }
  });

  // Regression (2026-12-23): Dot, out of the Ragman's cage, stood behind a card in play.
  it("counts the cards in play where naming them would hide whoever stands by", () => {
    const f = phone(844, 390);
    const counts = { heights: [1], tallest: 1, hand: 5, spendSlots: 2, augie: 0.3, inPlay: 1 };
    const named = encounterLayout(f, counts).inPlay;
    const dot = encounterLayout(f, { ...counts, by: [0.17] });
    expect(dot.inPlay.w).toBeLessThan(named.w);
    expect(dot.inPlay.x + dot.inPlay.w).toBeLessThan(0.17 * 844 - 20);
    expect(encounterLayout(f, { ...counts, by: [0.5] }).inPlay).toEqual(named);
  });

  // Regression (LN503; unit hermark-phone, verify r2): with one foe, a card raised from the third tab or later stood its
  // controls column beside its face over the foe's plate, SPEND on the plate's middle, so the tap on the plate that
  // should have played the card spent it (the guided cellar's beat 6, "Play Jab on Sewer Rat 3", the same with three).
  describe("a raised card", () => {
    const raisedEach = (fn: (f: Frame, l: EncounterLayout, tab: number, at: string) => void): void => {
      for (const w of WIDTHS)
        for (const h of HEIGHTS)
          for (const heights of CROWDS)
            for (const hand of [3, 5, 7, 10]) {
              const f = phone(w, h);
              const l = encounterLayout(f, { heights, tallest: Math.max(1, ...heights), hand, spendSlots: 1, augie: STAGE.detectiveX });
              for (let t = 0; t < hand; t++) fn(f, l, t, `tab ${t} of ${hand}, ${heights.length} foes, at ${w}x${h}`);
            }
    };
    const all = (l: EncounterLayout) => l.enemyPlates.map((_, i) => i);

    it("stands inside the screen, its controls a press each and over no part of the bottom row", () => {
      raisedEach((f, l, t, at) => {
        const r = phoneRaisedRects(l, l.handCards[t]!, all(l));
        for (const x of [r.face, r.controls]) expect(inside(x, f), at).toBe(true);
        expect(overlap(r.face, r.controls), at).toBe(false);
        expect(r.controls.w).toBeGreaterThanOrEqual(TAP);
        expect(r.controls.h).toBeGreaterThanOrEqual(RAISED.rows * TAP);
        expect(r.controls.y + r.controls.h, at).toBeLessThanOrEqual(l.bottom.y + 1e-6);
        expect(r.face.y + r.face.h, at).toBeLessThanOrEqual(l.bottom.y + 1e-6);
      });
    });

    it("puts no control on any foe's plate, so a tap on a plate is the plate's", () => {
      raisedEach((_f, l, t, at) => {
        const r = phoneRaisedRects(l, l.handCards[t]!, all(l));
        l.enemyPlates.forEach((p, i) => expect(overlap(r.controls, p), `the controls on plate ${i}, ${at}`).toBe(false));
      });
    });

    it("leaves a lone foe's plate uncovered, from every tab", () => {
      raisedEach((_f, l, t, at) => {
        if (l.enemyPlates.length !== 1) return;
        const r = phoneRaisedRects(l, l.handCards[t]!, [0]);
        expect(overlap(r.face, l.enemyPlates[0]!), `the face on the plate, ${at}`).toBe(false);
        expect(overlap(r.controls, l.enemyPlates[0]!), `the controls on the plate, ${at}`).toBe(false);
      });
    });

    it("leaves the plate of the foe the guided cellar marks uncovered, among several", () => {
      raisedEach((_f, l, t, at) => {
        for (const marked of all(l)) {
          const r = phoneRaisedRects(l, l.handCards[t]!, all(l), marked);
          expect(overlap(r.face, l.enemyPlates[marked]!), `the face on marked plate ${marked}, ${at}`).toBe(false);
        }
      });
    });

    it("stands over its tab when the card takes no foe", () => {
      raisedEach((f, l, t, at) => {
        const tab = l.handCards[t]!;
        const r = phoneRaisedRects(l, tab, []);
        const room = r.face.x >= RAISED.edge - 1e-6 && r.face.x + r.face.w <= f.size.w - RAISED.edge + 1e-6;
        expect(room, at).toBe(true);
        // Its middle over the tab's, unless the screen's edge holds it in.
        const off = Math.abs(r.face.x + r.face.w / 2 - (tab.x + tab.w / 2));
        if (off > 1) expect(r.face.x <= RAISED.edge + 1e-6 || r.face.x + r.face.w + RAISED.apart + RAISED.controls >= f.size.w - RAISED.edge - 1e-6, at).toBe(true);
      });
    });
  });

  it("leaves the desk's layout to the desk", () => {
    const desk = frameOf({ w: 1024, h: 768 });
    expect(desk.ok && desk.frame.form).toBe("desk");
    if (!desk.ok) return;
    expect(encounterLayout(desk.frame, { heights: [1], tallest: 1, hand: 5, spendSlots: 2, augie: STAGE.detectiveX }).phone).toBeUndefined();
  });
});

// Regression (the owner's phone, 844 by 390): with six cards or more a tab showed no symbol, so what a card is spent for
// could be read only by raising each.
describe("a tab's lines", () => {
  it("draw every symbol of a card, inside the tab, at a size that reads", () => {
    for (let w = 44; w <= 132; w++)
      for (const n of [1, 2, 3]) {
        const l = tabLines(w, n);
        expect(l.size, `${n} symbols in ${w}`).toBeGreaterThanOrEqual(9);
        expect(n * l.size + (n - 1), `${n} symbols in ${w}`).toBeLessThanOrEqual(w - (l.symbols === "beside" ? 20 : 11));
      }
  });
});

describe("the foot of a phone's tabs", () => {
  const five = (name: string, w = 62) => ["GUMSHOE", "JAB", "SHOT OF RYE", "SNOOP", name].map((n) => ({ w, symbols: 1, name: n }));
  it("is low where every name of the hand has one line, so the picture is seen", () => expect(tabFoot(five("CASE FILE"))).toBeLessThan(PHONE_ENC.row));
  it("holds two lines for the whole hand as soon as one name needs them", () => expect(tabFoot(five("MAKE THE CONNECTION"))).toBe(PHONE_ENC.row));
  it("stays as it is where the symbols stand under the name", () => expect(tabFoot(five("CASE FILE", 92))).toBe(PHONE_ENC.row));
});
