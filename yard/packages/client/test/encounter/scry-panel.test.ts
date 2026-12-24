// The scry panel's arrangement and geometry (ScryPanel.tsx, scry.ts; 2026-12-06, BRIEF 5.12): one answer for the
// window and the new cards, any card moved or discarded, a discarded one back until DONE; every shown card in the row
// at once, at a size that reads, inside the stage and clear of the hand.

import { describe, expect, it } from "vitest";
import type { CardUid, CardView } from "@yard/core";
import { encounterLayout } from "../../src/shared/layout/encounter.ts";
import { frameFor } from "../../src/shared/layout/screens.ts";
import type { ScryPending } from "../../src/encounter/scry.ts";
import { IN_AIR, answerKey, discard, fresh, gapAt, moveTo, placeAt, put, restore, scryGeometry, shift, slotRect, trayRect, trayStack, TYPE_MS, typedNumber, unchanged } from "../../src/encounter/scry.ts";
import { frameOf } from "../../src/shared/layout/screens.ts";
import { STAGE } from "../../src/shared/layout/encounter.ts";

const view = (uid: number): CardView => ({ uid: uid as CardUid, name: `C${uid}` }) as unknown as CardView;
const pending = (win: readonly number[], rev: readonly number[]): ScryPending => ({ choice: "scryPlace", window: win.map(view), revealed: rev.map(view), shuffledAt: null, by: null });

describe("the scry arrangement", () => {
  // The owner's case: scry 3 kept two in a new order and discarded one; scry 3 again shows those two and three new.
  const p = pending([7, 6], [9, 10, 11]);

  it("starts as shown, the window then the new cards, and answers unchanged as the cards lie", () => {
    const a = fresh(p);
    expect(a.kept).toEqual([7, 6, 9, 10, 11]);
    expect(unchanged(a, p)).toBe(true);
    expect(answerKey(a)).toBe("scryPlace:7,6,9,10,11");
  });

  it("moves a new card between the placed ones, and a placed one after the new", () => {
    let a = moveTo(fresh(p), 10 as CardUid, 1);
    expect(a.kept).toEqual([7, 10, 6, 9, 11]);
    a = moveTo(a, 7 as CardUid, 5);
    expect(a.kept).toEqual([10, 6, 9, 11, 7]);
    // A card dropped onto either gap beside it stays put.
    expect(moveTo(a, 9 as CardUid, 2).kept).toEqual(a.kept);
    expect(moveTo(a, 9 as CardUid, 3).kept).toEqual(a.kept);
    expect(unchanged(a, p)).toBe(false);
  });

  it("discards any card, a placed one too, and brings it back to its shown place until DONE", () => {
    let a = discard(fresh(p), 6 as CardUid);
    a = discard(a, 10 as CardUid);
    expect(a.kept).toEqual([7, 9, 11]);
    expect(a.out).toEqual([6, 10]);
    expect(answerKey(a)).toBe("scryPlace:7,9,11");
    a = restore(a, p, 6 as CardUid);
    expect(a.kept).toEqual([7, 6, 9, 11]);
    expect(a.out).toEqual([10]);
  });

  it("shifts the picked card one place, and a tray card back to the row's end", () => {
    let a = shift(fresh(p), 9 as CardUid, -1);
    expect(a.kept).toEqual([7, 9, 6, 10, 11]);
    expect(a.picked).toBe(9);
    a = shift(discard(a, 7 as CardUid), 7 as CardUid, 1);
    expect(a.kept).toEqual([9, 6, 10, 11, 7]);
  });
});

describe("a number typed during a scry", () => {
  // Regression (scry look, defect 4, 2026-12-06): 0 picked the 10th card and an 11th had no key.
  it("names 1 to 9, and 0 the 10th, among the cards numbered", () => {
    expect(typedNumber(null, "3", 0, 5)).toEqual({ n: 3, two: false });
    expect(typedNumber(null, "0", 0, 10)).toEqual({ n: 10, two: false });
    expect(typedNumber(null, "6", 0, 5)).toBeNull();
    expect(typedNumber(null, "0", 0, 9)).toBeNull();
  });
  it("takes a second digit soon after the first as one number past the 10th, when there is that card", () => {
    expect(typedNumber({ key: "1", at: 0 }, "2", 300, 12)).toEqual({ n: 12, two: true });
    expect(typedNumber({ key: "1", at: 0 }, "1", TYPE_MS, 11)).toEqual({ n: 11, two: true });
    // Too late, or no such card: the digit is a number of its own.
    expect(typedNumber({ key: "1", at: 0 }, "2", TYPE_MS + 1, 12)).toEqual({ n: 2, two: false });
    expect(typedNumber({ key: "1", at: 0 }, "3", 100, 12)).toEqual({ n: 3, two: false });
    expect(typedNumber({ key: "0", at: 0 }, "1", 100, 12)).toEqual({ n: 1, two: false });
  });
});

