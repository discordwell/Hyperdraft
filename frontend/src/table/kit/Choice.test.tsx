/** Cards are held out to choose from: whoever asks is seen, either where it stands on the board or beside them. */
import { cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { Here, type Play } from '../here';
import type { Move, Step } from '../types';
import { Choice } from './Choice';

afterEach(cleanup);

const cards = { tip: { name: 'Hot Tip' }, pig: { name: 'Piggy Bank' }, goose: { name: 'Golden Goose' } };
const moves = ['pig', 'goose'].map((source) => ({ id: source, kind: 'pick', label: `Take ${source}`, source, targets: [], placement: null, x: null, why_not: null })) as unknown as Move[];
const step = (kind: string, source: string | null, undoes: number | null = null) => ({ kind, source, by: 'you', undoes }) as unknown as Step;

function shows(steps: Step[], standing: string[] = [], more: Partial<Play> = {}, onClose?: () => void, of = moves) {
  const none = () => undefined, nowhere = { current: { x: 0, y: 0 } }, stands = document.createElement('i');
  const play = {
    game: { Face: ({ id }: { id: 'tip' }) => <b>{cards[id].name}</b> }, table: { steps, step: { n: steps.length - 1 } }, board: { cards }, card: (id: 'tip') => cards[id], landed: { current: null },
    el: (key: string) => (standing.includes(key) ? stands : null), hold: null, aimed: null, rest: none, make: none, bind: () => none, pointer: nowhere, pressedAt: nowhere, ...more,
  } as unknown as Play;
  render(<Here.Provider value={play}><Choice moves={of} title="Take one" onClose={onClose} /></Here.Provider>);
}

it('a card that was played and is gone lies beside what it holds out', () => {
  shows([step('play', 'tip')]);
  expect(screen.getByText('Hot Tip')).toBeTruthy();
});
it('it still does when the first of two answers was given', () => {
  shows([step('play', 'tip'), step('pick', 'pig')]);
  expect(screen.getByText('Hot Tip')).toBeTruthy();
});
it('what was done after it and taken back asks nothing', () => {
  shows([step('play', 'tip'), step('pick', 'pig'), step('play', 'goose'), step('undo', null, 2), step('undo', null, 1)]);
  expect(screen.getByText('Hot Tip')).toBeTruthy();
});
it('one that stands on the board is not drawn a second time', () => {
  shows([step('play', 'tip')], ['thing:tip']);
  expect(screen.queryByText('Hot Tip')).toBeNull();
});
it('nothing is said to ask where nobody knows who does', () => {
  shows([step('play', 'tip'), step('end', null)]);
  expect(screen.queryByText('Hot Tip')).toBeNull();
  expect(screen.getByText('Piggy Bank')).toBeTruthy();
});

// Finance on a phone: a tap on the pump opened "1, 2, Put back" under the finger, and the click of that same tap pressed "Put back" (2026-12-23).
it('the tap that opened it presses nothing in it; the next one does', () => {
  const make = vi.fn(), back = vi.fn();
  shows([step('play', 'tip')], [], { make }, back);
  fireEvent.click(screen.getByText('Put back'), { detail: 1 });
  fireEvent.click(screen.getByText('Piggy Bank'), { detail: 1 });
  expect([make, back].map((f) => f.mock.calls.length)).toEqual([0, 0]);
  fireEvent.pointerDown(screen.getByText('Put back'));
  fireEvent.click(screen.getByText('Put back'), { detail: 1 });
  expect(back).toHaveBeenCalledOnce();
});

it('a word that a finger touches does what it says; a card, and what is left to chance, is looked at first', () => {
  const press = (name: string) => { fireEvent.pointerDown(screen.getByText(name), { pointerType: 'touch' }); fireEvent.click(screen.getByText(name), { detail: 1, clientX: 90 }); };
  const make = vi.fn(), way = (n: number, chance: boolean) => ({ id: `w${n}`, kind: 'play', label: `Way ${n}`, source: 'tip', targets: [], modes: [n], placement: null, x: null, why_not: null, chance }) as unknown as Move;
  const ways = [way(0, false), way(1, false), way(2, true)], game = { Face: () => null };
  shows([], [], { make, game: game as unknown as Play['game'] }, undefined, ways);
  press('Way 1');
  expect(make.mock.calls).toEqual([[ways[1]]]);
  press('Way 2');
  expect(make).toHaveBeenCalledOnce();
  expect(screen.getByText('Tap again')).toBeTruthy();
  cleanup();
  shows([], [], { make, game: { ...game, atOnce: () => true } as unknown as Play['game'] }); // a game that shows all of it says so: cards too, and with a mouse
  const goose = document.querySelector('[data-move=goose]')!;
  fireEvent.pointerDown(goose, { pointerType: 'mouse' });
  fireEvent.click(goose, { detail: 1, clientX: 90 });
  expect(make).toHaveBeenLastCalledWith(moves[1]);
});

// "Choose two" of five cards: a click on one, a click on another, "End turn", and nothing had been taken. What the second click does came up only after the first (2026-12-24).
it('says under every card from the first look on what is done with it, and lights it on the one that was clicked', () => {
  const take = ['pig', 'goose'].map((source) => ({ ...moves[0], id: source, source, label: `Take ${cards[source as 'pig'].name}` }));
  const said = () => [...document.querySelectorAll('.t-again')].map((el) => `${el.textContent}${el.hasAttribute('data-yet') ? '?' : ''}`);
  shows([step('play', 'tip')], [], { aimed: take[0] }, undefined, take);
  expect(said()).toEqual(['Take?', 'Take?']);
  fireEvent.pointerDown(screen.getByText('Piggy Bank'), { pointerType: 'mouse' });
  fireEvent.click(screen.getByText('Piggy Bank'), { detail: 1, clientX: 90 });
  expect(said()).toEqual(['Take', 'Take?']);
  cleanup();
  shows([step('play', 'tip')]); // where the label does not name the card, nothing is made up
  expect(said()).toEqual([]);
});

/** The strip of a card in the hand; `lies`: where the card is seen, asked again each time. Gives back what draws it anew with a new list of the same moves. */
function strip(lies: () => DOMRect, flights: object[] = []) {
  const hand = document.createElement('div'), card = hand.appendChild(document.createElement('i')), nowhere = { current: { x: 0, y: 0 } }, none = () => undefined, el = () => card;
  hand.dataset.hand = '';
  Object.assign(card, { getAnimations: () => flights, getBoundingClientRect: lies });
  const play = { game: {}, table: { steps: [], step: null }, board: { cards }, card: none, landed: { current: null }, el, hold: null, aimed: null, rest: none, make: none, bind: () => none, pointer: nowhere, pressedAt: nowhere } as unknown as Play;
  const drawn = () => <Here.Provider value={{ ...play }}><Choice moves={[...moves]} at="thing:tip" /></Here.Provider>, { rerender } = render(drawn());
  return { top: () => screen.getByRole('dialog').style.top, again: () => rerender(drawn()) };
}

// Magic, 2026-12-24 (the critic): Nature's Rhythm was let go of over the table, and its X = 0 to 5 stood 450 px over it on their creatures: measured on the card's way back.
it('stands over the card it is of, where that will lie, while it is still on its way back into the hand', () => {
  const flight = { currentTime: 0 };
  expect(strip(() => new DOMRect(400, flight.currentTime ? 700 : 300, 100, 100), [flight]).top()).toBe('690px'); // 700, less the gap
  expect(flight.currentTime).toBe(0);
});

// Yu-Gi-Oh!, 2026-12-25 (the critic): Poison of the Old Man let go on PLAY; as the pointer came to "-800" the strip went up by 89 px, and the press fell beside it, three times of three.
it('stands still from when it has opened until it is answered, whatever its card does meanwhile', () => {
  let y = 700;
  const it = strip(() => new DOMRect(400, y, 100, 100)), first = it.top();
  y = 600;
  it.again();
  expect(it.top()).toBe(first);
});

// Magic, 2026-12-24 (the critic): thirteen buttons "X = 0" to "X = 12" took half of a phone and lay on their creatures' numbers.
it('how much of one and the same is a strip of numbers under one word; what a game has a word of its own for keeps it', () => {
  const xs = [0, 1, 2].map((x) => ({ id: `x${x}`, kind: 'cast', label: `Nature's Rhythm, X = ${x}`, source: 'tip', targets: [], modes: [], placement: null, x, why_not: null }) as unknown as Move);
  const strip = () => [...document.querySelectorAll('.t-choice-numbers button')].map((b) => b.textContent), game = { Face: () => null, modeGroup: () => 'X =' };
  shows([], [], { game: game as unknown as Play['game'] }, undefined, xs);
  expect(strip()).toEqual(['0', '1', '2']);
  expect(screen.getByRole('group', { name: 'X =' })).toBeTruthy();
  cleanup();
  shows([], [], { game: { ...game, modeName: (m: Move) => `Borrow ${m.x}` } as unknown as Play['game'] }, undefined, xs);
  expect(strip()).toEqual([]);
  expect(screen.getByText('Borrow 2')).toBeTruthy();
});
