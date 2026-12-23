import { expect, it } from 'vitest';
import { BLOW, doingOf } from './doing';
import type { Hearthstone } from './types';

const card = (id: string, attack: number, health: number, more: object = {}) => ({ id, name: id, kind: 'minion', class: 'Neutral', attack, health, max_health: health, keywords: [], ...more });
const side = (who: string, minions: string[], more: object = {}) => ({ hero: `${who}-hero`, power: `${who}-power`, weapon: null, life: 30, armor: 0, damage_this_turn: 0, minions, hearth: [], graveyard: [], hand: [], ...more });
const board = (you: object, foe: object, cards: ReturnType<typeof card>[]) => ({ turn: 5, active: 'you', you, foe, cards: Object.fromEntries(cards.map((c) => [c.id, c])) }) as unknown as Hearthstone;
const contact = BLOW.back + BLOW.drive;

it('shows a trade in which both die as one blow, and both numbers with it', () => {
  const was = board(side('you', ['bear', 'cat']), side('foe', ['wolf', 'owl']), [card('bear', 4, 2), card('cat', 1, 1), card('wolf', 3, 3), card('owl', 1, 4)]);
  const now = board(side('you', ['cat'], { graveyard: ['bear'] }), side('foe', ['owl'], { graveyard: ['wolf'] }), [card('bear', 4, 2), card('cat', 1, 1), card('wolf', 3, 3), card('owl', 1, 4)]);
  const d = doingOf(was, now, { kind: 'attack', source: 'bear', targets: ['wolf'], by: 'you' }, null, false, false, 1);
  expect([...d.hits]).toEqual([['wolf', { much: 3, at: contact }], ['bear', { much: 2, at: contact }]]);
  expect(d.late.get('wolf.health')).toBe(contact);
});

it('keeps a hero’s old number until the blow is there, in a match that is shown faster too', () => {
  const was = board(side('you', []), side('foe', ['wolf']), [card('wolf', 5, 3)]), now = board(side('you', [], { life: 27, armor: 0 }), side('foe', ['wolf']), [card('wolf', 5, 3)]);
  const d = doingOf(was, now, { kind: 'attack', source: 'wolf', targets: ['you-hero'], by: 'foe' }, null, false, false, 0.62);
  expect(d.by).toBe('foe');
  expect(d.hits.get('you-hero')).toEqual({ much: 3, at: contact * 0.62 });
  expect(d.late.get('you.life')).toBe(contact * 0.62);
});

it('tells one that is set from those that are called, and a stone that is new', () => {
  const cards = [card('wolf', 5, 3), card('hound', 1, 1), card('hound2', 1, 1)], was = board(side('you', [], { hand: ['wolf'] }), side('foe', []), cards);
  const set = doingOf(was, board(side('you', ['wolf', 'hound']), side('foe', []), cards), { kind: 'play', source: 'wolf', targets: [], by: 'you' }, null, false, false, 1);
  expect([set.set, set.called, set.born]).toEqual(['wolf', ['hound'], null]);
  const power = doingOf(was, board(side('you', ['hound']), side('foe', []), cards), { kind: 'power', source: 'you-power', targets: [], by: 'you' }, null, false, false, 1);
  expect([power.set, power.called]).toEqual([null, ['hound']]);
  const burnt = doingOf(was, board(side('you', [], { hearth: ['wolf'] }), side('foe', []), cards), { kind: 'burn', source: 'wolf', targets: [], by: 'you' }, null, false, false, 1);
  expect([burnt.set, burnt.born]).toEqual([null, 'wolf']);
  expect(burnt.late.get('you.mana')).toBeGreaterThan(200); // the mana is there with the stone
});
