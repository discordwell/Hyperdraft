/** The fifth critic, 23 December 2026: the bat still had your Shock in its claws when your draw and "Your turn" ran over it. */
import { expect, it } from 'vitest';
import type { MagicBoard } from '../../magic';
import { loadGame } from '../../module';
import { PACE_MS, tellingOf } from '../../pace';
import type { Step } from '../../types';
import { PULL } from './flights';

const side = (more: object = {}) => ({ life: 20, hand: [], creatures: [], lands: [], others: [], graveyard: [], exile: [], ...more });
const board = (you: object, more: object = {}): MagicBoard => ({ turn: 4, active: 'foe', step: 'main1', you: side(you), foe: side({ creatures: ['bat'] }), stack: [], combat: null, ask: null, cards: { bat: { name: 'Deep-Cavern Bat' }, shock: { name: 'Shock' } }, ...more }) as unknown as MagicBoard;
const step = (n: number, by: Step['by'], kind: string, b: MagicBoard): Step<MagicBoard> => ({ n, by, kind, label: '', source: null, targets: [], placement: null, undoes: null, board: b, beats: [] }) as unknown as Step<MagicBoard>;

it.each([['at once', []], ['after a fight that nobody begins', ['still', 'attack']]])('your turn begins as the card they took is gone into its taker, neither before nor long after: %s', async (_, between) => {
  const game = (await loadGame('mtg'))!, you = { exile: ['shock'] };
  const steps = [step(0, null, 'deal', board({ hand: ['shock'] })), step(1, 'foe', 'choose', board(you))];
  for (const kind of between) steps.push(step(steps.length, kind === 'still' ? null : 'foe', kind, board(you, { step: kind })));
  steps.push(step(steps.length, 'you', 'turn', board(you, { active: 'you' })));
  let still = 0, waits = 0;
  for (let n = 2; n < steps.length; n++) {
    const told = tellingOf(steps, n, game as never, { others: (s) => s?.by === 'foe', read: () => true, waited: 0, still });
    waits += told.before + (steps[n].kind === 'turn' ? 0 : told.stands);
    still = told.still;
  }
  expect(Math.round(waits * PACE_MS)).toBeGreaterThanOrEqual(PULL.over);
  expect(waits * PACE_MS).toBeLessThan(PULL.over + 150);
});
