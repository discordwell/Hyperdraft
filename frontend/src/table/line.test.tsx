/**
 * Between the page and the server: no move is lost, none is made twice, what they do is shown one thing at a time, and nobody waits for ever.
 * Every test names what went wrong, and when (December 2026).
 */
import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { Route } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { table as api } from './api';
import type { Page } from './types';
import {
  beats, board, button, can, CARDS, cleared, drag, eachPicture, el, END, escape, held, HIT, holding, laid, later, letGo, looked, made, move, note, open, page, point, press, pull, ROCK,
  server, sit, step, table, thing,
} from '../test/table';

beforeEach(laid);
afterEach(cleared);
const life = () => document.querySelector('.foe-life .t-now')?.textContent;
const end = () => button(/^End turn/);
const strip = () => document.querySelector('.t-strip-said')?.textContent ?? '';

describe('a move', () => {
  // 22: the line lost a move, and the card hung at the pointer until the next click, wherever it was, played it.
  it('that the line has lost is sent again until it is answered, made once, and no click plays anything in between', async () => {
    await sit();
    server.down = true;
    drag(el('bolt'), el('imp'));
    await screen.findByText(/does not answer/);
    press(el('imp'), 'mouse', 80, 20);
    escape();
    await later(4000);
    expect(new Set(server.lost)).toEqual(new Set(['hit']));
    server.down = false;
    await waitFor(() => expect(thing('imp')).toBeNull(), { timeout: 5000 });
    expect(made()).toEqual(['hit']);
  });

  // 22: the page stood at "is thinking" for ever: the look that had begun while it was our move was over, and none followed it.
  it.each([['look', 'move'], ['move', 'look']])('goes on when the server is back and answers the %s and the %s at once', async (...order) => {
    await sit();
    server.down = true;
    drag(el('bolt'), el('imp'));
    const go: Record<string, () => void> = {};
    Object.assign(server, {
      down: false, moved: page([step(1)], [], { turn: 'foe', moving: 'foe' }),
      holds: new Promise<void>((ready) => { go.move = ready; }), looks: new Promise<void>((ready) => { go.look = ready; }),
    });
    await later(3000);
    server.comes = [page([step(2, board({}, { life: 4 }), { by: 'foe' })])];
    for (const one of order) await act(async () => go[one]());
    await waitFor(() => expect([life(), can('bolt')]).toEqual(['4', 'use']), { timeout: 6000 });
  });

  it('that is refused, or that the server trips over, says why and leaves the turn where it was', async () => {
    await sit();
    for (const [moved, why] of [[page([], undefined, { last: 0, refused: 'Not today' }), 'Not today'], [500, 'That did not work. Try it again.']] as const) {
      server.moved = moved;
      drag(el('bolt'), el('imp'));
      await waitFor(() => expect(note()).toBe(why));
      await waitFor(() => expect(can('bolt')).toBe('use'), { timeout: 4000 });
      await later();
    }
  });
});

