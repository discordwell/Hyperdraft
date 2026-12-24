import { expect, it } from 'vitest';
import { sprite } from './art';
import { layoutOf, plate, street } from './layout';
import type { Card } from './types';

const card = { draw: 'zombie-company', cost: 4 } as Card;
const side = (who: string, n: number) => Array.from({ length: n }, (_, i) => ({ id: `${who}${i}`, card }));
/** As wide as a row of numbers gets in so much room, whatever the Credit and the Debt. */
const widest = (lay: ReturnType<typeof layoutOf>, room: number) => Math.max(...[0, 1, 2, 3, 4, 6, 8].flatMap((places) => [0, 1, places].map((debt) => plate(lay, room, places, debt).wide)));

// On a phone six of theirs and one who blocked stood in 230 px: "3 | 3 8 | 5 | 4 2 | 3", and nobody could say whose the 8 was (a critic, 2026-12-23).
it.each([['desk', 1728, 894], ['laptop', 1440, 860], ['phone', 390, 800], ['small phone', 360, 596], ['phone on its side', 844, 346]] as const)('on a %s no two rows of numbers touch, however full the street is and whoever blocks', (_, w, h) => {
  const lay = layoutOf(w, h), { u, phone } = lay, high = (phone ? 30 : 48) * u, wrong: string[] = [];
  for (let you = 0; you <= 8; you++) for (let foe = 0; foe <= 8; foe++) for (const active of ['you', 'foe'] as const) for (const blocked of [0, 1, 2, 3, 5, 8]) {
    if (blocked > Math.min(you, foe)) continue;
    const [a, b] = active === 'you' ? ['y', 'f'] : ['f', 'y'], blocks = Object.fromEntries(Array.from({ length: blocked }, (_, i) => [`${b}${i}`, `${a}${i}`]));
    const all = [...street(lay, { you: side('y', you), foe: side('f', foe) }, blocks, active)].map(([id, s]) => ({ id, ...s, wide: widest(lay, s.room) }));
    for (const [i, p] of all.entries()) {
      if (p.x - p.wide / 2 < 0 || p.x + p.wide / 2 > w || p.scale <= 0) wrong.push(`${you} ${foe} ${active} ${blocked}: ${p.id} at ${p.x}`);
      for (const q of all.slice(i + 1)) if (Math.abs(p.y - q.y) < high && Math.abs(p.x - q.x) < (p.wide + q.wide) / 2 + 3 * u) wrong.push(`${you} ${foe} ${active} ${blocked}: ${p.id} ${q.id}`);
    }
  }
  expect(wrong).toEqual([]);
});

// The sixth of theirs hid their Cash, their library and their discard; a critic, 2026-12-24.
it.each([['desk', 1728, 894], ['phone', 390, 800], ['small phone', 360, 596]] as const)('on a %s nobody of theirs reaches up to what one counts with, however many they are, fat, armed and in debt', (_, w, h) => {
  const lay = layoutOf(w, h), { u, phone } = lay, wrong: string[] = [];
  for (const draw of ['whale', 'unicorn', 'elephant', 'stag', 'golden-calf']) for (let foe = 1; foe <= 8; foe++) for (const you of [0, 5, 8]) for (const active of ['you', 'foe'] as const) for (const lined of [false, true]) {
    const all = street(lay, { you: side('y', you), foe: side('f', foe).map(({ id }) => ({ id, card: { draw, cost: 5 } as Card })) }, {}, active);
    for (const [id, s] of all) {
      if (id[0] !== 'f' || (lined && active !== 'foe')) continue;
      const tall = Math.min(s.scale * 1.28 * 1.24 * sprite(draw).h, s.most), top = s.y + (lined ? (phone ? 16 : 24) * u - tall * 0.09 : 0) - tall * 1.06; // full of Debt and of what it has eaten, leaning forward, its gear over its head
      if (top < lay.counts) wrong.push(`${foe} ${draw}, ${you} of yours, ${active}: ${Math.round((lay.counts - top) / u)} too high`);
    }
  }
  expect(wrong).toEqual([]);
});

it('on a phone three stand side by side, and those who fight have the place the others left', () => {
  const lay = layoutOf(390, 800), rows = (m: ReturnType<typeof street>, of: string) => [...m].filter(([id]) => id[0] === of).reduce((n, [, s]) => n.set(Math.round(s.y), (n.get(Math.round(s.y)) ?? 0) + 1), new Map<number, number>());
  const six = street(lay, { you: side('y', 1), foe: side('f', 6) }, {}, 'foe');
  expect([...rows(six, 'f').values()]).toEqual([3, 3]);
  expect(Math.max(...rows(six, 'f').keys())).toBeGreaterThan(380); // to the end of the crowd, not in the upper third
  const all = street(lay, { you: side('y', 3), foe: side('f', 6) }, { y0: 'f0', y1: 'f1', y2: 'f2' }, 'foe');
  expect(Math.max(...[...all.values()].map((s) => s.y))).toBeGreaterThan(420);
});
