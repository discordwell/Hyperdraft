import { expect, it } from 'vitest';
import type { Step } from '../../types';
import { beat } from './beat';
import type { Clankers } from './types';
import { wholeOf } from './whole';

const robot = (more: object = {}) => ({ name: 'Tinkerling', called: 'Tinkerling', power: 1, body: 2, parts: [], ready: false, ...more });
const board = (you: Record<string, object>, foe: Record<string, object>, cards: object = {}): Clankers => ({
  cards: { ...you, ...foe, ...cards }, you: { core: 'a', robots: Object.keys(you), workshop: 9, programs_run: [] }, foe: { core: 'b', robots: Object.keys(foe), workshop: 9, programs_run: [] }, yard: [],
}) as unknown as Clankers;
const program = (cost: number, all = true) => ({ x: { name: 'It', kind: 'program', printed_cost: cost, for_all: all || undefined } });
const run = (then: Clankers, beats: object[] = [], more: object = {}) => ({ kind: 'run', source: 'x', targets: [], by: 'you', undoes: null, board: then, beats, ...more }) as unknown as Step<Clankers>;

// Swarm Surge, the card that turns the match, was two rings of light on two robots, and nothing was heard (critic-13b, 2026-12-24).
it('a program that wakes a whole side takes the hall, and all of that side rear up', () => {
  const foe = { f: robot(), g: robot() }, was = board({ p: robot(), q: robot({ ready: true }), r: robot() }, foe, program(3)), then = board({ p: robot({ ready: true }), q: robot({ ready: true }), r: robot({ ready: true }) }, foe, program(3));
  expect(wholeOf(run(then), was)).toEqual({ by: 'you', force: 1, rears: ['p', 'q', 'r'] });
  expect(wholeOf(run(then, [], { undoes: 4 }), was)).toBeNull();
  expect(wholeOf(run(board({ p: robot({ ready: true }), q: robot(), r: robot() }, foe, program(3, false))), board({ p: robot(), q: robot(), r: robot() }, foe, program(3, false)))).toBeNull();
});

it('one that costs 2 is less of a moment, one it breaks for the others does not rear up, and with nobody to change it is like any other', () => {
  const was = board({ p: robot(), q: robot(), r: robot() }, {}, program(2)), then = board({ q: robot({ power: 3 }), r: robot({ power: 3 }) }, {}, program(2));
  expect(wholeOf(run(then, [{ what: 'off', robot: 'p' }, { what: 'breaks', robot: 'p' }]), was)).toEqual({ by: 'you', force: 0.6, rears: ['q', 'r'] });
  expect(wholeOf(run(board({ p: robot({ ready: true }) }, {}, program(3))), board({ p: robot() }, {}, program(3)))).toBeNull();
});

it('one that falls upon robots does so in its own light, and strips all of them with one stroke', () => {
  const part = { name: 'Gun', power: 1, body: 1 }, parts = { m: part, n: part, o: part }, bare = robot({ power: 0, body: 1 });
  const was = board({ p: robot({ parts: ['m'] }) }, { f: robot({ parts: ['n'] }), g: robot({ parts: ['o'] }) }, { ...program(5), ...parts }), then = { ...board({ p: bare }, { f: bare, g: bare }, { ...program(5), ...parts }), yard: ['n', 'o'] };
  const beats = [['p', 'm'], ['f', 'n'], ['g', 'o']].map(([id, off]) => ({ what: 'off', robot: id, part: off, off: [off] })), step = run(then, beats);
  expect(wholeOf(step, was)).toEqual({ by: 'you', force: 1, rears: [] });
  const told = beats.flatMap((e) => beat(e, was, step) ?? []);
  expect(told).toHaveLength(1);
  expect(told[0].targets).toEqual(['p', 'f', 'g']); // the yard holds only the last parts, and whose lie there no more is stripped all the same
  expect(told[0].set).toMatchObject({ p: { parts: [] }, f: { parts: [] }, g: { parts: [] } });
});
