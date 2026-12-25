import { describe, expect, it } from 'vitest';
import { rowOf, site, type Rect } from './plan';

declare const process: { getBuiltinModule(name: 'fs'): { readFileSync(path: string, coding: 'utf8'): string } };
const PHONES: [w: number, h: number][] = [[390, 844], [390, 664], [360, 640], [430, 932], [844, 390], [740, 360]];
/** What is pressed in the row, in pixels of the page (the strip above the board is 40 high). */
function pressed(w: number, h: number, thieves: boolean) {
  const s = site(w, h - 40), row = rowOf(s, thieves);
  const on = ([x0, y0, x1, y1]: Rect): Rect => [s.x + row.x + x0 * row.u, s.y + row.y + y0 * row.u, s.x + row.x + x1 * row.u, s.y + row.y + y1 * row.u];
  return { money: on(row.purse), deck: on(row.deck), all: [row.tokens, row.purse, row.deck, row.gone, row.controls].filter((r): r is Rect => r !== null).map(on), hand: s.y + row.hand[1] };
}

// On a phone the deck was 33 by 14 px and 11 px from the money. "Tap again" opened over the money, and the tap on the money drew a card (2026-12-23).
describe.each(PHONES)('the row under a thumb on a page of %i by %i', (w, h) => {
  it.each([true, false])('has the money and the deck 44 px large and 20 px apart, and nothing over anything (thieves: %s)', (thieves) => {
    const { money, deck, all, hand } = pressed(w, h, thieves);
    if (thieves || w < 700) { // the guards' deck hangs on the wall there
      for (const [x0, y0, x1, y1] of [money, deck]) expect(Math.min(x1 - x0, y1 - y0)).toBeGreaterThanOrEqual(43.9);
      expect(deck[0] - money[2]).toBeGreaterThanOrEqual(19.9);
    }
    for (const [i, a] of all.entries()) {
      expect(a[0]).toBeGreaterThanOrEqual(0);
      expect(a[2]).toBeLessThanOrEqual(w);
      expect(a[3]).toBeLessThanOrEqual(w < 700 ? hand : h - 40);
      for (const b of all.slice(i + 1)) expect(a[2] <= b[0] || b[2] <= a[0] || a[3] <= b[1] || b[3] <= a[1]).toBe(true);
    }
  });
});

it('hangs "Tap again" over a button and gives it no room in the row, on every button of the house that is tapped twice', () => {
  const css = process.getBuiltinModule('fs').readFileSync('src/table/games/scp/scp.css', 'utf8'), rules = [...css.matchAll(/([^{}]*\.t-again-word)\s*\{([^}]*)\}/g)];
  expect(rules.length).toBeGreaterThan(0);
  for (const [, of, said] of rules) if (!of.includes('.scp-pile')) expect(said).toMatch(/position: absolute|display: none/);
});