// 22: half of the cards tossed quickly at the start of Nine Fires were not tossed. A click made while the last move is under way waits for its turn.
describe('while the last move is on its way', () => {
  const ids = ['bolt', 'rock', 'owl'], hand = board({ you: { hand: ids } });

  it('cards clicked to be marked are all marked, in order, each once, and End turn pressed then ends the turn after them', async () => {
    const toss = (n: number) => page([step(n, hand)], [...ids.map((id) => move(`toss ${id}`, { kind: 'toss', targets: [id] })), END]);
    Object.assign(server, { match: toss(0), moved: (_: string, nth: number) => toss(nth) });
    const back = holding();
    await sit();
    for (const id of ['bolt', 'bolt', 'rock', 'owl', 'rock']) press(el(id));
    press(end());
    for (const n of [1, 2, 3, 4]) {
      expect(made()).toHaveLength(n);
      await back();
      await later(20);
    }
    expect(made()).toEqual(['toss bolt', 'toss rock', 'toss owl', 'end']);
  });

  it('a card clicked is taken up after it, and what is clicked then plays nothing', async () => {
    const back = holding();
    server.match = page([step(0)], [HIT, move('throw', { source: 'rock', targets: ['imp'] }), END]);
    server.moved = page([step(1)], [move('throw', { source: 'rock', targets: ['imp'] }), END]);
    await sit();
    for (const id of ['bolt', 'imp', 'rock', 'imp']) press(el(id));
    await back();
    await waitFor(() => expect(held('rock')).toBe('click'));
    expect(made()).toEqual(['hit']);
  });

  it.each([
    ['let go before the answer is not played, and that is said', true, null, ['hit'], 'Your last move is not over yet'],
    ['still held then comes along', false, null, ['hit', 'throw'], undefined],
    ['still held then says why, should it be too dear by now', false, 'Costs 3, you have 0', ['hit'], 'Costs 3, you have 0'],
  ])('a card pulled and %s', async (_, early, dear, moves, says) => {
    const back = holding(), rock = (why_not: string | null) => move('throw', { source: 'rock', targets: ['imp'], why_not });
    server.match = page([step(0)], [HIT, rock(null), END]);
    server.moved = page([step(1)], [rock(dear), END]);
    await sit();
    drag(el('bolt'), el('imp'));
    pull(el('rock'), el('imp'));
    if (early) letGo();
    await back();
    await later(100);
    expect(note()).toBe(says);
    if (!early) letGo();
    await back();
    expect(made()).toEqual(moves);
  });

  // 28, Magic: a land let go on the table still lay unseen over the next card of the hand. That one was pressed, and the land's own ability was paid for.
  it('a card let go on the board no longer lies in the hand, where the next one is pressed', async () => {
    const back = holding();
    server.match = page([step(0)], [ROCK, END]);
    await sit('rock');
    pull(el('rock'), table());
    expect(el('rock')).toBeVisible(); // it is still on the way, and can go back to its place
    letGo();
    await waitFor(() => expect(made()).toEqual(['rock']));
    expect(el('rock')).not.toBeVisible();
    await back();
  });
});

