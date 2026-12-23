/** One blow, one moment: what is seen of it, what is heard and what dies of it are timed by the same numbers. */
import { expect, it } from 'vitest';
import { heardIn } from '../heard';
import type { Board, Step } from '../types';
import { landsAt, reach, recoils, strikes, swingOf } from './strike';

const board = (health: number | null): Board => ({
  turn: 1, you: { life: 20, units: ['ox'] }, foe: { life: 20, units: health === null ? [] : ['imp'] },
  cards: { ox: { name: 'Ox', health: 4 }, ...(health !== null && { imp: { name: 'Imp', health } }) },
});
const attack = { n: 1, by: 'you', kind: 'attack', label: '', source: 'ox', targets: ['imp'], placement: null, board: board(1), beats: [], undoes: null } as Step;

it('a blow keeps its parts at any pace, one after another, and a quick one is over sooner', () => {
  for (const has of [undefined, 40, 200, 340, 520, 4000]) {
    const { winds, lands, holds, ms } = swingOf(has);
    expect([0, winds, lands, holds, ms]).toEqual([0, winds, lands, holds, ms].sort((a, b) => a - b));
    expect(winds).toBeGreaterThan(50); // three pictures and more: it is seen to draw back
    expect(holds - lands).toBeGreaterThan(33);
    expect(lands).toBeLessThanOrEqual(200);
  }
  expect(swingOf(260).lands).toBeLessThan(swingOf(520).lands);
});

it('it goes back before it goes forth, faster and faster, and stands at the end where it stood', () => {
  const x = strikes(300, 0, 0.5, swingOf()).map((f) => parseFloat(String(f.translate)));
  expect(x[1]).toBeLessThan(-5);
  expect(x[2]).toBe(300);
  expect(x[3]).toBeGreaterThanOrEqual(300);
  expect([x[0], x[4]]).toEqual([0, 0]);
});

it('who is struck is knocked along the blow, further by a hard one, and comes back', () => {
  const by = (heavy: number) => recoils(1, 0, heavy).map((f) => parseFloat(String(f.translate)));
  expect(by(0.2)[1]).toBeGreaterThan(5);
  expect(by(1)[1]).toBeGreaterThan(by(0.2)[1] * 2);
  expect(by(1)[3]).toBe(0);
});

it('the one that strikes gets there: the two touch, near or far, beside or above each other', () => {
  const box = (left: number, top: number) => ({ left, top, width: 100, height: 140 });
  for (const [x, y] of [[300, 0], [0, -500], [900, 300], [110, 0]]) {
    const goes = reach(box(0, 0), box(x, y));
    expect(Math.abs(x - goes.x) < 100 && Math.abs(y - goes.y) < 140).toBe(true);
    expect(Math.hypot(goes.x, goes.y)).toBeLessThan(Math.hypot(x, y));
  }
});

it('the hit is heard when the blow lands, and the fall after it; a game that draws its own says when', () => {
  const after = (lands?: number) => heardIn(board(3), board(1), attack, null, false, undefined, undefined, lands).map((c) => c.after);
  expect(after()).toEqual([landsAt({}, attack)! / 1000]);
  expect(after(0.31)).toEqual([0.31]);
  const [hit, fall] = heardIn(board(3), board(null), attack, null, false);
  expect(fall.after!).toBeGreaterThan(hit.after!);
  expect(landsAt({ lands: (_of, has) => has / 2 }, attack, 600)).toBe(300);
  expect(landsAt({ lands: () => null }, { ...attack, kind: 'play' })).toBeNull();
});
