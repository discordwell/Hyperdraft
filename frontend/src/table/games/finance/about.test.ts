import { expect, it } from 'vitest';
import type { FinanceBoard } from './types';
import finance from './index';

const board = { phase: 'main', cards: {} } as unknown as FinanceBoard;
const about = (card: Record<string, unknown>) => finance.about!({ kind: 'trader', name: 'Zombie Company', gear: [], keywords: [], ...card } as never, '', board);

it('turns the words of a card of theirs to the one who reads them, its gear’s too', () => {
  const zombie = { text: 'When it dies, they pay its Debt.', across: 'When it dies, you pay its Debt.' };
  expect(about(zombie).text).toBe('When it dies, you pay its Debt.');
  expect(about({ text: zombie.text }).text).toBe('When it dies, they pay its Debt.');
  expect(about({ gear: [{ name: 'Collar', draw: 'collar', text: 'You draw a card.', across: 'They draw a card.' }] }).now).toContain('Wears Collar: They draw a card.');
});

it('says what the dashed places are, and what its Debt will cost if it dies', () => {
  expect(about({ side: 'you', credit: 4, debt: 2, due_if_it_dies: 2 }).now).toBe('If it dies you pay 2.\nCan take 2 more Debt.');
  expect(about({ side: 'foe', credit: 2, debt: 2, due_if_it_dies: 0 }).now).toBe('');
});

it('leads from a card to its entry in the wiki, and not from one that lies face down', () => {
  // No card of Finance could be opened there, on the table or in the hand (2026-12-24).
  expect(about({}).wiki).toBe('card-zombie-company');
  expect(about({ face_down: true }).wiki).toBeUndefined();
});
