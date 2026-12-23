import { describe, expect, it } from 'vitest';
import { tell } from './rules';
import { athome, fightOf, weighed, type Combat, type Lane, type MagicBoard } from './shape';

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

describe('a step in words', () => {
  it('calls what belongs to whoever acts their own', () => {
    expect(tell({ label: 'Cast Giant Growth → their Goblin', by: 'foe', kind: 'cast' })).toBe('casts Giant Growth on their own Goblin');
    expect(tell({ label: 'Cast Doom Blade → your Goblin', by: 'foe', kind: 'cast' })).toBe('casts Doom Blade on your Goblin');
    expect(tell({ label: 'Cast Doom Blade → their Goblin', by: 'you', kind: 'cast' })).toMatch(/Doom Blade on their Goblin$/);
    expect(tell({ label: 'Goblin Bombardment: use its ability → your Faerie Seer', by: 'foe', kind: 'act' })).toBe('uses Goblin Bombardment on your Faerie Seer');
  });
});
