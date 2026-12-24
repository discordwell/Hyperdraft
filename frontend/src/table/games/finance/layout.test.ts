import { expect, it } from 'vitest';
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

it('on a phone three stand side by side, and those who fight have the place the others left', () => {
  const lay = layoutOf(390, 800), rows = (m: ReturnType<typeof street>, of: string) => [...m].filter(([id]) => id[0] === of).reduce((n, [, s]) => n.set(Math.round(s.y), (n.get(Math.round(s.y)) ?? 0) + 1), new Map<number, number>());
  const six = street(lay, { you: side('y', 1), foe: side('f', 6) }, {}, 'foe');
  expect([...rows(six, 'f').values()]).toEqual([3, 3]);
  expect(Math.max(...rows(six, 'f').keys())).toBeGreaterThan(380); // to the end of the crowd, not in the upper third
  const all = street(lay, { you: side('y', 3), foe: side('f', 6) }, { y0: 'f0', y1: 'f1', y2: 'f2' }, 'foe');
  expect(Math.max(...[...all.values()].map((s) => s.y))).toBeGreaterThan(420);
});
