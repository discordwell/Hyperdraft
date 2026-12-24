import { expect, it } from 'vitest';
import { aboutOf } from '../../module';
import { foresee } from './foresee';
import clankers from './index';
import type { Card, Clankers } from './types';

const robot = (power: number, body: number) => ({ name: 'Tinkerling', power, body, parts: [] });
const side = (robots: string[], workshop: number) => ({ robots, workshop, workshop_if_they_all_strike_back: null });
const lane = { attacker: 'a', blocker: null, through: 2, attacker_hits_for: 2, blocker_hits_for: null, attacker_loses: [], attacker_body_after: 1, blocker_loses: [], blocker_body_after: null };
const attacked = (by: 'you' | 'foe') => ({
  phase: 'blocks', cards: { a: robot(5, 2) }, yard: [], you: side(by === 'you' ? ['a'] : [], 9), foe: side(by === 'foe' ? ['a'] : [], 9),
  attack: { by, lanes: [lane], workshop_after: 7, workshop_at_the_end_of_the_turn: 4, ends_the_match: false },
}) as unknown as Clankers;

it('while they attack, your workshop reads what their whole turn leaves of it', () => {
  const seen = foresee(attacked('foe'), null);
  expect(seen.shop.you).toBe(4);
  expect(seen.if.you).toBe('end');
});

it('your own attack reads what the fight leaves, for the turn goes on', () => {
  expect(foresee(attacked('you'), null).shop.foe).toBe(7);
});

it('what an attack leaves in their Workshop Sprinkler stands on it before anybody goes', () => {
  const board = attacked('you');
  expect(foresee(board, null).water.size).toBe(0);
  expect(foresee({ ...board, attack: { ...board.attack!, water_after: { w: 5 } } }, null).water.get('w')).toBe(5);
});

// On what the number in the ring hangs was a sentence on the page (the owner, 2026-12-23): it is a sign, and told where one points at it.
it('the number beside a workshop that is attacked says what it hangs on where one points at it', () => {
  const told = (by: 'you' | 'foe', phase: string, back: number | null = null) => {
    const plain = attacked(by), board = { ...plain, phase, you: { ...plain.you, core: 'mine', workshop_if_they_all_strike_back: back }, foe: { ...plain.foe, core: 'theirs' } } as unknown as Clankers;
    return ['mine', 'theirs'].map((id) => aboutOf(clankers, { name: 'FORGE', kind: 'core', text: '', art: '/x/forge_delta.png' } as unknown as Card, id, board).now);
  };
  expect(told('you', 'attacking', 5)).toEqual(['[back] If all of them attack next turn and your ready robots block, this workshop is down to 5.', '[open] If nobody blocks, this workshop is down to 7.']);
  expect(told('foe', 'blocks')).toEqual(['[end] At the end of this turn, with all that fires then, this workshop is down to 4.', undefined]);
  expect(told('you', 'blocks')[1]).toBe('As the attack stands, this workshop is down to 7.'); // nothing explained the ring while they attack (2026-12-23)
});

it('a robot in an attack reads the power it hits with, and says it where one points at it', () => {
  expect(foresee(attacked('foe'), null).power.get('a')).toBe(2);
  const about = aboutOf(clankers, { ...robot(5, 2), kind: 'chassis', side: 'foe', ready: false, sent: true, text: '', art: '/x/it.png' } as unknown as Card, 'a', attacked('foe'));
  expect(about.now).toBe('As the attack stands, this robot hits for 2 and is down to 1.');
  expect(about.terms).toBeUndefined(); // it attacks: that it can neither attack nor block is no news of it
});
