/** Where the boats lie. */
import { expect, it } from 'vitest';
import type { Card, DepthsBoard } from '../board-state';
import { steps } from '../match-played';
import { bodyOf, covers, numbersOf, spread, tall } from './crowd';
import { Berths, bothIn, measure, type Berth, type Metrics } from './layout';

const boat = (name: string, depth: number): Card => ({ name, kind: 'boat', power: 1, hull: 2, depth, seen: true, known: true, art: '' }) as unknown as Card;
/** So many boats of either side at one depth of a phone: how much of a boat's length lies over its neighbour's, at worst. */
function crossing(you: number, foe: number, depth: number, name = 'Escort Frigate'): number {
  const mine = Array.from({ length: you }, (_, i) => `y${i}`);
  const theirs = Array.from({ length: foe }, (_, i) => `t${i}`);
  const board = { you: { boats: mine }, foe: { boats: theirs }, cards: Object.fromEntries([...mine, ...theirs].map((id) => [id, boat(name, depth)])) } as unknown as DepthsBoard;
  const row = [...new Berths().lay(board, measure(390, 844)).values()].sort((a, b) => a.x - b.x);
  for (const b of row) expect(b.x - b.long / 2 >= 0 && b.x + b.long / 2 <= 390).toBe(true);
  return Math.max(...row.slice(1).map((b, i) => 1 - (b.x - row[i].x) / ((b.long + row[i].long) / 2)));
}

// On 2026-12-23 three boats at the Surface of a phone lay in a heap at its left edge, with nobody in the right half.
it.each([[2, 0], [3, 0], [0, 3], [3, 1], [1, 3], [3, 2]])('%i of mine and %i of theirs at the Surface of a phone lie beside each other', (you, foe) => {
  expect(crossing(you, foe, 0)).toBeLessThan(0.2);
});

const SIZES = [[1728, 934], [390, 844], [844, 390], [360, 640]] as const;
/** What of each boat's numbers lies on another boat, and on another's numbers, as shares of them. */
function covered(all: Map<string, Berth>, m: Metrics, light: number): number[][] {
  const boats = [...all.values()];
  const lie = spread(boats.map((b) => { const { w, h } = numbersOf(b, m, light); return { b, at: b, w, h, tall: tall(b, m), grip: b.grip, rank: 0 }; }), m, []);
  const box = (b: Berth) => { const { x, y, w, h } = lie.get(b.id)!; return { x: b.x + x, y: b.y + y, w: w - 6, h }; };
  return boats.map((b) => { const own = box(b), area = own.w * own.h, others = boats.filter((o) => o !== b); return [others.flatMap(bodyOf).reduce((n, p) => n + covers(own, p), 0) / area, others.reduce((n, o) => n + covers(own, box(o)), 0) / area]; });
}

// On 2026-12-24 a sandglass lay on the hull of the boat at the next depth, and the Sonar price of a Probe on my bow; and everybody in a row shrank and slid when one came.
it.each(SIZES)('of a whole match at %i by %i no number lies under another boat, and whoever stands keeps the place until the turn ends', (w, h) => {
  const m = measure(w, h), berths = new Berths();
  let last: { turn: string; all: Map<string, Berth> } | null = null, worst = 0, on = 0, lain = 0;
  for (const { board } of steps) {
    const turn = `${board.round} ${board.active}`, all = berths.lay(board, m);
    for (const b of all.values()) {
      const was = last?.turn === turn ? last.all.get(b.id) : undefined;
      if (was?.depth === b.depth) expect([b.x, b.y, b.k]).toEqual([was.x, was.y, was.k]);
    }
    for (const [hull, number] of covered(all, m, board.light)) {
      worst = Math.max(worst, number);
      on += hull;
      lain++;
    }
    last = { turn, all };
  }
  expect(on / lain).toBeLessThan(0.03);
  expect(worst).toBeLessThan(0.35);
});

it('a boat that is held over a depth is shown in the gap that it gets there, and nobody makes room for it', () => {
  const m = measure(390, 844), berths = new Berths(), all = { f0: boat('Flagship', 2), a: boat('Triton', 3), b: boat('Stalker', 3), c: boat('Phantom', 2), t: boat('Triton', 3) };
  const sea = (cards: Record<string, Card>) => ({ round: 3, active: 'you', light: 0, you: { boats: Object.keys(cards).filter((id) => id !== 't') }, foe: { boats: ['t'] }, cards }) as unknown as DepthsBoard;
  const before = berths.lay(sea(all), m), there = sea({ ...all, f0: boat('Flagship', 3) });
  const shown = berths.lay(there, m, 'f0').get('f0'), pulled = berths.lay(there, m, 'f0', 60).get('f0')!;
  expect(pulled.x).toBeLessThanOrEqual(shown!.x);
  const after = berths.lay(there, m);
  expect(after.get('f0')).toEqual(shown);
  for (const id of ['a', 'b', 'c', 't']) expect(after.get(id)).toMatchObject({ x: before.get(id)!.x, y: before.get(id)!.y, long: before.get(id)!.long });
  expect(berths.lay(sea(all), m).get('f0')).toMatchObject({ x: before.get('f0')!.x, y: before.get('f0')!.y }); // taken back, she lies where she lay
});

