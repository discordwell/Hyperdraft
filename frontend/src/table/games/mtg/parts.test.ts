/** The critic of 24 December 2026: Jeskai Revelation, five things in 0.9 seconds on top of an open attack. */
import { expect, it } from 'vitest';
import type { MagicBoard } from '../../magic';
import { spent } from '../../magic';
import type { Card } from '../../magic';
import { tell } from '../../magic/rules';
import { loadGame } from '../../module';
import { PACE_MS, tellingOf } from '../../pace';
import { manaOf } from './cut';
import type { Step } from '../../types';

const side = (more: object = {}) => ({ life: 20, hand: [], creatures: [], lands: [], others: [], graveyard: [], exile: [], ...more });
const board = (you: object, foe: object = {}, more: object = {}) => ({ turn: 4, active: 'foe', step: 'main1', you: side(you), foe: side(foe), stack: [], combat: null, ask: null, cards: { elf: { name: 'Llanowar Elves' }, monk: { name: 'Monk', token: true }, rev: { name: 'Jeskai Revelation' }, shock: { name: 'Shock' } }, ...more }) as unknown as MagicBoard;
const step = (n: number, by: Step['by'], kind: string, b: MagicBoard): Step<MagicBoard> => ({ n, by, kind, label: kind === 'part' ? '' : kind, source: null, targets: [], placement: null, undoes: null, board: b, beats: kind === 'part' ? [{ kind }] : [] }) as unknown as Step<MagicBoard>;

it.each(['you', 'foe'] as const)('the parts of a spell of %s come 0.35 seconds apart', async (by) => {
  const game = (await loadGame('mtg'))!, own = (more: object) => (by === 'you' ? board(more, {}) : board({}, more));
  const steps = [
    step(0, null, 'deal', board({ creatures: ['elf'] }, {}, { stack: [{ id: 'rev', card: 'rev', kind: 'spell', by, targets: ['elf'] }] })), step(1, by, 'resolve', own({ graveyard: ['rev'] })),
    step(2, by, 'part', own({ graveyard: ['rev'], creatures: ['monk'] })), step(3, by, 'part', own({ graveyard: ['rev'], creatures: ['monk'], hand: ['shock'] })), step(4, by, 'part', own({ graveyard: ['rev'], creatures: ['monk'], hand: ['shock'], life: 24 })),
  ];
  let still = 0;
  const waits = steps.slice(1).map(({ n }) => {
    const told = tellingOf(steps, n, game as never, { others: (s) => s?.by === 'foe', read: () => true, waited: 0, still });
    still = told.still;
    return (told.before + told.stands + told.beats.reduce((sum, b) => sum + b, 0)) * PACE_MS;
  });
  for (const ms of waits.slice(2)) expect(Math.abs(ms - 350)).toBeLessThan(25);
  expect(waits[1]).toBeGreaterThan(400); // who is struck down has fallen
  expect(waits[1] + waits[2] + waits[3]).toBeLessThan(1500); // the whole of it no more than half a second longer than all at once
  expect(tell(steps[2], steps[1].board)).toBe('');
});

it('a creature of yours that a move would tap is marked, and none that is sent to fight', () => {
  const now = board({ creatures: ['elf'] }), then = board({ creatures: ['elf'] }, {}, { cards: { elf: { name: 'Llanowar Elves', tapped: true } } });
  expect(spent(now, then, 'elf')).toBe(true);
  expect(spent(now, { ...then, combat: { lanes: [{ attacker: 'elf', blockers: [] }] } } as unknown as MagicBoard, 'elf')).toBe(false);
  expect([spent(now, now, 'elf'), spent(now, undefined, 'elf'), spent(then, then, 'elf')]).toEqual([false, false, false]);
});

// The critic, 2026-12-24: Escape Tunnel wore the diamond of colourless mana, was laid to pay with, and gives none.
it('a land wears the mana it gives, and one that gives none wears none', () => {
  const land = (name: string, text: string, line = 'Land') => manaOf({ name, text, line } as Card);
  expect(land('Escape Tunnel', '{T}, Sacrifice this land: Search your library for a basic land card, put it onto the battlefield tapped, then shuffle.')).toEqual([]);
  expect(land('Promising Vein', '{T}: Add {C}.\n{1}, {T}, Sacrifice this land: Search your library for a basic land card.')).toEqual(['C']);
  expect(land('Undercity Sewers', '({T}: Add {U} or {B}.)', 'Land — Island Swamp')).toEqual(['U', 'B']);
  expect(land('Multiversal Passage', 'As this land enters, choose a basic land type.', 'Land — Swamp')).toEqual(['B']);
});
