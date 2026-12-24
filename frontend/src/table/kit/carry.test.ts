/** How a held card hangs on the pointer, and how things come down. */
import { expect, it } from 'vitest';
import { drawn, follow, goesDown, heavyOf, lean, makesRoom, rowOf, type Carried, type Row } from './carry';

const at0: Carried = { x: 0, y: 0, vx: 0, vy: 0, grown: 0.5 };
const after = (ms: number, frame: number, to = { x: 400, y: 0 }) => {
  let at = at0;
  for (let t = 0; t < ms; t += frame) at = follow(at, to, frame / 1000);
  return at;
};

it('a held card is behind the pointer, soon there, and hardly swings over', () => {
  expect(after(16, 16).x).toBeLessThan(200);
  expect(after(150, 10).x).toBeGreaterThan(380);
  for (let t = 10; t < 600; t += 10) expect(after(t, 10).x).toBeLessThan(412);
  const calm = after(600, 10);
  expect(Math.abs(calm.x - 400)).toBeLessThan(0.5);
  expect(calm.grown).toBeCloseTo(1, 1);
});

it('it hangs the same on a slow machine and a quick one, and a page that slept does not fling it', () => {
  expect(after(96, 32).x).toBeCloseTo(after(96, 8).x, 0);
  const slept = follow(at0, { x: 400, y: 0 }, 30);
  expect(slept.x).toBeGreaterThan(300);
  expect(slept.x).toBeLessThan(412);
});

it('it leans the way it is pulled, never so far that it cannot be read, and hangs straight at rest', () => {
  expect(lean({ vx: 900, vy: 0 }).z).toBeGreaterThan(2);
  expect(lean({ vx: -900, vy: 0 }).z).toBeLessThan(-2);
  for (const v of Object.values(lean({ vx: 1e5, vy: -1e5 }))) expect(Math.abs(v)).toBeLessThan(25);
  expect(Object.values(lean({ vx: 0, vy: 0 })).every((v) => v === 0)).toBe(true);
});

it('a big thing is heavier, by whatever its game counts it by', () => {
  const heavy = [{ cost: 1 }, { cost: 3 }, { mana_cost: '{4}{G}{G}' }, { cost: 12 }].map(heavyOf);
  expect([...heavy].sort((a, b) => a - b)).toEqual(heavy);
  expect(heavyOf({ mana_cost: '{X}{R}' })).toBe(heavyOf({ cost: 1 }));
  for (const card of [undefined, {}, { cost: 0 }, { power: 99 }]) {
    expect(heavyOf(card)).toBeGreaterThan(0);
    expect(heavyOf(card)).toBeLessThanOrEqual(1);
  }
});

it('what goes down begins where it was let go, ends where it stands, and touches down on the way', () => {
  for (const [x, y] of [[0, 0], [30, -10], [300, 500], [-1200, 40]]) {
    const { frames, ms, lands } = goesDown(x, y, 1.4, 0.8);
    expect(frames[0]).toMatchObject({ translate: `${x}px ${y}px`, scale: '1.4' });
    expect(frames[frames.length - 1]).toMatchObject({ translate: '0 0', scale: '1' });
    expect(frames.some((f) => typeof f.offset === 'number' && Math.abs(f.offset * ms - lands) < 1 && f.scale === '1')).toBe(true);
    expect(ms).toBeLessThan(500);
    expect(lands).toBeLessThan(300);
    const offsets = frames.flatMap((f) => (typeof f.offset === 'number' ? [f.offset] : []));
    expect([...offsets].sort((a, b) => a - b)).toEqual(offsets);
  }
});

it('what a board puts in place by transform keeps to its way as it comes down', () => {
  const off = { x: 1400, y: 470 }; // a land on the right tree of Magic, let go three times as large as it stands
  const middles = goesDown(-500, 200, 3, 0.1, off).frames.map(({ translate, scale }) => {
    const [x, y = 0] = String(translate).split(' ').map(parseFloat), [wide, tall = wide] = String(scale).split(' ').map(Number);
    return [x + (wide - 1) * off.x, y + (tall - 1) * off.y];
  });
  expect(middles[0]).toEqual([-500, 200]);
  for (const [x, y] of middles) {
    expect(x).toBeGreaterThanOrEqual(-500);
    expect(x).toBeLessThan(5);
    expect(Math.abs(y)).toBeLessThanOrEqual(200);
  }
});

it('a drawn card shows its back until it stands on edge, and its face from there on', () => {
  const { face, back } = drawn(500, -200, 0.6);
  expect(back[back.length - 1].rotate).toBe('0 1 0 90deg');
  expect(face[0]).toMatchObject({ opacity: 0, rotate: '0 1 0 -90deg' });
  expect(face[1]).toMatchObject({ opacity: 1, offset: 0.5 });
  expect(back[back.length - 1].translate).toBe(face[1].translate);
  expect(face[face.length - 1]).toMatchObject({ scale: '1', rotate: '0 1 0 0deg' });
});

it('a hand makes room to both sides of the card that is up, less the further away', () => {
  const room = [0, 1, 2, 3, 4].map((i) => makesRoom(i, 2, 100));
  expect(room[2]).toBe(0);
  expect(room[1]).toBeLessThan(0);
  expect(room[3]).toBeGreaterThan(Math.abs(room[4]));
  expect([0, 1, 2].map((i) => makesRoom(i, -1, 100))).toEqual([0, 0, 0]);
});

it('leaves the cards to the left of one that goes where they lie, for as long as the turn runs', () => {
  const fresh = (n: number): Row => ({ n, mid: (n - 1) / 2, step: n > 1 ? Math.min(93, 400 / (n - 1)) : 0, deg: 1, closed: false });
  const at = (row: Row) => Array.from({ length: row.n }, (_, i) => Math.round((i - row.mid) * row.step));
  const turn = (...counts: number[]) => counts.reduce<Row | null>((row, n) => rowOf(row, fresh(n), 200), null)!;
  expect(at(turn(6))).toEqual([-200, -120, -40, 40, 120, 200]);
  expect(at(turn(6, 5, 4, 3))).toEqual([-200, -120, -40]);
  expect(at(turn(6, 5, 6))).toEqual(at(turn(6))); // Undo
  expect(at(turn(3, 4))).toEqual(at(turn(4))); // the card a turn begins with
  expect(at(turn(4, 3, 5))).toEqual([-172, -79, 14, 107, 200]); // drawn on the way: no further than it must
  expect(at(turn(4, 3, 7))).toEqual(at(turn(7))); // too many for the row as it was
  expect(at(turn(1, 0, 3))).toEqual(at(turn(3)));
});