it('finds open water for both Flagships at the door: no part of one lies behind a panel, a word or the other', () => { // critic-13c: mine had its tower under a deck, theirs was cut off by the row
  const box = (x: number, y: number, w: number, h: number) => ({ x, y, w, h });
  const doors = [ // the name, the sentence, both panels and the buttons, as measured on the page
    { w: 1728, h: 934, water: 210, taken: [box(656, 123, 416, 144), box(629, 277, 470, 56), box(48, 276, 312, 410), box(1368, 276, 312, 410), box(860, 836, 820, 60)] },
    { w: 1024, h: 768, water: 173, taken: [box(343, 101, 338, 119), box(300, 228, 424, 46), box(48, 227, 218, 340), box(758, 227, 218, 340), box(180, 677, 796, 60)] },
  ];
  const apart = (a: ReturnType<typeof box>, b: ReturnType<typeof box>) => a.x >= b.x + b.w || b.x >= a.x + a.w || a.y >= b.y + b.h || b.y >= a.y + a.h;
  for (const sea of doors) for (const mine of [1.6, 2.7, 3.3]) for (const theirs of [2, 3.3]) {
    const both = bothIn(sea, mine, theirs), lie = [both.mine, both.theirs].map((b) => ({ ...b, x: b.x - b.w / 2, y: b.y - b.h / 2 }));
    expect(Math.min(...lie.map((b) => b.w))).toBeGreaterThan(sea.w * 0.18);
    expect(Math.min(...lie.map((b) => b.y))).toBeGreaterThan(sea.water);
    for (const b of lie) expect(sea.taken.filter((t) => !apart(b, t))).toEqual([]);
    expect(apart(lie[0], lie[1])).toBe(true);
  }
});

// In a match of 2026-12-24 (seed 33) a boat's box ended 4 px past the right edge of a phone; over kept matches it was up to 66 px, of one that came last into a full row, or was longer than its shape had been.
it('no boat ends past an edge of the page: not one that comes last into a full row, nor one that is found and longer than its shape was', () => {
  const m = measure(390, 844), long = '/pressure_hull_veteran.png';
  const edges = (berths: Berths, foe: Record<string, Partial<Card>>) => {
    const mine = { y0: {}, y1: {}, y2: {} }, cards = Object.fromEntries(Object.entries({ ...mine, ...foe }).map(([id, card]) => [id, { ...boat(id, 3), art: long, ...card }]));
    const all = berths.lay({ round: 3, active: 'you', light: 0, you: { boats: Object.keys(mine) }, foe: { boats: Object.keys(foe) }, cards } as unknown as DepthsBoard, m);
    return [...all.values()].flatMap((b) => [b.x - b.long / 2, b.x + b.long / 2]);
  };
  const dark: Partial<Card> = { kind: 'dark', seen: false, known: false, paid: [1, 0] };
  const berths = new Berths(), seen = [edges(berths, { t0: dark }), edges(berths, { t0: dark, t1: dark }), edges(berths, { t0: dark, t1: {} }), edges(berths, { t0: {}, t1: {}, t2: {} })];
  expect(Math.min(...seen.flat())).toBeGreaterThanOrEqual(0);
  expect(Math.max(...seen.flat())).toBeLessThanOrEqual(m.W);
});

// critic-14e, 2026-12-24: "5>3 0" and "5>3 0" of two boats beside each other were read as one, and a neighbour's number lay under the ring "tap again".
it.each(SIZES)('at %i by %i there is water between the numbers of two boats, and none lie under the ring of the one that is tapped again', (w, h) => {
  const m = measure(w, h), wide = m.phone ? 92 : 128, high = m.phone ? 27 : 38, step = m.boat * 0.3;
  const all = [0, 1, 2].map((i) => { const b = { ...boat(`${i}`, 2), art: '/escort_frigate.png' }; return { id: `${i}`, who: 'you' as const, card: b, seen: 'hull' as const, x: w / 2 + (i - 1) * step, y: m.band[2] + (i % 2) * m.pitch * 0.2, long: m.boat, high: m.boat * 0.3, k: 1, depth: 2, grip: m.boat }; });
  const tags = all.map((b) => ({ b, at: b, w: wide, h: high, tall: tall(b, m), grip: b.grip, rank: 2 })), box = (o: Map<string, { x: number; y: number }>, i: number) => ({ x: all[i].x + o.get(`${i}`)!.x, y: all[i].y + o.get(`${i}`)!.y, w: wide, h: high });
  const plain = spread(tags, m, []);
  for (const [i, j] of [[0, 1], [1, 2], [0, 2]]) expect(covers({ ...box(plain, i), w: wide + (m.phone ? 6 : 12) }, box(plain, j))).toBe(0);
  const s = m.phone ? 27 : 38, ring = { x: all[1].x, y: all[1].y - tall(all[1], m) / 2 - s * 0.72, w: s * 1.9, h: s * 1.9 }, ringed = spread(tags, m, [], { id: '1', by: 'ring' });
  for (const i of [0, 2]) expect(covers(box(ringed, i), ring)).toBe(0);
});
