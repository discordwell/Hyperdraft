import { expect, it } from 'vitest';
import { foresee } from './foresee';
import type { Clankers } from './types';

const robot = (power: number, body: number) => ({ name: 'Tinkerling', power, body, parts: [] });
const side = (robots: string[], workshop: number) => ({ robots, workshop, workshop_if_they_all_strike_back: null });
const lane = { attacker: 'a', blocker: null, through: 2, attacker_hits_for: 2, blocker_hits_for: null, attacker_loses: [], attacker_body_after: 1, blocker_loses: [], blocker_body_after: null };
const attacked = (by: 'you' | 'foe') => ({
  phase: 'blocks', cards: { a: robot(5, 2) }, yard: [], you: side(by === 'you' ? ['a'] : [], 9), foe: side(by === 'foe' ? ['a'] : [], 9),
  attack: { by, lanes: [lane], workshop_after: 7, workshop_at_the_end_of_the_turn: 4, ends_the_match: false },
}) as unknown as Clankers;

it('while they attack, your workshop reads what their whole turn leaves of it', () => {
  const seen = foresee(attacked('foe'), null, false);
  expect(seen.shop.you).toBe(4);
  expect(seen.if.you).toBeTruthy();
});

it('your own attack reads what the fight leaves, for the turn goes on', () => {
  expect(foresee(attacked('you'), null, false).shop.foe).toBe(7);
});

it('a robot in an attack reads the power it hits with', () => {
  expect(foresee(attacked('foe'), null, false).power.get('a')).toBe(2);
});
