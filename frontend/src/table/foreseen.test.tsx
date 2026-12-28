/** What the page foretells is what happens, and nobody sees it go back and forth in between. Every test names what went wrong, and when (December 2026). */
import { fireEvent, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { Stat, usePlay } from './kit';
import type { Board, Page } from './types';
import { beats, board, button, can, cleared, drag, eachPicture, el, END, HIT, laid, later, letGo, looked, made, move, page, place, plays, point, press, pull, server, sit, Small, step, thing, under } from '../test/table';

beforeEach(laid);
afterEach(cleared);

const hit = (life: number) => board({}, { life }), blow = { kind: 'attack', source: 'bolt', targets: ['imp'] };
/** What the foe's life says, picture by picture: "9", with "(6)" while that is foreseen. The numbers it counts through on its way are left out. */
function says(...stops: string[]) {
  const said: string[] = [];
  eachPicture(() => {
    const [now, then] = ['.t-now', '.t-then:not([data-went])'].map((c) => document.querySelector(`.foe-life ${c}`)?.textContent);
    const is = then === undefined ? `${now}` : `${now} (${then})`;
    if (said.at(-1) !== is && (stops.includes(is) || !/^\d$/.test(is))) said.push(is);
  });
  return said;
}
const aim = async () => {
  pull(el('bolt'), el('imp'));
  await waitFor(() => expect(document.querySelector('.foe-life .t-then')).not.toBeNull());
};
const is = (life: number) => waitFor(() => expect(document.querySelector('.foe-life .t-now')).toHaveTextContent(`${life}`));

// 23, Magic, Pokémon and Nine Fires: the foe's life read 27 while one aimed, 30 again once one let go, and 27 when the blow landed.
it.each<[string, number, Page, string[]]>([
  ['the wind-up', 6, page([step(1, hit(6), blow)], [END]), ['9', '9 (6)', '6']],
  ['the first of two blows, from where each says its own', 5, page([step(1, hit(5), { ...blow, beats: beats(...[7, 5].map((left) => ({ ...blow, kind: 'strike', set: { 'foe.life': left } }))) })], [END]), ['9', '9 (5)', '7', '5']],
  ['their answer to it', 6, page([step(1), step(2, hit(6), { by: 'foe', kind: 'pass' })], [END]), ['9', '9 (6)', '6']],
  ['a blow that ends the match', 0, page([step(1, hit(0), blow), step(2, hit(0), { by: null, kind: 'over', label: 'life' })], [], { turn: null, over: { won: true, cause: 'life', turns: 9 } }), ['9', '9 (0)', '0']],
])('stands there through a slow answer and %s', async (_, life, moved, stops) => {
  Object.assign(server, { preview: { ok: true, sure: true, board: hit(life) }, moved });
  await sit();
  const said = says(...stops);
  await aim();
  server.holds = new Promise((ready) => { setTimeout(ready, 150); });
  letGo();
  await is(life);
  expect(said).toEqual(stops);
});

it('is gone when the move is taken back, when it comes otherwise and when it is refused, and is asked for anew on the board there is then', async () => {
  Object.assign(server, { preview: { ok: true, sure: true, board: hit(6) }, moved: page([step(1, hit(6), blow)], [END], { undo: { can: true, why: null } }), undone: page([step(2, board(), { kind: 'undo', undoes: 1 })]) });
  await sit();
  const said = says('9', '6');
  await aim();
  letGo();
  await is(6);
  await waitFor(() => expect(button(/Undo/)).not.toHaveAttribute('aria-disabled'));
  fireEvent.click(button(/Undo/));
  await is(9);
  for (const [life, moved] of [[6, page([step(3)])], [4, page([], undefined, { last: 3, refused: 'Not now' })]] as const) {
    server.preview = { ok: true, sure: true, board: hit(life) };
    await waitFor(() => expect(can('bolt')).toBe('use'));
    await later();
    server.moved = moved;
    await aim();
    letGo();
    await later(3000);
  }
  expect(said).toEqual(['9', '9 (6)', '6', '9', '9 (6)', '9', '9 (4)', '9']);
});

// 23, Kindling: who was to fall stood as smoke over its candles before the blow had come.
it('a skull stays on who will die until the fall, and what is brought elsewhere is not there before that', async () => {
  const there = board({ you: { hand: ['rock'], units: ['imp'] } }, { units: [] }), falls = { source: 'bolt', targets: ['imp'] };
  Object.assign(server, {
    preview: { ok: true, sure: true, board: there },
    moved: page([step(1, there, { ...falls, beats: beats({ kind: 'flash', ...falls }, { kind: 'strike', ...falls, set: { 'foe.units': [], 'you.units': ['imp'] } }) })], [END]),
  });
  await sit();
  pull(el('bolt'), el('imp'));
  await waitFor(() => expect(el('imp').dataset.fate).toBeDefined());
  const wrong: string[] = [], imp = el('imp');
  eachPicture(() => {
    if (imp.isConnected && !imp.querySelector('.t-fate')) wrong.push('no skull');
    if (place('field').querySelector('[data-ghost]')) wrong.push('there too soon');
  });
  letGo();
  await waitFor(() => expect(place('field').querySelector('[data-thing=imp]:not([data-ghost])')).not.toBeNull());
  expect(wrong).toEqual([]);
});

// 24: a board that threw over what a move would do took the table with it.
it('that trips a drawing leaves the board standing, and the move can be made without that picture', async () => {
  const said = vi.spyOn(console, 'error').mockImplementation(() => undefined);
  server.match = { ...page([step(0)]), id: 'trips' }; // what tripped is remembered for its match
  plays({ Board: () => { if (usePlay().preview) throw new Error('trips'); return <Small />; } });
  await sit();
  pull(el('bolt'), el('imp'));
  await waitFor(() => expect(said).toHaveBeenCalled());
  await waitFor(() => expect(can('bolt')).toBe('use'));
  drag(el('bolt'), el('imp'));
  await waitFor(() => expect(made()).toEqual(['hit']));
});

// 24: React drops the whole page over an object drawn as text; the draft's Jadelight Ranger and Pokémon's "Ready" both emptied it.
it('that nobody can know yet reads "?" wherever a board draws it, and the page stands', async () => {
  const unsure = { unsure: true };
  server.preview = { ok: true, sure: false, board: { ...board({ you: { hand: ['bolt'], mana: unsure } }, { life: unsure }) } as unknown as Board };
  plays({ Board: () => <><Small /><b className="mana" title={`${usePlay().preview?.board.you.mana}`}>{usePlay().preview?.board.you.mana as never}</b></> });
  await sit();
  pull(el('bolt'), el('imp'));
  await waitFor(() => expect([document.querySelector('.mana')!.textContent, document.querySelector<HTMLElement>('.mana')!.title]).toEqual(['?', '?']));
  expect(document.querySelector('.foe-life .t-then')).toHaveTextContent('?');
});

// 28, SCP: the guards' thrown-away cards read "6 7" before a break-in: so it was a lie that lay there, for only lies go to that pile.
it('of a pile that may get a card says "?", and of one that surely gets one how many it has then', async () => {
  const pile = (last: object) => ({ ...board({}, { discard: ['orc', last] }) }) as unknown as Board;
  plays({ Board: () => <><Small /><b className="pile"><Stat of="foe.discard" /></b></> });
  server.match = page([step(0, board({}, { discard: ['orc'] }))]);
  for (const [last, reads] of [[{ unsure: true, maybe: true }, '?'], [{ unsure: true }, '2']] as const) {
    server.preview = { ok: true, sure: false, board: pile(last) };
    const { unmount } = await sit();
    pull(el('bolt'), el('imp'));
    await waitFor(() => expect(document.querySelector('.pile .t-then')).toHaveTextContent(reads));
    unmount();
  }
});

// 22, Nine Fires: an answer was given with the big button; "End turn" came up under the still pointer, and the board showed the end of the turn: no mana,
// though all of it was there.
it('of a button that comes up under a still pointer is not shown until the pointer moves on it', async () => {
  server.match = page([step(0)], [move('one', { kind: 'pick', targets: ['imp'] })]);
  server.moved = page([step(1)], [HIT, END]);
  await sit('imp');
  press(el('imp'), 'mouse', 300, 500);
  const pick = await waitFor(() => button('one'));
  await later();
  press(pick, 'mouse', 300, 500);
  const end = await waitFor(() => button('End turn'));
  under(end);
  point('pointerover', end, 300, 500);
  await later();
  expect(looked()).not.toContain('end');
  point('pointermove', end, 310, 506);
  await waitFor(() => expect(looked()).toContain('end'));
  expect(thing('imp')).not.toBeNull();
});
