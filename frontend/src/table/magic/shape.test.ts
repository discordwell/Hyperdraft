import { describe, expect, it } from 'vitest';
import { tell } from './rules';
import type { Step } from '../types';
import { athome, fightOf, lastTold, weighed, type Combat, type Lane, type MagicBoard } from './shape';

const lane = (attacker: string, more: Partial<Lane> = {}): Lane => ({ attacker, at: 'p2', blockers: [], dies: false, kills: [], through: 1, ...more });
const fight = (stage: Combat['stage'], ...lanes: Lane[]): Combat => ({ by: 'you', stage, lanes, result: null, could: [] });

describe('the fight in the middle of the table', () => {
  it('is over once the blows are done, so that who fought is seen in the rows again', () => {
    expect(fightOf({ combat: fight('done', lane('a')) } as MagicBoard)).toBeNull();
    expect(fightOf({ combat: fight('blocked', lane('a')) } as MagicBoard)?.lanes).toHaveLength(1);
  });

  it('sends home whoever is taken back while it is laid out', () => {
    expect(weighed(fight('placing', lane('a'), lane('b')), fight('placing', lane('b')))?.lanes.map((l) => l.attacker)).toEqual(['b']);
  });

  it('shows whoever is being taken back at home only as a ghost, so that letting go there takes it back', () => {
    const row = [{ id: 'a', ghost: false }, { id: 'b', ghost: false }];
    const now = fight('attacked', lane('x', { blockers: ['b'] }));
    expect(athome(row, now, now)).toEqual([row[0]]);
    expect(athome(row, now, fight('attacked', lane('x')))).toEqual([row[0], { id: 'b', ghost: true }]);
  });

  it('keeps an attacker that a spell would take out in its place', () => {
    const then = weighed(fight('blocked', lane('a'), lane('b')), fight('blocked', lane('b')));
    expect(then?.lanes.map((l) => [l.attacker, l.through])).toEqual([['a', 0], ['b', 1]]);
  });

  it('puts a ninja where the one that goes back was, and moves nobody', () => {
    const then = weighed(fight('blocked', lane('a'), lane('b')), fight('blocked', lane('b'), lane('ninja', { through: 5 })));
    expect(then?.lanes.map((l) => [l.attacker, l.instead, l.through])).toEqual([['a', 'ninja', 5], ['b', undefined, 1]]);
  });
});

// The critic, 2026-12-24: on an attacker for whom she gave up three others stood 7, 0, 8, 0, 9.
describe('a fight while they choose something of their own', () => {
  const told = (life: number, ...lanes: Lane[]): Combat => ({ ...fight('blocked', ...lanes), result: { you: 20, foe: life, dies: [] } });
  const steps = (...fights: (Combat | null)[]) => fights.map((combat, n) => ({ n, board: { turn: 6, combat } })) as unknown as Step<MagicBoard>[];
  const shown = (all: Step<MagicBoard>[], n = all.length - 1) => lastTold(fightOf(all[n].board), all, n);

  it('keeps every number it had until the next is told', () => {
    const all = steps(told(13, lane('a', { through: 7 }), lane('b')), fight('blocked', lane('a', { through: null }), lane('b', { through: null })), told(12, lane('a', { through: 8 }), lane('b')));
    expect(all.map((_, n) => shown(all, n)!.lanes.map((l) => l.through))).toEqual([[7, 1], [7, 1], [8, 1]]);
    expect(all.map((_, n) => shown(all, n)!.result!.foe)).toEqual([13, 13, 12]);
  });

  it('shows none where none was told, or where who stands in the way has changed', () => {
    expect(shown(steps(null, fight('blocked', lane('a', { through: null }))))!.lanes[0].through).toBeNull();
    expect(shown(steps(told(13, lane('a', { through: 7 })), fight('blocked', lane('a', { through: null, blockers: ['x'] }))))!.lanes[0].through).toBeNull();
  });
});

describe('a step in words', () => {
  it('calls what belongs to whoever acts their own', () => {
    expect(tell({ label: 'Cast Giant Growth → their Goblin', by: 'foe', kind: 'cast' })).toBe('casts Giant Growth on their own Goblin');
    expect(tell({ label: 'Cast Doom Blade → your Goblin', by: 'foe', kind: 'cast' })).toBe('casts Doom Blade on your Goblin');
    expect(tell({ label: 'Cast Doom Blade → their Goblin', by: 'you', kind: 'cast' })).toMatch(/Doom Blade on their Goblin$/);
    expect(tell({ label: 'Goblin Bombardment: use its ability → your Faerie Seer', by: 'foe', kind: 'act' })).toBe('uses Goblin Bombardment on your Faerie Seer');
  });
});
