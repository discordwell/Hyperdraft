import { expect, it } from 'vitest';
import { sprite } from './art';
import { layoutOf, plate, seated, street, type Seats } from './layout';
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

/** Turn after turn some come, some die and some block. */
const evening = (w: number, h: number, seed: number, seen: (at: { lay: ReturnType<typeof layoutOf>; floors: Record<'you' | 'foe', { id: string; card: Card }[]>; seats: Seats; was: Seats | null; active: 'you' | 'foe' }) => void) => {
  let at = seed;
  const random = () => (at = (at * 1103515245 + 12345) % 2147483648) / 2147483648, lay = layoutOf(w, h), floors = { you: [] as { id: string; card: Card }[], foe: [] as { id: string; card: Card }[] };
  let seats: Seats | null = null, n = 0;
  for (let turn = 0; turn < 24; turn++) for (let move = 0; move < 4; move++) {
    const active = turn % 2 ? 'foe' : 'you', other = active === 'you' ? 'foe' : 'you';
    if (move && random() < 0.55 && floors[active].length < 8) floors[active].push({ id: `${active[0]}${n++}`, card: { draw: ['whale', 'hare', 'dove', 'stag'][n % 4], cost: 1 + n % 6 } as Card });
    else if (move) for (const who of [other, active] as const) if (random() < 0.4) floors[who].splice(Math.floor(random() * floors[who].length), 1);
    const was: Seats | null = move ? seats : null;
    seats = seated(lay, floors, seats, !move);
    seen({ lay, floors, seats, was, active });
  }
};
const SIZES = [['desk', 1728, 894], ['laptop', 1440, 860], ['phone', 390, 800], ['small phone', 360, 596]] as const;

// He tapped where his Day Trader had just stood; it had gone 50 px to the left, for the one who came (a critic, 2026-12-24).
it.each(SIZES)('on a %s whoever stands keeps his place while the turn lasts, and nobody comes upon another', (_, w, h) => {
  const wrong: string[] = [];
  for (let seed = 1; seed <= 40; seed++) evening(w, h, seed, ({ lay, floors, seats, was, active }) => {
    const { u, phone } = lay, low = (phone ? 30 : 48) * u;
    const all = [...floors.you, ...floors.foe].map(({ id }) => ({ id, ...seats.spots.get(id)!, wide: widest(lay, seats.spots.get(id)!.room) }));
    for (const [i, p] of all.entries()) {
      if (p.x - p.wide / 2 < 0 || p.x + p.wide / 2 > w || !(p.scale > 0) || (p.id[0] === 'f' && p.y - p.most - 25 * u < lay.counts - 30 * u)) wrong.push(`${p.id} at ${p.x} ${p.y}`);
      for (const q of all.slice(i + 1)) if (Math.abs(p.y - q.y) < low && Math.abs(p.x - q.x) < (p.wide + q.wide) / 2) wrong.push(`${p.id} ${q.id}`);
    }
    if (was) {
      const goes = [...floors.you, ...floors.foe].filter(({ id }) => was.spots.has(id) && Math.hypot(was.spots.get(id)!.x - seats.spots.get(id)!.x, was.spots.get(id)!.y - seats.spots.get(id)!.y) > 1);
      if (goes.length && floors[active].length <= (phone ? 3 : 4)) wrong.push(`${goes.map((c) => c.id).join()} went, with ${floors[active].length} there`); // where more come there may be no place left
    }
  });
  expect(wrong).toEqual([]);
});

// Undertow took their Unicorn, and she stood on in their row until the turn was over; Buyout took a Loan Shark, and he stood on among mine (a critic, 2026-12-24).
it.each(SIZES)('on a %s whoever is taken stands with the one who took him at once, and nobody else moves', (_, w, h) => {
  const lay = layoutOf(w, h), before = { you: side('y', 2), foe: side('f', 3) }, was = seated(lay, before, null, true);
  for (const [from, to, who] of [['foe', 'you', 'f1'], ['you', 'foe', 'y0']] as const) {
    const after = { ...before, [from]: before[from].filter((t) => t.id !== who), [to]: [...before[to], ...before[from].filter((t) => t.id === who)] }, now = seated(lay, after, was, false);
    const { y } = now.spots.get(who)!, box = now.half[to];
    expect(y > box.y && y <= box.y + box.h, `${who} at ${y}, ${to} from ${box.y} to ${box.y + box.h}`).toBe(true);
    expect([...after.you, ...after.foe].filter((t) => t.id !== who && now.spots.get(t.id)!.x !== was.spots.get(t.id)!.x).map((t) => t.id)).toEqual([]);
  }
});

it('takes the free end, and a block sends nobody away who looks on', () => {
  const lay = layoutOf(390, 800), none = { you: side('y', 0), foe: side('f', 2) }, one = seated(lay, { ...none, you: side('y', 1) }, null, true), two = seated(lay, { ...none, you: side('y', 2) }, one, false), three = seated(lay, { ...none, you: side('y', 3) }, two, false);
  expect([one, two, three].map((s) => ['y0', 'y1', 'y2'].map((id) => Math.round(s.spots.get(id)?.x ?? 0)))).toEqual([[222, 0, 0], [222, 331, 0], [222, 331, 113]]);
  const four = { you: side('y', 4), foe: side('f', 2) }, seats = seated(lay, four, three, false), fights = street(lay, four, { y1: 'f0' }, 'foe', seats);
  expect(['y0', 'y2', 'y3'].map((id) => fights.get(id)!.x)).toEqual(['y0', 'y2', 'y3'].map((id) => seats.spots.get(id)!.x));
});