describe("the scry panel's geometry", () => {
  const layoutAt = (w: number, h: number) => {
    const f = h < 700 ? frameOf({ w, h }) : frameFor({ w, h });
    if (!f.ok) throw new Error("frame");
    return encounterLayout(f.frame, { heights: [1, 1], tallest: 1, hand: 5, spendSlots: 2, augie: 0.2 });
  };

  for (const [w, h] of [
    [1024, 768],
    [1280, 720],
    [1440, 900],
  ] as const)
    for (const n of [1, 3, 5, 8, 12, 16])
      for (const by of [false, true]) {
      it(`${n} cards at ${w}x${h}${by ? " and the card that scries" : ""}: all in the panel, at least 80 px wide, over the stage and clear of the hand`, () => {
        const l = layoutAt(w, h);
        const g = scryGeometry(l, n, by);
        // The card that scries stands left of the row, as large as its cards, inside the panel (scry look, defect 3).
        expect(g.by === null).toBe(!by);
        if (g.by !== null) {
          expect(g.by.x).toBeGreaterThanOrEqual(0);
          expect(g.by.w).toBe(g.card.w);
          expect(g.by.x + g.by.w).toBeLessThan(slotRect(g, 0).x);
        }
        expect(g.card.w).toBeGreaterThanOrEqual(80);
        expect(g.card.w).toBeLessThanOrEqual(l.card.w);
        expect(g.panel.y).toBeGreaterThanOrEqual(l.stage.y);
        expect(g.panel.y + g.panel.h).toBeLessThanOrEqual(l.bottom.y);
        expect(g.panel.x).toBeGreaterThanOrEqual(0);
        expect(g.panel.x + g.panel.w).toBeLessThanOrEqual(l.backdrop.w);
        const tray = trayRect(g);
        for (let i = 0; i < n; i++) {
          const r = slotRect(g, i);
          expect(r.x).toBeGreaterThanOrEqual(0);
          expect(r.x + r.w).toBeLessThanOrEqual(tray.x);
          expect(r.y + r.h).toBeLessThanOrEqual(g.panel.h);
        }
      });
      }

  // Regression (2026-12-24): a card on a phone kept the desk's shape, 68 by 94 with six there, and their names were cut ("THE LON", "C O").
  for (const [w, h, wide, tall] of [
    [844, 390, 70, 100],
    [932, 430, 78, 104],
    [750, 340, 58, 84],
  ] as const)
    for (const n of [1, 6, 8])
      for (const by of [false, true])
        it(`${n} cards on a phone of ${w}x${h}${by ? " and the card that scries" : ""}: one row, each ${wide} wide and ${tall} tall at the least, clear of the hand`, () => {
          const l = layoutAt(w, h);
          const g = scryGeometry(l, n, by);
          expect(g.rows).toBe(1);
          expect(g.card.w).toBeGreaterThanOrEqual(wide);
          expect(g.card.h).toBeGreaterThanOrEqual(tall);
          expect(g.panel.x).toBeGreaterThanOrEqual(l.stage.x);
          expect(g.panel.x + g.panel.w).toBeLessThanOrEqual(l.stage.x + l.stage.w);
          expect(g.panel.y).toBeGreaterThanOrEqual(0);
          expect(g.panel.y + g.panel.h).toBeLessThanOrEqual(l.bottom.y);
          const [last, tray] = [slotRect(g, n - 1), trayRect(g)];
          expect(last.x + last.w).toBeLessThanOrEqual(tray.x);
          // The frame is five pixels of the panel's own edge: neither the row nor the tray lies on it.
          expect(Math.max(last.y + last.h, tray.y + tray.h)).toBeLessThanOrEqual(g.panel.h - 8);
          if (g.by !== null) expect(g.by.x + g.by.w).toBeLessThan(slotRect(g, 0).x);
          expect(tray.x + tray.w).toBeLessThanOrEqual(g.panel.w - 8);
        });

  // Regression (2026-12-24): the pointer decided the place, so a card taken at its right edge and laid on another's left
  // half went behind it, and one let go far off the row went to the row's end.
  it("lays a card in the place its own middle is over, a place of the row or the tray, and beside them all in none", () => {
    for (const [w, h] of [[1728, 934], [1024, 768], [844, 390]] as const) for (const n of [2, 5, 12]) {
      const g = scryGeometry(layoutAt(w, h), n);
      const p = pending([], Array.from({ length: n }, (_, i) => i + 1));
      const thrown = discard(fresh(p), 1 as CardUid);
      for (const a of [fresh(p), thrown]) for (const uid of p.revealed.map((c) => c.uid)) {
        const places = a.kept.length + (a.kept.includes(uid) ? 0 : 1);
        for (let i = 0; i < places; i++) {
          const r = slotRect(g, i);
          // Anywhere on the place, and beside it by less than half the card.
          for (const [fx, fy] of [[0.5, 0.5], [0.05, 0.05], [0.95, 0.95]] as const) expect(placeAt(g, a, uid, r.x + r.w * fx, r.y + r.h * fy)).toBe(i);
          expect(put(a, uid, i).kept.indexOf(uid)).toBe(i);
          expect(put(a, uid, i).out).not.toContain(uid);
          expect(put(a, uid, i).kept.filter((u) => u !== uid)).toEqual(a.kept.filter((u) => u !== uid));
        }
        const t = trayRect(g);
        expect(placeAt(g, a, uid, t.x + t.w / 2, t.y + t.h / 2)).toBe("tray");
        expect(put(a, uid, "tray").out).toContain(uid);
        const last = slotRect(g, 0);
        expect(placeAt(g, a, uid, last.x + last.w / 2, last.y - Math.max((g.card.w * IN_AIR) / 2, g.badge) - 6)).toBeNull();
        expect(placeAt(g, a, uid, t.x + t.w / 2, -200)).toBeNull();
      }
    }
  });

  // Regression (unit hermark-phone, verify r2): at 750 by 340 the tray's cards were taller than the tray, so with two
  // sent there the stack rose 72 px over the panel's head and the top card lay over DONE: a tap on DONE met the card and
  // the scry could not be finished by touch.
  it("keeps the tray's cards inside the panel and under the tray's top on a phone, however many are sent", () => {
    for (const [w, h] of [[660, 340], [750, 340], [800, 360], [844, 390], [932, 430]] as const) {
      const r = frameOf({ w, h });
      if (!r.ok || r.frame.form !== "phone") throw new Error(`${w}x${h} is no phone frame`);
      for (const foes of [1, 4])
        for (const hand of [3, 5, 10]) {
          const l = encounterLayout(r.frame, { heights: Array(foes).fill(1), tallest: 1, hand, spendSlots: 1, augie: STAGE.detectiveX });
          for (const shown of [1, 2, 3, 5, 8]) {
            const g = scryGeometry(l, shown);
            const tray = trayRect(g);
            for (let n = 1; n <= shown; n++) {
              const s = trayStack(g, n, true);
              // Each card under the last shows its edge, where the tray has room for one.
              if (n > 1 && s.card.w < tray.w - 16) expect(s.step + s.dx, `${n} of ${shown} sent at ${w}x${h}: one over another`).toBeGreaterThan(0);
              for (let i = 0; i < n; i++) {
                const top = tray.y + s.first + i * s.step;
                const at = `${n} of ${shown} sent, card ${i}, at ${w}x${h}`;
                expect(top, `under the tray's top: ${at}`).toBeGreaterThanOrEqual(tray.y + 30);
                expect(top + s.card.h, `inside the panel: ${at}`).toBeLessThanOrEqual(g.panel.h);
                expect(8 + i * s.dx + s.card.w, `inside the tray's width: ${at}`).toBeLessThanOrEqual(tray.w - 8 + 0.01);
                // A press as large as the row's cards are, and a tap's size where they are.
                expect(Math.min(s.card.w, s.card.h), `a press: ${at}`).toBeGreaterThanOrEqual(Math.min(44, g.card.w) - 1);
              }
            }
          }
        }
    }
  });

  it("stacks the tray's cards on the desk as it did", () => {
    const g = scryGeometry(layoutAt(1440, 900), 5);
    const tray = trayRect(g);
    for (let n = 1; n <= 5; n++) {
      const card = { w: tray.w - 16, h: Math.round((tray.w - 16) * (g.card.h / g.card.w)) };
      expect(trayStack(g, n)).toEqual({ card, first: 34, step: n <= 1 ? 0 : Math.min(card.h * 0.36, (tray.h - 40 - card.h) / (n - 1)), dx: 0 });
    }
  });

  it("eight cards stand in one row at 1024 by 768", () => {
    expect(scryGeometry(layoutAt(1024, 768), 8).rows).toBe(1);
  });

  it("names the gap a point is over: before the card whose middle is right of it, else after the row", () => {
    const g = scryGeometry(layoutAt(1440, 900), 5);
    const r1 = slotRect(g, 1);
    expect(gapAt(g, 5, r1.x + 4, r1.y + 10)).toBe(1);
    expect(gapAt(g, 5, r1.x + r1.w - 4, r1.y + 10)).toBe(2);
    const last = slotRect(g, 4);
    expect(gapAt(g, 5, last.x + last.w + 30, last.y + 10)).toBe(5);
    expect(gapAt(g, 5, r1.x, 2)).toBeNull();
  });
});