describe('what is still being shown', () => {
  const blows = (n: number, lasts: number) => step(1, board({ you: { hand: ['rock'] } }), { source: 'bolt', targets: ['imp'], beats: beats(...Array.from({ length: n }, () => ({ kind: 'strike', source: 'bolt', targets: ['imp'], lasts }))) });
  const watching = () => waitFor(() => expect(document.querySelector('.t-play')).toHaveAttribute('data-watching'));

  // 22: only "Next" stood there while one's own blow was shown: pressing where "End turn" stands skipped the blow, and the turn went on. 23, Finance: two quick
  // drags were lost while it still told what the first had done.
  it('of your own move holds up neither the end of the turn nor the next card', async () => {
    Object.assign(server, { moved: (_: string, nth: number) => (nth === 1 ? page([blows(6, 9)], [move('throw', { source: 'rock', targets: ['imp'] }), END]) : page([{ ...blows(6, 9), n: 2 }], [END])) });
    await sit();
    drag(el('bolt'), el('imp'));
    await watching();
    drag(el('rock'), el('imp'));
    await waitFor(() => expect(made()).toEqual(['hit', 'throw']));
    await watching();
    await later();
    expect(screen.queryByRole('button', { name: 'Next' })).toBeNull();
    press(end());
    await waitFor(() => expect(made()).toEqual(['hit', 'throw', 'end']));
  });

  // 29, two pairs of eyes: "End turn" was "Next" for a quarter of a second while their monster answered an attack; the press meant to end the turn fell there, and it did not end.
  it('of theirs in the middle of your turn leaves "End turn" where it is, unlit, and a press on it has its turn when that is over', async () => {
    server.match = page([step(0, board({ active: 'you' }))]);
    const rises = { ...board({ active: 'you', cards: { ...CARDS, ogre: { name: 'Ogre', text: 'Whoever felled the first of them meets the second, and that one is not to be moved.' } } }, { units: ['orc', 'ogre'] }) };
    server.moved = (_: string, nth: number) => (nth === 1 ? page([step(1, board({ active: 'you' }, { units: ['orc'] }), { source: 'bolt', targets: ['imp'] }), step(2, rises, { by: 'foe', source: 'ogre' })], [END]) : page([], [END]));
    await sit();
    drag(el('bolt'), el('imp'));
    await waitFor(() => expect(document.querySelector('.t-announce-card')).toBeTruthy(), { timeout: 4000 });
    expect([end().textContent, screen.queryByRole('button', { name: 'Next' }), !!end().closest('[data-amid]')]).toEqual(['End turn', null, true]);
    // Nor is it shown under a mouse what the end of the turn would lead to: their monster stood in its place while its card was still held up (Yu-Gi-Oh!, 2026-12-29).
    point('pointermove', end(), 700, 500);
    await later(120);
    expect([!!document.querySelector('.t-announce-card'), looked().includes('end')]).toEqual([true, false]);
    press(end());
    expect(made()).toEqual(['hit']);
    await waitFor(() => expect(made()).toEqual(['hit', 'end']), { timeout: 4000 });
  });

  // BRIEF.md: the other side's moves are shown one at a time, and then it is your turn.
  it('of theirs comes one after another, your turn last, and what arrives meanwhile holds nothing up', async () => {
    server.match = page([step(0)], [], { turn: 'foe', moving: 'foe' });
    const all = ['imp', 'orc', 'cub', 'owl'], there = (n: number) => board({}, { units: all.slice(0, n) });
    server.comes = [2, 3, 4].map((n) => page([step(n - 1, there(n), { by: 'foe' })], undefined, n < 4 ? { turn: 'foe', moving: 'foe', moves: [] } : {}));
    open();
    await waitFor(() => expect(thing('imp')).not.toBeNull());
    const seen: string[] = [];
    eachPicture(() => { const is = `${all.filter(thing).length} ${can('bolt') ?? 'theirs'}`; if (seen.at(-1) !== is) seen.push(is); });
    await waitFor(() => expect(can('bolt')).toBe('use'), { timeout: 20_000 });
    expect(seen).toEqual(['1 theirs', '2 theirs', '3 theirs', '4 use']);
  });

  // 22: every match held every card up as new, and that was a third of the longest wait in every game. 29: a card met once was up for half a second ever after, and sixteen words went by unread.
  it('a card of theirs has the time of its words in the first three matches it is met in, and is up for less from the fourth on', async () => {
    const up = async (id: string, text = 'Whoever falls to it comes back, and costs one more the next time.') => {
      server.match = page([step(0)], [], { id, turn: 'foe', moving: 'foe' });
      server.comes = [page([step(1, board({ cards: { ...CARDS, ogre: { name: 'Ogre', text } } }, { units: ['imp', 'ogre'] }), { by: 'foe', source: 'ogre' })], undefined, { id })];
      const { unmount } = open(`/play/${id}`), card = () => document.querySelector('.t-announce-card');
      await waitFor(() => expect(card()).toBeTruthy(), { timeout: 4000 });
      const from = performance.now();
      await waitFor(() => expect(card()).toBeNull(), { timeout: 6000 });
      unmount();
      return performance.now() - from;
    };
    const [first, second, third, fourth, changed] = [await up('m1'), await up('m2'), await up('m3'), await up('m4'), await up('m5', 'Whoever falls to it stays where it is, and costs two more the next time.')];
    expect(Math.min(second, third, changed)).toBeGreaterThan(first * 0.85);
    expect(fourth).toBeLessThan(first * 0.7);
  }, 30_000);

  // 29, Depths: whoever has read their card goes on, by "Next" or by a press on the card itself, and need not wait for the rest of its three seconds.
  it.each(['Next', 'the card'])('a card of theirs that is held up to be read goes at a press on %s, and what it does happens', async (where) => {
    server.match = page([step(0)], [], { turn: 'foe', moving: 'foe' });
    server.comes = [page([step(1, board({ cards: { ...CARDS, ogre: { name: 'Ogre', text: Array(40).fill('word').join(' ') } } }, { units: ['imp', 'ogre'] }), { by: 'foe', source: 'ogre' })])];
    open();
    const card = () => document.querySelector('.t-announce-card');
    await waitFor(() => expect(card()).toBeTruthy(), { timeout: 4000 });
    press(where === 'Next' ? button('Next') : card()!);
    await later(60);
    expect([card(), can('bolt')]).toEqual([null, 'use']);
  });
});

