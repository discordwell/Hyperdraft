import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { turnTo } from '../../../turning';
import { Here, type Play } from '../../here';
import type { Deck } from '../../types';
import { Begin, begins } from './Begin';
import { DoorRobot } from './Hall';
import { hallFor } from './layout';
import type { Clankers } from './types';

vi.mock('../../audio', () => ({ say: vi.fn() }));
vi.mock('../../../anew', async (had) => ({ ...(await had<object>()), newer: () => Promise.resolve(false) }));
let moves: { play: ReturnType<typeof vi.fn>; pause: ReturnType<typeof vi.fn>; finish: () => void; onfinish: (() => void) | null }[];
beforeEach(() => {
  moves = [];
  HTMLElement.prototype.animate = vi.fn(() => {
    const move = { playState: 'paused', onfinish: null as (() => void) | null, pause: vi.fn(), play: vi.fn(), cancel: vi.fn(), finish: () => { move.playState = 'finished'; move.onfinish?.(); } };
    moves.push(move);
    return move as unknown as Animation;
  });
});
afterEach(() => { Reflect.deleteProperty(HTMLElement.prototype, 'animate'); });

const deck = (id: string, name: string): Deck => ({ id, name, art: `/x/${id}.png` });
const board = { phase: 'mulligan', yard: [], cards: { a: { name: 'FORGE-1', art: '/x/a.png' }, b: { name: 'ETHOS-1', art: '/x/b.png' } }, you: { core: 'a' }, foe: { core: 'b' } } as unknown as Clankers;
const stand = (el: Element) => { el.getBoundingClientRect = () => new DOMRect(40, 60, 200, 300); return el as HTMLElement; };

// The two that were just picked faded out, and two machines faded in (critic-14e, 2026-12-24).
it('a match takes up the two that stood at its door, and no others, and whoever presses sees it stand', () => {
  const door = render(<><DoorRobot deck={deck('forge', 'Forge')} shown={null} yours /><DoorRobot deck={deck('mirth', 'Mirth')} shown={null} yours={false} /></>);
  door.container.querySelectorAll('.clk-stood').forEach(stand);
  door.unmount();
  const things = new Map(['a', 'b'].map((id) => [`thing:${id}`, stand(document.createElement('div'))])), done = vi.fn();
  const play = { el: (key: string) => things.get(key) ?? null } as unknown as Play;
  const { container } = render(<Here.Provider value={play}><Begin board={board} hall={hallFor(1440, 860)} onDone={done} /></Here.Provider>);
  expect([...container.querySelectorAll<HTMLElement>('.clk-met')].map((e) => [e.dataset.side, e.style.width])).toEqual([['you', '200px']]);
  expect(container.querySelector('[data-begins]')).toBeTruthy(); // the hand waits for it
  expect(moves.length && moves.every((move) => move.play.mock.calls.length === 1)).toBe(true);
  act(() => void fireEvent.keyDown(window, { key: ' ' }));
  expect(container.querySelector('[data-begins]')).toBeNull();
  expect(done).toHaveBeenCalled();
});

// The page waited for the crane, and the crane for the page: the door stood frozen for 1.8 s after every press (critic-14j, 2026-12-25).
it('the page is turned to it as soon as it is there, and it begins when it can be seen', async () => {
  const doc = document as unknown as { startViewTransition?: unknown }, turned = vi.fn();
  doc.startViewTransition = (update: () => Promise<void>) => {
    const ready = update();
    return { ready, finished: ready, skipTransition: turned };
  };
  const things = new Map(['a', 'b'].map((id) => [`thing:${id}`, stand(document.createElement('div'))])), play = { el: (key: string) => things.get(key) ?? null } as unknown as Play;
  await act(async () => {
    const goes = turnTo('/play/one', () => void render(<Here.Provider value={play}><Begin board={board} hall={hallFor(1440, 860)} onDone={() => {}} /></Here.Provider>));
    await vi.waitFor(() => expect(moves.length).toBeGreaterThan(0));
    expect(moves.some((move) => move.play.mock.calls.length)).toBe(false);
    await Promise.race([goes, new Promise((then) => setTimeout(then, 900))]);
  });
  expect(turned).toHaveBeenCalled();
  expect(moves.filter((move) => move.pause.mock.calls.length).every((move) => move.play.mock.calls.length === 1)).toBe(true);
  cleanup();
  delete doc.startViewTransition;
});

it('only a match that begins has it, not one that is opened again or looked back at', () => {
  const table = (n: number, lookingBack = false) => ({ step: { n }, lookingBack }) as unknown as Parameters<typeof begins>[1];
  expect([begins(board, table(0)), begins(board, table(3)), begins(board, table(0, true)), begins({ ...board, phase: 'building' } as Clankers, table(0))]).toEqual([true, false, false, false]);
});
