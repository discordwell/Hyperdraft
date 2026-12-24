/** Where the boats lie. */
import { expect, it } from 'vitest';
import type { Card, DepthsBoard } from '../board-state';
import { steps } from '../match-played';
import { bodyOf, covers, numbersOf, spread, tall } from './crowd';
import { Berths, measure, openWater, type Berth, type Metrics } from './layout';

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

it('finds open water at the door: no part of a Flagship lies behind a tile or a word', () => { // critic-13c: mine had its tower under a deck, theirs was cut off by the row
  const box = (x: number, y: number, w: number, h: number) => ({ x, y, w, h });
  const doors = [ // the title, the sentence, both pictures with their words, both rows of decks, and the foot, as measured on the page
    { w: 1728, h: 934, water: 210, taken: [box(132, 88, 330, 96), box(132, 205, 462, 84), box(132, 315, 219, 306), box(371, 400, 224, 136), box(901, 315, 218, 306), box(1139, 400, 249, 136), box(132, 637, 460, 107), box(901, 637, 460, 107), box(785, 787, 814, 64)] },
    { w: 1280, h: 720, water: 163, taken: [box(48, 88, 290, 84), box(48, 193, 396, 52), box(48, 267, 168, 236), box(236, 322, 204, 128), box(677, 267, 168, 236), box(865, 322, 218, 128), box(48, 519, 442, 103), box(677, 519, 442, 103), box(0, 636, 1280, 84)] },
  ];
  for (const sea of doors) for (const thin of [2.6, 3.4, 5]) for (const near of [{ x: 300, y: sea.h }, { x: sea.w, y: sea.water }]) {
    const { x, y, w } = openWater(sea, thin, near), h = w / thin;
    expect(w).toBeGreaterThan(sea.w * 0.1);
    expect(y - h / 2).toBeGreaterThan(sea.water);
    expect(sea.taken.filter((t) => t.x < x + w / 2 && t.x + t.w > x - w / 2 && t.y < y + h / 2 && t.y + t.h > y - h / 2)).toEqual([]);
  }
});
