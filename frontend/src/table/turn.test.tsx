/**
 * Nobody is stuck, and whose turn it is, how it ended and what happened is said once and rightly. Every test names what went wrong, and when
 * (December 2026).
 */
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { useLayoutEffect, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import * as audio from './audio';
import { MoveButton, usePlay } from './kit';
import { leftMatches } from './memory';
import { countMatch, recordOf } from './record';
import type { Board, Move, Page } from './types';
import { beats, board, button, can, CARDS, cleared, drag, eachPicture, el, END, HIT, laid, later, made, move, open, page, plays, press, server, sit, Small, step, thing, told } from '../test/table';

beforeEach(laid);
afterEach(cleared);
const over = (won: boolean, cause: string): Partial<Page> => ({ turn: null, moves: [], over: { won, cause, turns: 9 } });
const asked = () => screen.queryByRole('dialog', { name: 'Choose one' });
const strip = () => document.querySelector('.t-strip-said')?.textContent ?? '';

describe('nobody is stuck', () => {
  it('a move that the board has nothing for is offered by the frame', async () => {
    server.match = page([step(0)], [HIT, END, move('Say yes', { kind: 'choice' }), move('Say no', { kind: 'choice' })]);
    await sit();
    fireEvent.click(await screen.findByText('Say yes', undefined, { timeout: 3000 }));
    await waitFor(() => expect(made()).toEqual(['Say yes']));
  });

  // 22: the cards to put back stood before you, and the frame asked for one of them in a panel of its own as well.
  // 22, Magic: it lay over the hand at every attack, with "End turn" in it, and "End turn" beside it.
  // 23, SCP: a stolen monster is put into a cell: the cell stands there and the monster does not, and twelve buttons lay over the hand all turn.
  it.each<[string, Move[], () => JSX.Element | null]>([
    ['of a board that measures itself first', [HIT, move('toss', { kind: 'toss', targets: ['rock'] }), END], () => {
      const [ready, setReady] = useState(false);
      useLayoutEffect(() => setReady(true), []);
      return ready ? <Small /> : null;
    }],
    ['whose button has gone from the corner to the board', [HIT, move('strike', { kind: 'strike' }), END], () => <><Small /><MoveButton move={usePlay().table.moves.at(-1) ?? END}>Not yet</MoveButton></>],
    ['whose place stands there', [HIT, move('put', { source: 'bolt', placement: 'kiln', targets: ['stolen'] }), END], Small],
  ])('but not a move %s', async (_, moves, Board) => {
    plays({ Board, endMove: (all: Move[]) => all.find((m) => m.kind === 'strike') ?? all.find((m) => m.kind === 'end_turn') });
    server.match = page([step(0)], moves);
    open();
    const seen: boolean[] = [];
    eachPicture(() => seen.push(asked() !== null));
    await waitFor(() => expect(can('bolt')).toBeDefined());
    await later(1200);
    expect(seen).not.toContain(true);
    expect(screen.getAllByRole('button', { name: /Undo/ })).toHaveLength(1);
  });
});

describe('your turn', () => {
  /** Every plate that has stood over the table, in full or for a breath. */
  function plates() {
    const seen = new Map<Element, string>();
    eachPicture(() => document.querySelectorAll<HTMLElement>('.t-banner').forEach((at) => seen.set(at, `${at.textContent}${at.dataset.brief === undefined ? '' : ', a breath'}`)));
    return () => [...seen.values()];
  }

  // 29: "Your turn" came down on the card one had just answered with at the end of theirs, two seconds before the table was one's own (Yu-Gi-Oh!, a stranger's third look).
  it('is called out as the turn goes over in the middle of what is told, and not before the deed that ended theirs', async () => {
    plays(told);
    server.match = page([step(0, board({ active: 'foe' }))], [HIT], { ask: 'respond' });
    const mine = board({ active: 'you', turn: 4 }, { units: [] });
    server.moved = page([step(1, mine, { source: 'bolt', targets: ['imp'], beats: beats({ kind: 'strike', targets: ['imp'], lasts: 2, set: { 'foe.units': [] } }, { kind: 'turn_begins', lasts: 1, set: { active: 'you', turn: 4 } }) })], [END]);
    await sit();
    const seen: string[] = [];
    eachPicture(() => { const is = `${thing('imp') ? 'he stands' : 'he is gone'}, ${document.querySelector('.t-banner')?.textContent ?? 'nobody is called'}`; if (seen.at(-1) !== is) seen.push(is); });
    drag(el('bolt'), el('imp'));
    await waitFor(() => expect(seen.at(-1)).toBe('he is gone, Your turn'), { timeout: 4000 });
    expect(seen).toEqual(['he stands, nobody is called', 'he is gone, nobody is called', 'he is gone, Your turn']);
  });

  // 29: when they began there was neither a sign nor a sound of it, and the first card was already coming down.
  it.each([[true, ['Their turn']], [undefined, []]] as const)('of whoever begins is called out where the game says so (%s)', async (callsFirst, plated) => {
    plays({ callsFirst } as object);
    server.match = page([step(0, board({ active: 'foe' }))], [], { turn: 'foe', moving: 'foe' });
    open();
    const seen = plates();
    await waitFor(() => expect(thing('imp')).not.toBeNull());
    await later(900);
    expect(seen()).toEqual(plated);
  });

  // 29, Minecraft and Yu-Gi-Oh!: the big button looked the same with everything left to do and with nothing.
  it.each([['something', [HIT, END], false], ['nothing', [{ ...HIT, why_not: 'It is tired' }, END], true]] as const)('with %s left to do the big button says so by its look', async (_, moves, spent) => {
    server.match = page([step(0)], [...moves]);
    await sit();
    await waitFor(() => expect(document.querySelector('.t-controls')!.hasAttribute('data-ends')).toBe(true));
    expect(document.querySelector('.t-controls')!.hasAttribute('data-spent')).toBe(spent);
  });

  // 23: closing the book in the middle of your turn called it out a second time. 24: "Your turn" stood a whole second over the middle of the table in every turn;
  // and where nothing moved any more it was sometimes not called out at all.
  it('is called out once each time, in full twice, and from the third on in a breath', async () => {
    server.match = page([step(0, board({ turn: 1 }))]);
    server.moved = (_, nth) => page([step(nth, board({ turn: nth + 1 }))]);
    open();
    const all = plates();
    await waitFor(() => expect(can('bolt')).toBeDefined());
    await later(3000);
    fireEvent.click(button('Menu'));
    fireEvent.click(screen.getByText('How it plays'));
    for (let next = screen.queryByText(/^(Next|Play)$/); next; next = screen.queryByText(/^(Next|Play)$/)) fireEvent.click(next);
    await later(3000);
    expect(all()).toEqual(['Your turn']);
    for (let i = 0; i < 2; i++) {
      press(button('End turn'));
      await later(3000);
    }
    expect(all()).toEqual(['Your turn', 'Your turn', 'Your turn, a breath']);
  });

  // 29, Magic and the draft: the button was gold and the card drawn half a second before the sign and its sound.
  it('is called out before the card of it is drawn and the button is yours', async () => {
    const mine = { active: 'you', you: { hand: ['bolt'] } }, theirs = { active: 'foe', turn: 4, you: { hand: ['bolt'] } };
    server.match = page([step(0, board(mine))], [END]);
    server.moved = page([step(1, board(theirs), { by: 'foe', kind: 'turn' }), step(2, board({ ...theirs, foe: { life: 9, units: ['imp', 'imp2'] } }), { by: 'foe', source: 'imp' }), step(3, board({ ...mine, turn: 5, you: { hand: ['bolt', 'rock'] } }), { kind: 'turn' })], [END]);
    open();
    await waitFor(() => expect(button('End turn')).toBeDefined());
    await later(2500);
    const seen: string[] = [];
    eachPicture(() => {
      const is = [document.querySelector('.t-banner')?.textContent === 'Your turn' && 'sign', thing('rock') && 'card', screen.queryByRole('button', { name: 'End turn' }) && 'button'].filter(Boolean).join(' ');
      if (seen.at(-1) !== is) seen.push(is);
    });
    press(button('End turn'));
    await waitFor(() => expect(seen.at(-1)).toContain('card'), { timeout: 8000 });
    expect(seen.slice(seen.indexOf('sign'), -1).every((is) => is === 'sign')).toBe(true);
    expect(seen).toContain('sign');
  });

  // 22, Kindling: asked something in their half of the turn, one's own half was then not called out.
  it('is called out also when you had to answer in it before', async () => {
    plays({ banner: (b: Board) => (b.you.asked ? null : 'Now you') });
    server.match = page([step(0, board({ you: { hand: ['bolt', 'rock'], asked: true } }))]);
    server.moved = page([step(1)]);
    await sit();
    const all = plates();
    press(button('End turn'));
    await later(1000);
    expect(all()).toEqual(['Now you']);
  });

  // 29, Pokémon: whom to send in is asked at the end of their turn, and "Your turn" stood over the question and came again a moment later.
  it('is not called out while you only answer in theirs', async () => {
    server.match = page([step(0, board({ turn: 4, active: 'foe' }))], ['bolt', 'rock'].map((id) => move(`send ${id}`, { kind: 'pick', targets: [id] })), { ask: 'choice' });
    server.moved = page([step(1, board({ turn: 5, active: 'you' }))]);
    open();
    const all = plates();
    await waitFor(() => expect(can('bolt')).toBe('spot'));
    await later(2000);
    expect(all()).toEqual([]);
    press(thing('bolt')!);
    await later(500);
    press(thing('bolt')!);
    await waitFor(() => expect(made()).toEqual(['send bolt']));
    await later(1500);
    expect(all()).toEqual(['Your turn']);
  });

  // 25, Clankers: its sign, dial and light say whose turn it is, and the words lay over the prices in the yard.
  it('is only heard where the table says it itself', async () => {
    plays({ banner: () => '' });
    const said = vi.spyOn(audio, 'say');
    server.match = page([step(0, board({ turn: 1 })), step(1, board({ turn: 2 }))]);
    await sit();
    await later(3000);
    expect([said.mock.calls.map(([voice]) => voice).includes('turn'), document.querySelector('.t-banner')]).toEqual([true, null]);
  });

  // 24: Kindling's strip said "Their turn ends" over "Who comes to the front?".
  it('is said in the strip when the first hand has been dealt, and a choice in their turn as yours', async () => {
    vi.stubGlobal('innerWidth', 1024);
    HTMLElement.prototype.animate = (() => ({ finish() {}, cancel() {}, finished: Promise.resolve() })) as unknown as typeof HTMLElement.prototype.animate; // a browser that deals
    try {
      const { unmount } = open();
      await waitFor(() => expect(thing('bolt')).not.toBeNull());
      expect(strip()).not.toContain('Your turn');
      await waitFor(() => expect(strip()).toContain('Your turn'), { timeout: 5000 });
      unmount();
    } finally {
      delete (HTMLElement.prototype as Partial<HTMLElement>).animate;
    }
    server.match = page([step(0, board({ active: 'foe' }))], ['bolt', 'rock'].map((id) => move(`take ${id}`, { kind: 'pick', targets: [id] })), { ask: 'choice' });
    open();
    await waitFor(() => expect(strip()).toBe('Your choice'));
  });
});

// 29, Minecraft: the first hand stood in the middle to be read, "End turn" was lit beside it, and one press on it ended the first turn (four tries of four, at a desk and on a phone).
describe('while a first hand is there to be looked at', () => {
  const big = () => document.querySelector<HTMLElement>('.t-controls .t-end');
  const presses = () => { const b = big()!; fireEvent.pointerDown(b, { clientX: 5, clientY: 5 }); fireEvent.pointerUp(b, { clientX: 5, clientY: 5 }); fireEvent.click(b, { detail: 1, clientX: 5, clientY: 5 }); };
  beforeEach(() => {
    HTMLElement.prototype.animate = (() => ({ currentTime: 0, finish() {}, cancel() {}, finished: Promise.resolve() })) as unknown as typeof HTMLElement.prototype.animate;
    vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockReturnValue(new DOMRect(100, 500, 80, 100));
    plays({ looksAtHand: true, opening: 1000 });
  });
  afterEach(() => { delete (HTMLElement.prototype as Partial<HTMLElement>).animate; });
  const begins = async (more: Partial<Page>, moves?: Move[]) => {
    server.match = page([step(0)], moves, more);
    open();
    await waitFor(() => expect(big()).not.toBeNull());
  };

  it('the big button only lays it down, from the first moment on, and the next press at once does not end the turn', async () => {
    await begins({});
    expect(big()).toHaveTextContent('Begin'); // it has not come out of the deck yet
    await later(1700);
    expect([big()!.textContent, document.querySelector('.t-play[data-looks]')]).toEqual(['Begin', expect.anything()]);
    presses();
    expect(document.querySelector('.t-play[data-looks]')).toBeNull();
    presses(); // on its way down
    await waitFor(() => expect(big()).toHaveTextContent('End turn'));
    presses();
    await later(100);
    expect(made()).toEqual([]);
    await later(2500);
    presses();
    await waitFor(() => expect(made()).toEqual(['end']));
  });

  // 29, Minecraft: it went down by itself after 6 s, with eighty words unread, and they played at once.
  it('it lies there until somebody presses; of cards one has had there before it goes down by itself, and a press meant for "Begin" then does not end the turn', async () => {
    await begins({});
    await later(60_000);
    expect(big()).toHaveTextContent('Begin');
    presses();
    await waitFor(() => expect(big()).toHaveTextContent('End turn'));
    cleanup();
    await begins({});
    await waitFor(() => expect(big()).toHaveTextContent('End turn'), { timeout: 4000 });
    presses();
    await later(100);
    expect(made()).toEqual([]);
  });

  it('it is the same when they begin, and a key lays it down as a press does', async () => {
    await begins({ turn: 'foe', ask: null, moving: 'foe' }, []);
    await later(1700);
    expect(big()).toHaveTextContent('Begin');
    fireEvent.keyDown(document.body, { key: 'Enter' });
    expect(document.querySelector('.t-play[data-looks]')).toBeNull();
    await waitFor(() => expect(big()?.textContent).not.toBe('Begin'));
    expect(made()).toEqual([]);
  });
});

describe('what happened', () => {
  const log = async () => {
    fireEvent.click(await screen.findByRole('button', { name: 'What happened' }));
    return within(await screen.findByRole('dialog', { name: 'What happened' }));
  };

  it('is told with what sprang and who fell inside a move', async () => {
    const jaws = { ...CARDS, jaws: { name: 'Jaws' } }, inside = beats({ kind: 'trap', source: 'jaws', by: 'foe', says: 'springs the trap Jaws' }, { kind: 'hit', set: { 'imp.health': 1 } });
    server.match = page([step(0), step(1, board({ cards: jaws }, { units: [] }), { beats: inside }), step(2, board(), { by: null, kind: 'over', label: 'x' })], [], over(true, 'conceded'));
    open();
    const lines = (await log()).getAllByRole('listitem').map((l) => l.textContent);
    expect(lines).toEqual(expect.arrayContaining(['Beta springs the trap Jaws', expect.stringMatching(/Imp.*2.*1/), 'Gone: Imp']));
  });

  // 29, Nine Fires: Beetle Keeper died, then what it does as it dies came, and nothing said that it was gone.
  it('says who fell also when more came after that inside the move', async () => {
    const inside = beats({ kind: 'hit', says: null, set: { 'foe.units': [] } }, { kind: 'last', by: 'you', says: 'draws a card' });
    server.match = page([step(0), step(1, board({}, { units: [] }), { beats: inside }), step(2, board(), { by: null, kind: 'over', label: 'x' })], [], over(true, 'conceded'));
    open();
    expect((await log()).getAllByRole('listitem').map((l) => l.textContent)).toContain('Gone: Imp');
  });

  // 23: after every Undo, and in Magic, where the last step is often one that says nothing, it opened at its very beginning.
  it('opens at the last thing told, though the step after it says nothing or takes something back', async () => {
    plays({ tell: (s: { kind: string; label: string }) => (s.kind === 'quiet' ? '' : s.label) });
    server.match = page([step(0), step(1, board(), { label: 'waits' }), step(2, board(), { label: 'hurries' }), step(3, board(), { kind: 'undo', undoes: 2, label: 'takes it back' }), step(4, board(), { kind: 'quiet' })]);
    await sit();
    const lines = (await log()).getAllByRole('button').filter((b) => b.dataset.kind);
    expect([lines.at(-1)!.textContent, lines.at(-1)!.getAttribute('aria-current')]).toEqual(['You wait', 'step']);
  });

  // 22: won by 11 to the face, and the last page told of the creature that was blocked beside it.
  it('at the end is the blow that won, not the one that fell last', async () => {
    const all = beats({ kind: 'blow', says: 'Ant hits them for 9', set: { 'foe.life': 0 } }, { kind: 'blow', says: 'Bee hits Imp for 1', set: { 'imp.health': 1 } });
    server.match = page([step(0), step(1, board({}, { life: 0 }), { kind: 'fight', beats: all }), step(2, board({}, { life: 0 }), { by: null, kind: 'over', label: 'life' })], [], over(true, 'life'));
    open();
    const told = await screen.findByRole('dialog', { name: 'The match is over' }, { timeout: 5000 });
    expect(told).toHaveTextContent('Ant hits them for 9');
    expect(told).not.toHaveTextContent('Bee');
  });

  // 22, the owner: a record on every door. A match given up counts as lost.
  it('counts in your record, also when you give up, and is left standing no more', async () => {
    countMatch({ ...page([step(1)], [], over(true, 'life')), id: 'earlier' });
    await sit();
    expect(leftMatches().small.id).toBe('m1');
    server.moved = page([step(1, board(), { by: null, kind: 'over', label: 'conceded' })], [], over(false, 'conceded'));
    for (const name of ['Menu', 'Give up', 'Yes, give up']) fireEvent.click(button(name));
    expect(await screen.findByLabelText('On Hard: 1 won, 1 lost.', undefined, { timeout: 5000 })).toBeInTheDocument();
    expect(recordOf('small').matches.hard).toMatchObject({ played: 2, won: 1, lost: 1 });
    expect(leftMatches()).toEqual({});
  });
});