// 24, Depths: while they thought about each shot of a Drone all lamps went out, the button said "Thinking" and then "Next", and a press was lost.
describe('while they answer what you did in your own turn', () => {
  const own = (foe: object = {}) => board({ active: 'you' }, foe);
  beforeEach(() => {
    server.match = page([step(0, own())], [HIT, move('throw', { source: 'rock', targets: ['imp'] }), END]);
    server.moved = (_, nth) => (nth === 1 ? page([step(1, own(), { source: 'bolt', targets: ['imp'] })], [], { turn: 'foe', moving: 'foe' }) : page([step(3)], []));
  });

  it('your turn stands there as it was, and what is pressed has its turn afterwards', async () => {
    await sit();
    drag(el('bolt'), el('imp'));
    await later(120);
    expect([can('rock'), strip().includes('thinking'), document.querySelector('.t-play')!.hasAttribute('data-watching')]).toEqual(['use', false, false]);
    await later(300);
    press(end());
    expect(made()).toEqual(['hit']);
    server.comes = [page([step(2, own({ units: [] }), { by: 'foe', kind: 'let', targets: ['imp'] })], [END])];
    await waitFor(() => expect(made()).toEqual(['hit', 'end']));
  });

  it('a card pulled onto somebody and let go is played there afterwards', async () => {
    await sit();
    drag(el('bolt'), el('imp'));
    await later(300);
    pull(el('rock'), el('imp'));
    letGo();
    expect([made(), note()]).toEqual([['hit'], 'It is played after this']);
    server.comes = [page([step(2, own(), { by: 'foe', kind: 'let', targets: ['imp'] })], [move('throw', { source: 'rock', targets: ['imp'] }), END])];
    await waitFor(() => expect(made()).toEqual(['hit', 'throw']));
  });

  it('it is theirs once they have thought for a while', async () => {
    await sit();
    drag(el('bolt'), el('imp'));
    await later(2000);
    expect([can('rock'), document.querySelector('.t-play')!.hasAttribute('data-watching')]).toEqual([undefined, true]);
  });
});

describe('a match', () => {
  const updated = step(1, board(), { by: null, kind: 'still', label: 'The game was updated' });

  // 22: a deploy that changed the cards adds a step to a match whose page waits for nothing, since it is your move.
  it('that has moved on under a page that waits for nothing is caught up with, and what has changed is said', async () => {
    server.preview = () => (server.told.last ? { ok: true, sure: true, board: board() } : { ok: false, reason: 'late' });
    server.comes = [page([updated])];
    await sit();
    pull(el('bolt'), el('imp'));
    await waitFor(() => expect(strip()).toBe('The game was updated. Your turn'));
  });

  it('come back to stands as it was, with your turn, and an old answer never comes over a newer board', async () => {
    server.match = page([step(0), step(1), step(2, board({}, { life: 5 }), { by: 'foe' })]);
    server.moved = page([], undefined, { last: 0 });
    open();
    await waitFor(() => expect([life(), can('bolt')]).toEqual(['5', 'use']));
    drag(el('bolt'), el('imp'));
    await later();
    expect(life()).toBe('5');
  });

  // The owner, 22: a match should survive a deploy. One that cannot is dealt again, the match of a draft by its run.
  it.each<[string, object]>([['/play/m2', { ...page([step(0)]), id: 'm2' }], ['/draft/small/run/r1', { game: 'small', run: 'r1' }]])('that cannot go on under the new rules is dealt again with the same decks: %s', async (path, again) => {
    Object.assign(server, { match: 410, again });
    open('/play/m1', <Route path={path} element={<p>dealt again</p>} />);
    await screen.findByRole('button', { name: 'Deal the same decks again' });
    await later();
    fireEvent.click(button('Deal the same decks again'));
    expect(await screen.findByText('dealt again')).toBeInTheDocument();
  });

  it('that is gone says so', async () => {
    server.match = 404;
    open();
    expect(await screen.findByText('This match is over and gone.')).toBeInTheDocument();
  });

  // Whoever was only given the link calls nobody to somebody else's match.
  it('gives the message with the code again to the browser that opened it, and to no other', async () => {
    const guest = (code: string | null, name: string | null): Partial<Page> => ({ guest: { side: 'foe', code, name, here: false, said: null } });
    server.match = page([step(0)], [], { turn: 'foe', moving: 'foe', ...guest(null, 'Claude') });
    const { unmount } = open();
    await screen.findByText(/Claude has gone quiet/);
    expect(screen.queryByRole('button', { name: 'Call it back' })).toBeNull();
    unmount();
    server.opened = page([step(0)], [], guest('BCDF-2345', null));
    server.comes = [page([step(1)], [], { turn: 'foe', moving: 'foe', ...guest(null, 'Claude') })];
    await api.open({ game: 'small' });
    open();
    await screen.findByRole('button', { name: 'Call it back' });
    await later();
    fireEvent.click(button('Call it back'));
    expect(await screen.findByRole('dialog', { name: /Call Claude back/ })).toHaveTextContent('BCDF-2345');
  });
});
