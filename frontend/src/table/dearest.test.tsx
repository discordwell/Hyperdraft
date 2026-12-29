/** The turn that cost a lost match, played again on the real table (29 December 2026): one line for whoever does not press, and a way there and back for whoever does. */
import { fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, expect, it } from 'vitest';
import { leftMatches } from './memory';
import { board, button, cleared, laid, later, open, page, server, step, thing } from '../test/table';

beforeEach(laid);
afterEach(cleared);

const SAYS = 'Turn 3 cost you the most', none = board({}, { units: [] }), hurt = board({ turn: 4, you: { hand: ['rock'], life: 0 } });
/** The Bolt was thrown, taken back, and the turn ended; then the match was lost. */
const lost = () => page([
  step(0), step(1, none), step(2, board(), { kind: 'undo', undoes: 1 }), step(3, board({ turn: 4 }), { label: 'step 3', kind: 'end_turn' }), step(4, hurt, { by: 'foe' }), step(5, hurt, { by: null, kind: 'over', label: 'life' }),
], [], { turn: null, over: { won: false, cause: 'life', turns: 4 }, dearest: true });
const look = { turn: 3, says: SAYS, yours: 'You played', better: 'Better', at: 2, to: 3, steps: [step(3, none, { label: 'throws it' }), step(4, none, { kind: 'over', by: null })] };
const said = () => document.querySelector('.t-strip-said')?.textContent, big = () => document.querySelector('.t-controls .t-end')?.textContent;

it('shows the turn as it was played, then the better one, and comes back to the last page', async () => {
  server.match = lost();
  server.dearest = { ready: true, look };
  open();
  await screen.findByRole('button', { name: SAYS }, { timeout: 5000 });
  fireEvent.click(button(SAYS));
  await later(100);
  expect(screen.queryByRole('dialog')).toBeNull();
  expect(said()).toBe(SAYS);
  expect(thing('imp')).not.toBeNull();
  await waitFor(() => expect(big()).toBe('Better'), { timeout: 9000 });
  expect(said()).toContain('step 3'); // and not what was taken back
  expect(thing('imp')).not.toBeNull();
  fireEvent.click(document.querySelector('.t-controls .t-end')!);
  await later(100);
  expect(thing('imp')).not.toBeNull(); // the same board again
  await waitFor(() => expect(big()).toBe('The end'), { timeout: 9000 });
  expect(thing('imp')).toBeNull();
  fireEvent.click(document.querySelector('.t-controls .t-end')!);
  expect(await screen.findByRole('dialog', { name: 'The match is over' })).toBeTruthy();
  expect(button(SAYS)).toBeTruthy();
  expect(server.asked).toBe(1);
  expect(leftMatches().small).toBeUndefined(); // nobody is told to go on with it
});

// A new player looked back while it was being worked out. When they came back it hung there as if it always had, and they pressed "Again" (29 December 2026).
it('comes down before the eyes of whoever was looking back as it became known, and once', async () => {
  server.match = lost();
  server.dearest = { ready: false, look: null };
  open();
  await screen.findByRole('dialog', undefined, { timeout: 5000 });
  await later(1000);
  fireEvent.click(button('Look back'));
  server.dearest = { ready: true, look };
  await later(4000);
  const back = () => fireEvent.click(document.querySelector('.t-strip .t-main')!), line = () => screen.queryByRole('button', { name: SAYS });
  back();
  await later(100);
  expect(line()).toBeNull();
  await later(1000);
  expect(line()?.dataset.comes).toBeDefined();
  fireEvent.click(button('Look back'));
  await later(300);
  back();
  await later(50);
  expect(line()?.dataset.comes).toBeUndefined();
  expect(line()).not.toBeNull();
});

// Three of four new players opened "What happened" at once after a loss and looked for the reason there (29 December 2026).
it('stands in the list of what happened too, in the place of the heading of its turn, and plays from there', async () => {
  server.match = lost();
  server.dearest = { ready: false, look: null };
  open();
  await screen.findByRole('dialog', undefined, { timeout: 5000 });
  await later(1000);
  fireEvent.click(button('Look back'));
  const list = () => document.querySelector('.t-log')!, headings = () => [...list().querySelectorAll('h3')].map((h) => h.textContent);
  expect(headings()).toEqual(['Turn 3', 'Turn 4']);
  server.dearest = { ready: true, look };
  await later(4000);
  expect(headings()).toEqual([SAYS, 'Turn 4']);
  fireEvent.click(within(list() as HTMLElement).getByRole('button', { name: SAYS }));
  await waitFor(() => expect(big()).toBe('Better'), { timeout: 9000 });
  expect(document.querySelector('.t-log')).toBeNull();
});

it('asks for nothing, and says nothing, where the server has not said that there may be one', async () => {
  server.match = { ...lost(), dearest: false };
  server.dearest = { ready: true, look };
  open();
  await screen.findByRole('dialog', undefined, { timeout: 5000 });
  await later(2000);
  expect(server.asked).toBe(0);
  expect(screen.queryByRole('button', { name: SAYS })).toBeNull();
});
