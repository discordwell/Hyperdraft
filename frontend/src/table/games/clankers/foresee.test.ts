import { expect, it } from 'vitest';
import { aboutOf } from '../../module';
import { isUnsure } from '../../types';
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

// "By how much one is lost": the sign was only broken, so no block was seen to bring it nearer (critic-13b, 2026-12-24).
it('of a workshop that is lost it is said by how much, for each block to bring it nearer', () => {
  const plain = attacked('foe'), board = (left: number) => ({ ...plain, you: { ...plain.you, core: 'mine' }, attack: { ...plain.attack!, workshop_after: 1, workshop_at_the_end_of_the_turn: left } }) as unknown as Clankers;
  const now = (left: number) => aboutOf(clankers, { name: 'FORGE', kind: 'core', text: '', art: '/x/forge_delta.png' } as unknown as Card, 'mine', board(left)).now;
  expect([-3, -1, 0].map((n) => foresee(board(n), null).shop.you)).toEqual([-3, -1, 0]);
  expect([-1, 0].map(now)).toEqual(['[end] At the end of this turn, with all that fires then, this workshop comes down, to 1 below 0.', '[end] At the end of this turn, with all that fires then, this workshop comes down.']);
  const lost = { ...plain, phase: 'main', attack: null, foe: { ...plain.foe, workshop: 0, workshop_below: -2 } } as unknown as Clankers; // a move of mine that ends it, held over them
  expect(foresee({ ...plain, phase: 'main', attack: null } as unknown as Clankers, { board: lost, move: { kind: 'run' }, fate: () => null } as never).shop.foe).toBe(-2);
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
  expect(told('you', 'attacking', 5)).toEqual(['[back] If all of them attack next turn and your ready robots block, this workshop is down to 5 or less.', '[open] If nobody blocks, this workshop is down to 7.']);
  expect(told('foe', 'blocks')).toEqual(['[end] At the end of this turn, with all that fires then, this workshop is down to 4 or less.', undefined]);
  expect(told('you', 'blocks')[1]).toBe('As the attack stands, this workshop is down to 7.'); // nothing explained the ring while they attack (2026-12-23)
});

// The grey number said 5, a robot built beside Quickforge Drudge attacked at once, and the match was lost (a critic, 2026-12-24).
it('where a robot they build may attack at once, no number is told of what their next turn leaves', () => {
  const plain = attacked('you'), board = (back: number) => ({ ...plain, phase: 'attacking', you: { ...plain.you, core: 'mine', workshop_if_they_all_strike_back: back }, foe: { ...plain.foe, new_robots_attack_at_once_by: 'Quickforge Drudge' } }) as unknown as Clankers;
  for (const back of [5, plain.you.workshop]) { // also where none that stands there now would come through
    const { shop, if: on } = foresee(board(back), null);
    expect([isUnsure(shop.you), on.you]).toEqual([true, 'dash']);
  }
  expect(foresee(board(-2), null).shop.you).toBe(-2); // lost it is all the same
  expect(aboutOf(clankers, { name: 'FORGE', kind: 'core', text: '', art: '/x/forge_delta.png' } as unknown as Card, 'mine', board(5)).now).toBe('[dash] Their Quickforge Drudge lets a robot attack the turn it is built, so nobody can tell what their next turn leaves of this workshop.');
});

it('a robot in an attack reads the power it hits with, and says it where one points at it', () => {
  expect(foresee(attacked('foe'), null).power.get('a')).toBe(2);
  const about = aboutOf(clankers, { ...robot(5, 2), kind: 'chassis', side: 'foe', ready: false, sent: true, text: '', art: '/x/it.png' } as unknown as Card, 'a', attacked('foe'));
  expect(about.now).toBe('As the attack stands, this robot hits for 2 and is down to 1.');
  expect(about.terms).toBeUndefined(); // it attacks: that it can neither attack nor block is no news of it
});
