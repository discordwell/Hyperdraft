/** A match played through the page: a small game, a server that answers from a list, and a pointer. */
import { act, fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { Profiler, useEffect, useLayoutEffect, useState } from 'react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Beat, Board, Move, Page, Preview, Step } from './types';
import * as audio from './audio';
import { table as server } from './api';
import MatchPage from './Match';
import { defineGame, loadGame } from './module';
import { markIntro } from './memory';
import { countMatch, recordOf } from './record';
import { Controls, Hand, MoveButton, Place, Stat, Thing, newView, usePlay } from './kit';

vi.mock('./module', async (real) => ({ ...(await real<object>()), loadGame: vi.fn() }));

function Small() {
  const { zone } = usePlay();
  return (
    <div>
      {zone('foe.units').map((u) => <Thing key={u.id} id={u.id}><Stat of={`${u.id}.health`} /></Thing>)}
      <Stat of="foe.life" className="foe-life" />
      <Place name="field" theirs="den" label="Your field">{zone('you.units').map((u) => <Thing key={u.id} id={u.id} ghost={u.ghost} />)}</Place>
      <Place theirs="field" label="Their field" />
      <Hand />
      <Place name="fire" exact />
      <Place name="kiln" exact asks />
      <Place name="tray" exact meant />
      <Controls />
    </div>
  );
}
const small = defineGame({
  id: 'small', name: 'Small', line: '', theme: {}, Board: Small, Face: ({ card }) => <i>{card?.name}</i>, yesWord: (move) => move.label,
  intro: [{ title: '1', text: '', picture: null }, { title: '2', text: '', picture: null }],
});

const board = (more: object = {}, foe: object = {}): Board => ({
  turn: 3, you: { hand: ['bolt', 'rock'] }, foe: { life: 9, units: ['imp'], ...foe },
  cards: { bolt: { name: 'Bolt' }, rock: { name: 'Rock' }, imp: { name: 'Imp', health: 2 } }, ...more,
});
const move = (id: string, more: Partial<Move>): Move => ({
  id, label: id, kind: 'play', source: null, targets: [], modes: [], placement: null, x: null, why_not: null, chance: false, attackers: [], blocks: [], ...more,
});
const MOVES = [
  move('bolt-imp', { source: 'bolt', targets: ['imp'] }), move('rock', { source: 'rock', why_not: 'Needs 3 mana' }), move('end', { kind: 'end_turn' }),
];
const step = (n: number, b: Board, more: Partial<Step> = {}): Step => ({
  n, by: n ? 'you' : null, kind: n ? 'play' : 'deal', label: `step ${n}`, source: null, targets: [], placement: null, board: b, beats: [], undoes: null, ...more,
});
const page = (steps: Step[], more: Partial<Page> = {}): Page => ({
  id: 'm1', game: 'small', level: 'hard', decks: { you: { id: 'a', name: 'Alpha' }, foe: { id: 'b', name: 'Beta' } }, last: steps[steps.length - 1]?.n ?? 0,
  steps, turn: 'you', ask: 'main', moves: MOVES, undo: { can: false, why: 'Nothing to undo' }, over: null, watch: false, moving: 'you', guest: null, ...more,
});

let sent: { path: string; body: { move?: string } }[];
let first: Page | number;
let preview: Preview;
let moved: Page;
let again: object;
beforeEach(() => {
  localStorage.clear();
  vi.mocked(loadGame).mockResolvedValue(small);
  markIntro('small');
  sent = [];
  first = page([step(0, board())]);
  preview = { ok: true, sure: true, board: board({}, { units: [] }) };
  moved = page([step(1, board({}, { units: [] }))], { moves: [MOVES[2]] });
  again = { ...page([step(0, board())]), id: 'm2' };
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    const path = url.replace(/^\/api\/table/, '').replace(/\?.*/, '');
    if (init?.method !== 'POST') return typeof first === 'number' ? new Response(JSON.stringify({ detail: 'This match is over and gone.' }), { status: first }) : new Response(JSON.stringify(first));
    sent.push({ path, body: JSON.parse(init.body as string) });
    return new Response(JSON.stringify(path.endsWith('/preview') ? preview : path.endsWith('/again') ? again : moved));
  });
});
afterEach(() => vi.unstubAllGlobals());
afterEach(() => { Reflect.deleteProperty(document, 'elementsFromPoint'); }); // the page's own test world has none; some tests lend it one

/** Told of every picture there is: this page's MutationObserver goes by a timer, and on a busy machine passes some over. */
let drawn: (() => void) | null = null;
afterEach(() => { drawn = null; });

async function sit(ready = 'Bolt') {
  render(
    <Profiler id="page" onRender={() => drawn?.()}><MemoryRouter initialEntries={['/play/m1']}>
      <Routes><Route path="/play/:matchId" element={<MatchPage />} /><Route path="*" element={<p>elsewhere</p>} /></Routes>
    </MemoryRouter></Profiler>,
  );
  await screen.findByLabelText('Your hand');
  await waitFor(() => expect(screen.getByLabelText(ready).dataset.can).toBe('use'));
}
/** The page asks what lies under a point: here it is whatever the test says. */
const under = (el: Element) => { document.elementFromPoint = () => el; };
const point = (type: string, on: Element | Window, x: number, y: number, pointerType = 'mouse', pointerId = 1) =>
  fireEvent(on, new PointerEvent(type, { bubbles: true, cancelable: true, clientX: x, clientY: y, button: 0, pointerType, pointerId }));
/** A button pressed as a mouse does it: down, up and the click. */
const pushButton = (on: Element, x = 600, y = 500) => {
  point('pointerdown', on, x, y);
  point('pointerup', on, x, y);
  fireEvent.click(on, { detail: 1, clientX: x, clientY: y });
};
const moves = () => sent.filter((s) => s.path.endsWith('/move')).map((s) => s.body.move);

describe('a match in the page', () => {
  // On 2026-12-24 "Banish them both?" had one button, "Neither", and the yes was a touch on a card that did not say so.
  it('a question that one card says yes to has a button for yes beside the one for no; with two cards, or in a turn, it has none', async () => {
    const no = move('no', { kind: 'pick', label: 'Neither' }), yes = move('yes', { kind: 'pick', label: 'Banish both', targets: ['imp'] }), two = move('two', { kind: 'pick', label: 'Bolt', targets: ['bolt'] });
    const shown = async (more: Partial<Page>) => {
      first = page([step(0, board())], more);
      const { unmount } = render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
      await screen.findByLabelText('Your hand');
      const at = await waitFor(() => { const on = [...document.querySelectorAll('.t-controls [data-move]')]; expect(on.length).toBeGreaterThan(0); return on; });
      const said = at.map((b) => b.textContent);
      if (said.length > 1) fireEvent.click(at[0]);
      await waitFor(() => expect(moves()).toEqual(said.length > 1 ? ['yes'] : []));
      sent = [];
      unmount();
      return said;
    };
    expect(await shown({ ask: 'choice', moves: [yes, no] })).toEqual(['Banish both', 'Neither']);
    expect(await shown({ ask: 'choice', moves: [yes, two, no] })).toEqual(['Neither']);
    expect(await shown({ ask: 'main', moves: [move('go', { source: 'bolt', targets: ['imp'] }), move('end', { kind: 'end_turn' })] })).toHaveLength(1);
  });

  it('a card dragged over a target shows what it does, and let go there does it', async () => {
    await sit();
    const imp = screen.getByLabelText('Imp');
    under(imp);
    point('pointerdown', screen.getByLabelText('Bolt'), 10, 200);
    point('pointermove', window, 40, 100);
    point('pointermove', window, 50, 20);
    await waitFor(() => expect(imp.dataset.fate).toBe('dies'));
    expect(moves()).toEqual([]);
    point('pointerup', window, 50, 20);
    await waitFor(() => expect(moves()).toEqual(['bolt-imp']));
    await waitFor(() => expect(screen.queryByLabelText('Imp')).toBeNull());
  });

  // A finger that pulled their creature had answered "Let it happen": the pass was told with the creature it was about (the critic, Magic, 2026-12-24).
  it.each(['mouse', 'touch'])('what cannot be pulled answers nothing when it is pulled, nor does a sweep over the open board (%s)', async (by) => {
    first = page([step(0, board())], { ask: 'respond', moves: [...MOVES.slice(0, 2), move('pass', { kind: 'pass', source: 'imp' })] });
    vi.mocked(loadGame).mockResolvedValue({ ...small, atOnce: () => true });
    await sit();
    const imp = screen.getByLabelText('Imp'), field = screen.getByLabelText('Your field');
    expect(imp.dataset.can).toBeUndefined();
    const pull = (from: Element, to: Element) => {
      under(to);
      point('pointerdown', from, 100, 100, by);
      point('pointermove', window, 130, 200, by);
      point('pointermove', window, 140, 300, by);
      point('pointerup', window, 140, 300, by);
    };
    pull(imp, field);
    pull(field.parentElement!, imp);
    await act(async () => { await new Promise((done) => { setTimeout(done, 50); }); });
    expect(moves()).toEqual([]);
    fireEvent.click(screen.getByRole('button', { name: 'pass' }));
    await waitFor(() => expect(moves()).toEqual(['pass']));
  });

  // One press on "Pay 3 life" at 3 life was the end of the match, and nothing takes that back (the critic, Magic, 2026-12-24).
  describe('a move that loses the match for whoever makes it takes a second press', () => {
    const lethal = move('lethal', { kind: 'pick', label: 'Pay 3 life', targets: ['imp'] });
    beforeEach(() => {
      const answer = fetch;
      vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
        if (!url.endsWith('/move') || JSON.parse(init!.body as string).line === undefined) return answer(url, init);
        return new Response(JSON.stringify({ ...(first as Page), steps: [], loses: true }));
      });
    });

    it('a button', async () => {
      first = page([step(0, board())], { ask: 'choice', moves: [lethal, move('no', { kind: 'pick', label: 'Discard a card' })] });
      render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
      const pay = await screen.findByRole('button', { name: 'Pay 3 life' });
      pushButton(pay);
      await screen.findByText('Once more');
      expect(moves()).toEqual([]);
      await act(async () => { await new Promise((done) => { setTimeout(done, 320); }); }); // the second half of a double click is no second press
      pushButton(screen.getByRole('button', { name: /^Pay 3 life/ }));
      await waitFor(() => expect(moves()).toEqual(['lethal']));
    });

    it('a card let go on a target', async () => {
      await sit();
      const drag = () => {
        under(screen.getByLabelText('Imp'));
        point('pointerdown', screen.getByLabelText('Bolt'), 10, 200);
        point('pointermove', window, 40, 100);
        point('pointermove', window, 50, 20);
        point('pointerup', window, 50, 20);
      };
      drag();
      await screen.findByText('Once more');
      expect(moves()).toEqual([]);
      await waitFor(() => expect(screen.getByLabelText('Bolt').dataset.can).toBe('use'));
      drag();
      await waitFor(() => expect(moves()).toEqual(['bolt-imp']));
    });
  });

  // A creature held over the draft's table emptied the page: its strength hung on hidden cards, and the drawing did not know that (the critic, 2026-12-24).
  it('what a move would do may trip a drawing: the board stands again at once, and the move can be made without that picture', async () => {
    first = { ...page([step(0, board())]), id: 'trips' }; // what tripped is remembered for its match
    const said = vi.spyOn(console, 'error').mockImplementation(() => undefined);
    vi.mocked(loadGame).mockResolvedValue({ ...small, Board: function Trips() { const { preview: then } = usePlay(); if (then) throw new Error('trips'); return <Small />; } });
    await sit();
    const drag = async () => {
      under(screen.getByLabelText('Imp'));
      point('pointerdown', screen.getByLabelText('Bolt'), 10, 200);
      point('pointermove', window, 40, 100);
      point('pointermove', window, 50, 20);
      await waitFor(() => expect(sent.some((s) => s.path.endsWith('/preview'))).toBe(true));
      await act(async () => { await new Promise((done) => { setTimeout(done, 300); }); });
    };
    await drag();
    expect(said).toHaveBeenCalled();
    expect(screen.queryByText('The table tripped. Your match is kept.')).toBeNull();
    await waitFor(() => expect(screen.getByLabelText('Bolt').dataset.can).toBe('use'));
    await drag();
    point('pointerup', window, 50, 20);
    await waitFor(() => expect(moves()).toEqual(['bolt-imp']));
    said.mockRestore();
  });

  // The foe's life read 27 while one aimed, 30 again once one let go, and 27 when the blow landed (2026-12-23, Magic, Pokemon, Nine Fires).
  describe('what is foreseen stays foreseen until the blow makes it true', () => {
    /** What the foe's life says from now on, picture by picture: "9", with "(6)" while that is foreseen. */
    const watch = () => {
      const said: string[] = [], look = () => {
        const [now, then] = ['.t-now', '.t-then:not([data-went])'].map((c) => document.querySelector(`.foe-life ${c}`)?.textContent);
        const is = then === undefined ? `${now}` : `${now} (${then})`;
        if (said[said.length - 1] !== is) said.push(is);
      };
      look();
      drawn = look;
      return { said, end: () => { drawn = null; } };
    };
    const hit = (life: number) => board({}, { life }), strike = MOVES[0];
    const slowly = (ms: number) => {
      const answer = fetch;
      vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
        if (url.endsWith('/move')) await new Promise((r) => { setTimeout(r, ms); });
        return answer(url, init);
      });
    };
    const aim = async (then: Board) => {
      preview = { ok: true, sure: true, board: then };
      await sit();
      const seen = watch();
      under(screen.getByLabelText('Imp'));
      point('pointerdown', screen.getByLabelText('Bolt'), 10, 200);
      point('pointermove', window, 40, 100);
      point('pointermove', window, 50, 20);
      await waitFor(() => expect(document.querySelector('.foe-life .t-then')).not.toBeNull());
      return seen;
    };
    const letGo = () => point('pointerup', window, 50, 20);
    const is = (life: string) => waitFor(() => expect(document.querySelector('.foe-life .t-now')?.textContent).toBe(life));

    it('through letting go, a slow answer and the wind-up', async () => {
      moved = page([step(1, hit(6), { kind: 'attack', source: 'bolt', targets: ['imp'] })], { moves: [MOVES[2]] });
      slowly(150);
      const { said, end } = await aim(hit(6));
      letGo();
      await is('6');
      end();
      expect(said.filter((s) => s !== '8' && s !== '7')).toEqual(['9', '9 (6)', '6']);
    });

    it('through two blows in one move, until the first of them: from there each says its own', async () => {
      moved = page([step(1, hit(5), { source: 'bolt', targets: ['imp'], beats: [7, 5].map((left) => ({ kind: 'strike', source: 'bolt', targets: ['imp'], set: { 'foe.life': left } })) })], { moves: [MOVES[2]] });
      const { said, end } = await aim(hit(5));
      letGo();
      await is('5');
      end();
      expect(said.filter((s) => !/^[86]/.test(s))).toEqual(['9', '9 (5)', '7', '5']);
    });

    it('through their answer to a spell, until it does what it was to do', async () => {
      moved = page([step(1, board()), step(2, hit(6), { by: 'foe', kind: 'pass' })], { moves: [MOVES[2]] });
      const { said, end } = await aim(hit(6));
      letGo();
      await is('6');
      end();
      expect(said.filter((s) => s !== '8' && s !== '7')).toEqual(['9', '9 (6)', '6']);
    });

    it('through a blow that ends the match', async () => {
      moved = page([step(1, hit(0), { kind: 'attack', source: 'bolt', targets: ['imp'] }), step(2, hit(0), { by: null, kind: 'over', label: 'life' })], { turn: null, moves: [], over: { won: true, cause: 'life', turns: 9 } });
      const { said, end } = await aim(hit(0));
      letGo();
      await is('0');
      end();
      expect(said.filter((s) => !/^[1-8]$/.test(s))).toEqual(['9', '9 (0)', '0']);
    });

    it('and is not there again when the move is taken back', async () => {
      moved = page([step(1, hit(6), { kind: 'attack', source: 'bolt', targets: ['imp'] })], { moves: [MOVES[2]], undo: { can: true, why: null } });
      const { said, end } = await aim(hit(6));
      letGo();
      await is('6');
      moved = page([step(2, board(), { kind: 'undo', undoes: 1 })]);
      fireEvent.click(await screen.findByText('Undo'));
      await is('9');
      await waitFor(() => expect(screen.getByLabelText('Bolt').dataset.can).toBe('use'));
      end();
      expect(said.filter((s) => s !== '8' && s !== '7')).toEqual(['9', '9 (6)', '6', '9']);
    });

    it('and goes when it comes otherwise, or when the move is refused', async () => {
      moved = page([step(1, board())], { moves: [strike, MOVES[2]] });
      const { said, end } = await aim(hit(6));
      letGo();
      await waitFor(() => expect(document.querySelector('.foe-life .t-then')).toBeNull());
      moved = page([], { last: 1, moves: [strike, MOVES[2]], refused: 'Not now' });
      await waitFor(() => expect(screen.getByLabelText('Bolt').dataset.can).toBe('use'));
      point('pointerdown', screen.getByLabelText('Bolt'), 10, 200);
      point('pointermove', window, 40, 100);
      point('pointermove', window, 50, 20);
      await waitFor(() => expect(document.querySelector('.foe-life .t-then')).not.toBeNull());
      letGo();
      await waitFor(() => expect(moves()).toHaveLength(2));
      await waitFor(() => expect(document.querySelector('.foe-life .t-then')).toBeNull());
      end();
      expect(said).toEqual(['9', '9 (6)', '9', '9 (6)', '9']);
    });

    it('a skull stays on who will die until the fall', async () => {
      const cards = { ...board().cards };
      preview = { ok: true, sure: true, board: board({ cards }, { units: [] }) };
      moved = page([step(1, board({ cards }, { units: [] }), { source: 'bolt', targets: ['imp'], beats: [{ kind: 'flash', source: 'bolt', targets: ['imp'] }, { kind: 'strike', source: 'bolt', targets: ['imp'], set: { 'imp.health': 0 } }] })], { moves: [MOVES[2]] });
      await sit();
      const imp = screen.getByLabelText('Imp'), gone: boolean[] = [];
      under(imp);
      point('pointerdown', screen.getByLabelText('Bolt'), 10, 200);
      point('pointermove', window, 40, 100);
      point('pointermove', window, 50, 20);
      await waitFor(() => expect(imp.dataset.fate).toBe('dies'));
      const by = new MutationObserver(() => { if (screen.queryByLabelText('Imp') && !imp.querySelector('.t-fate')) gone.push(true); });
      by.observe(document.body, { childList: true, subtree: true, attributes: true });
      letGo();
      await waitFor(() => expect(screen.queryByLabelText('Imp')).toBeNull());
      by.disconnect();
      expect(gone).toEqual([]);
    });
  });

  it('what a card can do is looked at as soon as it is held, one move after another, and there when it is pointed at', async () => {
    const two = [move('bolt-imp', { source: 'bolt', targets: ['imp'] }), move('bolt-rock', { source: 'bolt', targets: ['rock'] }), MOVES[2]];
    first = page([step(0, board({ you: { hand: ['bolt'], units: ['rock'] } }))], { moves: two });
    preview = { ok: true, sure: true, board: board({ you: { hand: ['bolt'], units: ['rock'] } }, { life: 6 }) };
    await sit();
    const looked = () => sent.filter((s) => s.path.endsWith('/preview')).map((s) => s.body.move);
    point('pointerdown', screen.getByLabelText('Bolt'), 10, 200);
    point('pointermove', window, 40, 150);
    await waitFor(() => expect(looked()).toEqual(['bolt-imp', 'bolt-rock']));
    under(screen.getByLabelText('Imp'));
    point('pointermove', window, 50, 20);
    await waitFor(() => expect(document.querySelector('.foe-life .t-then')).not.toBeNull());
    expect(looked()).toEqual(['bolt-imp', 'bolt-rock']);
  });

  // Who was to fall stood as smoke over its candles before the blow had come (2026-12-23, Kindling).
  it('what a move brings somewhere else does not stand there before its step has brought it', async () => {
    const there = board({ you: { hand: ['rock'], units: ['imp'] } }, { units: [] });
    preview = { ok: true, sure: true, board: there };
    moved = page([step(1, there, { source: 'bolt', targets: ['imp'], beats: [{ kind: 'flash', source: 'bolt', targets: ['imp'] }, { kind: 'strike', source: 'bolt', targets: ['imp'], set: { 'foe.units': [], 'you.units': ['imp'] } }] })], { moves: [MOVES[2]] });
    await sit();
    const imp = screen.getByLabelText('Imp'), yours = screen.getByLabelText('Your field'), early: string[] = [];
    under(imp);
    point('pointerdown', screen.getByLabelText('Bolt'), 10, 200);
    point('pointermove', window, 40, 100);
    point('pointermove', window, 50, 20);
    await waitFor(() => expect(sent.some((s) => s.path.endsWith('/preview'))).toBe(true));
    const by = new MutationObserver(() => { if (yours.querySelector('[data-ghost]')) early.push('there'); });
    by.observe(document.body, { childList: true, subtree: true, attributes: true });
    await act(() => new Promise((r) => { setTimeout(r, 100); }));
    point('pointerup', window, 50, 20);
    await waitFor(() => expect(yours.querySelector('[data-thing=imp]:not([data-ghost])')).not.toBeNull());
    by.disconnect();
    expect(early).toEqual([]);
  });

  // "Summon one" lit two cards of the hand, and pulling at them did nothing (2026-12-23, Yu-Gi-Oh!).
  it('a card of the hand that is an answer is pointed out when it is pulled, and taken by the button', async () => {
    first = page([step(0, board())], { ask: 'pick', moves: ['bolt', 'rock'].map((id) => move(`take ${id}`, { kind: 'pick', targets: [id] })) });
    render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
    const rock = await screen.findByLabelText('Rock');
    await waitFor(() => expect(rock.dataset.can).toBe('spot'));
    under(rock);
    await act(() => new Promise((r) => setTimeout(r, 30)));
    point('pointerdown', rock, 10, 200);
    point('pointermove', window, 40, 100);
    under(screen.getByLabelText('Your field'));
    point('pointermove', window, 50, 20);
    point('pointerup', window, 50, 20);
    expect(moves()).toEqual([]);
    fireEvent.click(await screen.findByRole('button', { name: 'take rock' }));
    await waitFor(() => expect(moves()).toEqual(['take rock']));
  });

  it('Escape puts a dragged card back though the button is still down', async () => {
    await sit();
    const imp = screen.getByLabelText('Imp');
    under(imp);
    point('pointerdown', screen.getByLabelText('Bolt'), 10, 200);
    point('pointermove', window, 40, 100);
    point('pointermove', window, 50, 20);
    await waitFor(() => expect(imp.dataset.fate).toBe('dies'));
    fireEvent.keyDown(window, { key: 'Escape' });
    point('pointermove', window, 52, 22);
    point('pointerup', window, 52, 22);
    await waitFor(() => expect(imp.dataset.fate).toBeUndefined());
    expect(moves()).toEqual([]);
  });

  it('a card pulled before the last move has come back comes along once it has', async () => {
    const answer = fetch;
    let come = () => {};
    vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
      if (url.endsWith('/move')) await new Promise<void>((ready) => { come = ready; });
      return answer(url, init);
    });
    moved = page([step(1, board())], { moves: [move('rock-imp', { source: 'rock', targets: ['imp'] }), MOVES[2]] });
    await sit();
    under(screen.getByLabelText('Imp'));
    point('pointerdown', screen.getByLabelText('Bolt'), 10, 200);
    point('pointermove', window, 50, 20);
    point('pointerup', window, 50, 20);
    point('pointerdown', screen.getByLabelText('Rock'), 10, 200);
    point('pointermove', window, 50, 20);
    await act(async () => come());
    await waitFor(() => expect(screen.getByLabelText('Rock').dataset.held).toBe('drag'));
    point('pointerup', window, 50, 20);
    await act(async () => come());
    await waitFor(() => expect(moves()).toEqual(['bolt-imp', 'rock-imp']));
  });

  // The line lost a move, and the card hung at the pointer until the next click, wherever it was, played it (2026-12-22).
  it('a card played while the line is down is played once it is back, and no click plays it in between', async () => {
    const answer = fetch;
    let down = true;
    vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
      if (url.endsWith('/move') && down) {
        sent.push({ path: '/lost', body: JSON.parse(init!.body as string) });
        throw new TypeError('no network');
      }
      return answer(url, init);
    });
    first = page([step(0, board())], { moves: [move('rock', { source: 'rock' }), ...MOVES.slice(2)] });
    moved = page([step(1, board({ you: { hand: ['bolt'] } }))], { moves: [MOVES[2]] });
    await sit('Rock');
    const table = document.querySelector('.t-board')!;
    under(table);
    point('pointerdown', screen.getByLabelText('Rock'), 10, 200);
    point('pointermove', window, 50, 20);
    point('pointerup', window, 50, 20);
    await screen.findByText(/does not answer/);
    const imp = screen.getByLabelText('Imp');
    under(imp);
    point('pointerdown', imp, 80, 20);
    point('pointerup', window, 80, 20);
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(sent.filter((s) => s.path === '/lost')).toHaveLength(1);
    down = false;
    await waitFor(() => expect(moves()).toEqual(['rock']), { timeout: 3000 });
    await waitFor(() => expect(screen.queryByLabelText('Rock')).toBeNull());
  });

  // The release never came to the page (the window lost the mouse), and the next click was taken for it (2026-12-22).
  it('a drag whose end the page never saw is over at the next press', async () => {
    first = page([step(0, board())], { moves: [MOVES[0], move('rock', { source: 'rock' }), MOVES[2]] });
    await sit('Rock');
    const rock = screen.getByLabelText('Rock');
    const table = document.querySelector('.t-board')!;
    under(table);
    point('pointerdown', rock, 10, 200);
    point('pointermove', window, 50, 20);
    expect(rock.dataset.held).toBe('drag');
    point('pointerdown', table, 300, 20);
    point('pointerup', window, 300, 20);
    expect(rock.dataset.held).toBeUndefined();
    expect(moves()).toEqual([]);
  });

  // A thumb resting on the board was lifted, and the card the other finger held over the hand was played (2026-12-22).
  it('on a phone another finger neither lets go of a card nor moves it', async () => {
    first = page([step(0, board())], { moves: [MOVES[0], move('rock', { source: 'rock' }), MOVES[2]] });
    await sit('Rock');
    const rock = screen.getByLabelText('Rock');
    const table = document.querySelector('.t-board')!;
    const hand = screen.getByLabelText('Your hand');
    hand.getBoundingClientRect = () => new DOMRect(0, 250, 600, 100);
    under(table);
    const [thumb, finger] = [1, 2];
    point('pointerdown', table, 300, 20, 'touch', thumb);
    point('pointerdown', rock, 100, 330, 'touch', finger);
    point('pointermove', window, 100, 270, 'touch', finger);
    expect(rock.dataset.held).toBe('drag');
    point('pointermove', window, 300, 22, 'touch', thumb);
    point('pointerup', window, 300, 22, 'touch', thumb);
    point('pointerdown', table, 300, 20, 'touch', 3);
    point('pointerup', window, 300, 20, 'touch', 3);
    expect(rock.dataset.held).toBe('drag');
    point('pointerup', window, 100, 270, 'touch', finger);
    expect(rock.dataset.held).toBeUndefined();
    expect(moves()).toEqual([]);
  });

  describe('while the last move is on its way', () => {
    let come: () => void;
    const back = () => act(async () => { come(); });
    const cards = { a: { name: 'Ant' }, b: { name: 'Bee' }, c: { name: 'Cow' }, imp: { name: 'Imp' } };
    const hand = (n: number, list: Move[]) => page([step(n, board({ you: { hand: ['a', 'b', 'c'] }, cards }))], { moves: [...list, MOVES[2]] });
    const click = (name: string) => { const el = screen.getByLabelText(name); under(el); point('pointerdown', el, 30, 200); point('pointerup', window, 30, 200); };
    beforeEach(() => {
      const answer = fetch;
      vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
        if (!url.endsWith('/move')) return answer(url, init);
        sent.push({ path: '/move', body: JSON.parse(init!.body as string) });
        await new Promise<void>((ready) => { come = ready; });
        return new Response(JSON.stringify(moved));
      });
    });

    // Half of the cards tossed quickly at the start of Nine Fires were not tossed (2026-12-22).
    it('cards clicked to be marked are all marked, each once', async () => {
      const toss = ['a', 'b', 'c'].map((id) => move(`toss-${id}`, { kind: 'toss', targets: [id] }));
      first = hand(0, toss);
      render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
      await waitFor(() => expect(screen.getByLabelText('Ant').dataset.can).toBe('spot'));
      for (const name of ['Ant', 'Ant', 'Bee', 'Cow', 'Bee']) click(name);
      expect(moves()).toEqual(['toss-a']);
      for (const n of [1, 2, 3]) {
        moved = hand(n, toss.map((m) => ({ ...m, id: `${m.id}-${n}` })));
        await back();
        await act(() => new Promise((done) => { setTimeout(done, 20); }));
      }
      expect(moves()).toEqual(['toss-a', 'toss-b-1', 'toss-c-2']);
    });

    it('one waits for the one before it, also when that had to wait itself', async () => {
      const toss = ['a', 'b', 'c'].map((id) => move(`toss-${id}`, { kind: 'toss', targets: [id] }));
      first = hand(0, toss);
      render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
      await waitFor(() => expect(screen.getByLabelText('Ant').dataset.can).toBe('spot'));
      click('Ant');
      click('Bee');
      for (const n of [1, 2]) {
        moved = hand(n, toss);
        await back();
        await act(() => new Promise((done) => { setTimeout(done, 20); }));
        click('Cow');
        expect(moves()).toEqual(['toss-a', 'toss-b', 'toss-c'].slice(0, n + 1));
      }
    });

    it('a card clicked is taken up after it, and what is clicked then plays nothing', async () => {
      const aimed = (id: string) => move(`${id}-imp`, { source: id, targets: ['imp'] });
      first = page([step(0, board({ you: { hand: ['a', 'b', 'c'] }, cards }))], { moves: [aimed('a'), aimed('b'), MOVES[2]] });
      await sit('Ant');
      for (const name of ['Ant', 'Imp', 'Bee', 'Imp']) click(name);
      moved = hand(1, [aimed('b')]);
      await back();
      await waitFor(() => expect(screen.getByLabelText('Bee').dataset.held).toBe('click'));
      expect(moves()).toEqual(['a-imp']);
    });

    it('End turn stands there, and pressed then it ends the turn after it', async () => {
      first = page([step(0, board({ you: { hand: ['a', 'b', 'c'] }, cards }))], { moves: [move('a-imp', { source: 'a', targets: ['imp'] }), MOVES[2]] });
      await sit('Ant');
      for (const name of ['Ant', 'Imp']) click(name);
      await act(() => new Promise((done) => { setTimeout(done, 320); })); // a button does not answer the click that brought it up
      pushButton(screen.getByText('End turn'));
      expect(moves()).toEqual(['a-imp']);
      moved = hand(1, []);
      await back();
      await waitFor(() => expect(moves()).toEqual(['a-imp', 'end']));
    });

    it('a card dragged and let go is not played, and that is said', async () => {
      first = hand(0, [move('a', { source: 'a' }), move('b', { source: 'b' })]);
      await sit('Ant');
      const table = document.querySelector('.t-board')!;
      under(table);
      for (const name of ['Ant', 'Bee']) {
        point('pointerdown', screen.getByLabelText(name), 10, 200);
        point('pointermove', window, 50, 20);
        point('pointerup', window, 50, 20);
      }
      expect(await screen.findByText('Your last move is not over yet')).toBeInTheDocument();
      moved = hand(1, [move('b', { source: 'b' })]);
      await back();
      await waitFor(() => expect(screen.getByLabelText('Bee').dataset.can).toBe('use'));
      expect(screen.getByText('Your last move is not over yet')).toBeInTheDocument(); // long enough to be read
      expect(moves()).toEqual(['a']);
    });

    it('what could be used stays lit until the answer says otherwise, and what was used does not', async () => {
      first = hand(0, [move('a', { source: 'a' }), move('b', { source: 'b' }), move('c', { source: 'c' })]);
      await sit('Ant');
      under(document.querySelector('.t-board')!);
      const seen: (string | undefined)[] = [], bee = screen.getByLabelText('Bee');
      const watch = new MutationObserver(() => seen.push(bee.dataset.can));
      watch.observe(bee, { attributes: true, attributeFilter: ['data-can'] });
      point('pointerdown', screen.getByLabelText('Ant'), 10, 200);
      point('pointermove', window, 50, 20);
      point('pointerup', window, 50, 20);
      expect(moves()).toEqual(['a']);
      await waitFor(() => expect(bee.dataset.can).toBe('use'));
      expect(document.querySelector('[data-thing=a]')).not.toHaveAttribute('data-can', 'use');
      seen.length = 0;
      moved = hand(1, [move('b', { source: 'b' }), move('c', { source: 'c', why_not: 'Costs 3, you have 0' })]);
      await back();
      await waitFor(() => expect(screen.getByLabelText('Cow').dataset.can).toBe('no'));
      expect(bee.dataset.can).toBe('use');
      expect(seen).toEqual([]);
      watch.disconnect();
    });

    it('a card dragged then that cannot be used after it says why', async () => {
      first = hand(0, [move('a', { source: 'a' }), move('b', { source: 'b' })]);
      await sit('Ant');
      const bee = screen.getByLabelText('Bee');
      under(document.querySelector('.t-board')!);
      point('pointerdown', screen.getByLabelText('Ant'), 10, 200);
      point('pointermove', window, 50, 20);
      point('pointerup', window, 50, 20);
      point('pointerdown', bee, 10, 200);
      point('pointermove', window, 50, 20);
      moved = hand(1, [move('b', { source: 'b', why_not: 'Costs 3, you have 0' })]);
      await back();
      expect(await screen.findByText('Costs 3, you have 0')).toBeInTheDocument();
      point('pointerup', window, 50, 20);
      expect(moves()).toEqual(['a']);
    });
  });

  // It picked up what it was let go over, which then stood ready to attack (2026-12-22).
  it('cards given back before the first turn are marked by a click, and one press gives back all that are marked', async () => {
    const back = (id: string) => move(`back ${id}`, { kind: 'back', source: id });
    const keeps = move('keep', { kind: 'done', label: 'Keep' });
    const three = (hand: string[]) => board({ you: { hand }, cards: { ...board().cards, axe: { name: 'Axe' } } });
    vi.mocked(loadGame).mockResolvedValue(defineGame({ ...small, gathers: { kind: 'back', word: (n: number) => `Give back ${n}` } } as unknown as Parameters<typeof defineGame>[0]));
    first = page([step(0, three(['bolt', 'rock', 'axe']))], { moves: [back('bolt'), back('rock'), back('axe'), keeps] });
    const answer = fetch;
    vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
      if (url.endsWith('/move')) {
        const n = moves().length + 1, hand = [['rock', 'axe'], ['rock']][n - 1] ?? ['rock', 'imp', 'imp'];
        moved = page([step(n, three(hand))], { moves: n > 2 ? [MOVES[2]] : [...hand.map(back), keeps] });
      }
      return answer(url, init);
    });
    await sit();
    const click = (name: string) => {
      const card = screen.getByLabelText(name);
      under(card);
      point('pointerdown', card, 10, 200);
      point('pointerup', window, 10, 200);
    };
    click('Bolt');
    click('Rock');
    click('Axe');
    expect(screen.getByRole('button', { name: 'Give back 3' })).toBeTruthy();
    click('Rock');
    expect(screen.getByLabelText('Rock').dataset.gathered).toBeUndefined();
    expect(moves()).toEqual([]);
    fireEvent.click(screen.getByRole('button', { name: 'Give back 2' }));
    await waitFor(() => expect(moves()).toEqual(['back bolt', 'back axe', 'keep']));
  });

  describe('a question that is laid out before it is answered', () => {
    // Six damage counters were six questions of two touches each, and none could be taken back (2026-12-22).
    const put = (id: string) => move(`put ${id}`, { kind: 'part', targets: [id] });
    const them = { imp: { name: 'Imp' }, orc: { name: 'Orc' } };
    const asks = (due: number) => board({ due, cards: { ...board().cards, ...them } }, { units: ['imp', 'orc'] });
    const lays = (b: Board & { due?: number }, laid: ReadonlyMap<string, number>) => {
      if (!b.due) return null;
      const n = [...laid.values()].reduce((x, y) => x + y, 0), over = laid.get('orc') === 2; // two on the Orc end the match
      return { due: b.due, ready: over || n === b.due, word: over || n === b.due ? `Put ${n}` : `${b.due - n} left` };
    };
    const seen = (name: string) => screen.getByLabelText(name).dataset.laid;
    function Laid() {
      const { zone, laid, lay } = usePlay();
      return (
        <div>
          {zone('foe.units').map((u) => <div key={u.id} aria-label={`on ${u.id}`} data-laid={laid.get(u.id) ?? 0}><Thing id={u.id} /><button type="button" onClick={() => lay(u.id, true)}>{`less ${u.id}`}</button></div>)}
          <Hand /><Controls />
        </div>
      );
    }
    const touch = (name: string, by = 'mouse') => {
      const el = screen.getByLabelText(name);
      under(el);
      point('pointerdown', el, 10, 20, by);
      point('pointerup', window, 10, 20, by);
    };
    const start = async () => {
      vi.mocked(loadGame).mockResolvedValue(defineGame({ ...small, Board: Laid, lays } as unknown as Parameters<typeof defineGame>[0]));
      first = page([step(0, asks(3))], { moves: [put('imp'), put('orc')], undo: { can: true, why: null } });
      const answer = fetch;
      vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
        if (url.endsWith('/move')) {
          const n = moves().length + 1, over = moves().concat(JSON.parse(init!.body as string).move).filter((m) => m === 'put orc').length === 2;
          moved = n === 3 || over ? page([step(n, board({}, { units: ['imp', 'orc'] }))], { moves: [MOVES[2]] }) : page([step(n, asks(3 - n))], { moves: [put('imp'), put('orc')] });
        }
        return answer(url, init);
      });
      render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
      await screen.findByRole('button', { name: '3 left' });
      await act(() => new Promise((done) => { setTimeout(done, 20); })); // a press on its way before the question was seen is none
    };

    it.each(['mouse', 'touch'])('one press lays one, any of them comes back, and only the button makes them: %s', async (by) => {
      await start();
      touch('Imp', by);
      touch('Imp', by);
      touch('Orc', by);
      expect([seen('on imp'), seen('on orc')]).toEqual(['2', '1']);
      touch('Orc', by); // none is left to lay
      expect([seen('on imp'), seen('on orc')]).toEqual(['2', '1']);
      fireEvent.click(screen.getByRole('button', { name: 'less imp' }));
      expect([seen('on imp'), seen('on orc')]).toEqual(['1', '1']);
      fireEvent.click(screen.getByRole('button', { name: '1 left' })); // not all lie: nothing is made
      fireEvent.click(screen.getByRole('button', { name: /Undo/ })); // the last one laid, not the last move
      expect([seen('on imp'), seen('on orc')]).toEqual(['1', '0']);
      touch('Imp', by);
      touch('Orc', by);
      expect(sent).toEqual([]);
      fireEvent.click(screen.getByRole('button', { name: 'Put 3' }));
      await waitFor(() => expect(moves()).toEqual(['put imp', 'put imp', 'put orc']));
      await waitFor(() => expect(screen.getByRole('button', { name: 'End turn' })).toBeInTheDocument());
      expect(sent.filter((x) => x.path.endsWith('/undo'))).toEqual([]);
    });

    // "+1/+1 counter on up to two creatures", and two cards to throw away, were asked one after the other (Magic's draft, 2026-12-24).
    it('where each takes one, a second press takes it back, and fewer than could be are ended with "no more"', async () => {
      const none = move('none', { kind: 'choose' }), upTo = (b: Board & { due?: number }, laid: ReadonlyMap<string, number>) => (b.due ? { due: b.due, ready: true, once: true, stop: 'none', word: laid.size ? `Put ${laid.size}` : 'None' } : null);
      vi.mocked(loadGame).mockResolvedValue(defineGame({ ...small, Board: Laid, lays: upTo } as unknown as Parameters<typeof defineGame>[0]));
      first = page([step(0, asks(2))], { moves: [put('imp'), put('orc'), none] });
      const answer = fetch;
      vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
        if (url.endsWith('/move')) moved = moves().length ? page([step(2, board({}, { units: ['imp', 'orc'] }))], { moves: [MOVES[2]] }) : page([step(1, asks(1))], { moves: [put('orc'), none] });
        return answer(url, init);
      });
      render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
      await screen.findByRole('button', { name: 'None' });
      await act(() => new Promise((done) => { setTimeout(done, 20); }));
      touch('Orc');
      touch('Imp');
      expect([seen('on imp'), seen('on orc')]).toEqual(['1', '1']);
      await act(() => new Promise((done) => { setTimeout(done, 400); })); // two quick ones on one thing are one
      touch('Orc');
      expect([seen('on imp'), seen('on orc')]).toEqual(['1', '0']);
      expect(screen.queryByRole('button', { name: 'none' })).toBeNull(); // the big button says that, and no choice with one answer comes up
      fireEvent.click(screen.getByRole('button', { name: 'Put 1' }));
      await waitFor(() => expect(moves()).toEqual(['put imp', 'none']));
    });

    it('is made as it lies once the rest can change nothing', async () => {
      await start();
      touch('Orc');
      touch('Orc');
      fireEvent.click(screen.getByRole('button', { name: 'Put 2' }));
      await waitFor(() => expect(moves()).toEqual(['put orc', 'put orc']));
      await waitFor(() => expect(screen.getByRole('button', { name: 'End turn' })).toBeInTheDocument());
    });
  });

  // Munkidori's damage counters were four presses, and the last answer was three as good as always (Pokémon, a critic, 2026-12-24).
  it('an answer that stands ready goes with the press, less if so wanted, is foreseen with it, and Undo takes both back', async () => {
    const asks = board({ asks: true }), hurt = board({}, { life: 7 });
    const Ready = () => { const { takeFewer, fewer } = usePlay(); return <><Small /><button type="button" onClick={() => takeFewer('imp', 1)}>{`one fewer than ${3 - (fewer.get('imp') ?? 0)}`}</button></>; };
    vi.mocked(loadGame).mockResolvedValue(defineGame({
      ...small, Board: Ready, brings: (m, _, fewer) => (m.id === 'bolt-imp' ? [`count ${3 - (fewer.get('imp') ?? 0)}`] : []), between: (b) => 'asks' in b,
    } as Parameters<typeof defineGame>[0]));
    let at = 0;
    const answer = fetch, can = { can: true, why: null }, count = [3, 2, 1].map((n) => move(`count ${n}`, { kind: 'pick' }));
    vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
      if (/\/(move|undo)$/.test(url)) {
        at++;
        moved = url.endsWith('/undo') ? (at === 3 ? page([step(3, asks, { kind: 'undo', undoes: 1 })], { moves: count, undo: can }) : page([step(4, board(), { kind: 'undo', undoes: 0 })]))
          : at === 1 ? page([step(1, asks)], { moves: count, undo: can }) : page([step(2, hurt)], { undo: can });
      }
      return answer(url, init);
    });
    await sit();
    under(screen.getByLabelText('Bolt'));
    point('pointerdown', screen.getByLabelText('Bolt'), 10, 200);
    point('pointerup', window, 10, 200);
    fireEvent.click(screen.getByRole('button', { name: 'one fewer than 3' }));
    expect(screen.getByRole('button', { name: 'one fewer than 2' })).toBeTruthy(); // it is still held
    under(screen.getByLabelText('Imp'));
    point('pointermove', window, 50, 20);
    await waitFor(() => expect(sent.filter((x) => x.path.endsWith('/preview')).map((x) => x.body.move)).toContain('bolt-imp\ncount 2'));
    point('pointerdown', screen.getByLabelText('Imp'), 50, 20);
    point('pointerup', window, 50, 20);
    await waitFor(() => expect(moves()).toEqual(['bolt-imp', 'count 2']));
    await waitFor(() => expect(screen.getByRole('button', { name: /Undo/ })).not.toHaveAttribute('aria-disabled'), { timeout: 4000 });
    expect(screen.getByRole('button', { name: 'one fewer than 3' })).toBeTruthy(); // the most stands ready again
    fireEvent.click(screen.getByRole('button', { name: /Undo/ }));
    await waitFor(() => expect(sent.filter((x) => x.path.endsWith('/undo'))).toHaveLength(2));
    await waitFor(() => expect(screen.getByLabelText('Bolt').dataset.can).toBe('use'), { timeout: 4000 });
  });

  // Turning a monster up took three touches: on it, on the only button there was, and on that again (Yu-Gi-Oh! on a phone, 2026-12-24).
  it('the only line of a touched thing\'s menu shows at once what it does, and the next touch takes it', async () => {
    first = page([step(0, board({ you: { hand: ['bolt'], units: ['cub'] }, cards: { ...board().cards, cub: { name: 'Cub' } } }))], { moves: [...MOVES, move('roar', { source: 'cub', kind: 'power', label: 'Roar' })] });
    await sit();
    const touch = (el: HTMLElement) => { under(el); point('pointerdown', el, 5, 5, 'touch'); point('pointerup', el, 5, 5, 'touch'); fireEvent.click(el, { detail: 1 }); };
    touch(screen.getByLabelText('Cub'));
    const line = await screen.findByRole('button', { name: /^Roar/ });
    await act(() => new Promise((done) => { setTimeout(done, 320); })); // a button does not answer the touch that brought it up
    await waitFor(() => expect(sent.filter((s) => s.path.endsWith('/preview')).map((s) => s.body.move)).toEqual(['roar']));
    expect(moves()).toEqual([]);
    touch(line);
    await waitFor(() => expect(moves()).toEqual(['roar']));
  });

  // The power of a hero took three touches of a finger, two of them in a box that lay over the hand (critic-6a, Nine Fires, 2026-12-23).
  describe('a power that is drawn on its own picture', () => {
    const touch = (el: Element) => { under(el); point('pointerdown', el, 5, 5, 'touch'); point('pointerup', el, 5, 5, 'touch'); };
    const later = () => act(() => new Promise((done) => { setTimeout(done, 380); }));
    const start = async () => {
      vi.mocked(loadGame).mockResolvedValue(defineGame({ ...small, again: (id: string) => id === 'cub' } as unknown as Parameters<typeof defineGame>[0]));
      first = page([step(0, board({ you: { hand: ['bolt'], units: ['cub'] }, cards: { ...board().cards, cub: { name: 'Cub' } } }))], { moves: [...MOVES, move('roar', { source: 'cub', kind: 'power', label: 'Roar' })] });
      await sit();
    };

    it('shows at the first touch what it does, and does it at the second, without a menu', async () => {
      await start();
      touch(screen.getByLabelText('Cub'));
      await waitFor(() => expect(sent.map((s) => s.path)).toEqual(['/m1/preview']));
      expect(screen.queryByRole('dialog')).toBeNull();
      expect(screen.getAllByRole('button', { name: 'Put back' })).toHaveLength(1);
      touch(screen.getByLabelText('Cub')); // the second of two quick ones means nothing yet
      expect(moves()).toEqual([]);
      await later();
      touch(screen.getByLabelText('Cub'));
      await waitFor(() => expect(moves()).toEqual(['roar']));
    });

    it('is done by a touch on what it is shown to bring, whatever lets the finger through there', async () => { // "Call a Retainer" was put away by it (2026-12-24)
      preview = { ok: true, sure: true, board: board({ you: { hand: ['bolt'], units: ['cub', 'imp2'] }, cards: { ...board().cards, cub: { name: 'Cub' }, imp2: { name: 'Retainer' } } }) };
      await start();
      touch(screen.getByLabelText('Cub'));
      const comes = await screen.findByLabelText('Retainer'), field = screen.getByLabelText('Your field');
      expect(comes.dataset.ghost).toBe('');
      comes.getBoundingClientRect = () => new DOMRect(200, 200, 80, 100);
      await later();
      under(field);
      point('pointerdown', field, 240, 250, 'touch');
      point('pointerup', field, 240, 250, 'touch');
      await waitFor(() => expect(moves()).toEqual(['roar']));
    });

    it('is put back by a touch anywhere else, and another card is taken up by it', async () => {
      await start();
      touch(screen.getByLabelText('Cub'));
      await later();
      touch(screen.getByLabelText('Your field'));
      expect(screen.getByLabelText('Cub').dataset.held).toBeUndefined();
      touch(screen.getByLabelText('Cub'));
      await later();
      touch(screen.getByLabelText('Bolt'));
      expect(screen.getByLabelText('Bolt').dataset.held).toBe('tap');
      expect(moves()).toEqual([]);
    });
  });

  // It lay for four seconds over two creatures, and over the card's own sheet when that was opened meanwhile (critic-6a, Nine Fires, 2026-12-23).
  it('why a card cannot be played is one short line where its game says which, and goes with the next touch', async () => {
    vi.mocked(loadGame).mockResolvedValue({ ...small, refusal: (own) => own[0].why_not! });
    first = page([step(0, board())], { moves: [...MOVES, move('burn', { kind: 'burn', label: 'Burn Rock', source: 'rock', why_not: 'You burned one' })] });
    await sit();
    const rock = screen.getByLabelText('Rock'), said = () => document.querySelector('.t-note')?.textContent;
    under(rock);
    point('pointerdown', rock, 5, 5, 'touch');
    point('pointerup', rock, 5, 5, 'touch');
    expect(said()).toBe('Needs 3 mana');
    const field = screen.getByLabelText('Your field');
    under(field);
    point('pointerdown', field, 200, 5, 'touch');
    expect(said()).toBeUndefined();
  });

  it('a card that cannot be used, dragged onto one of yours, leaves that one alone', async () => {
    const cards = { ...board().cards, cub: { name: 'Cub' } };
    first = page([step(0, board({ you: { hand: ['bolt', 'rock'], units: ['cub'] }, cards }))], { moves: [...MOVES, move('cub-imp', { source: 'cub', targets: ['imp'] })] });
    await sit();
    under(screen.getByLabelText('Cub'));
    point('pointerdown', screen.getByLabelText('Rock'), 10, 200);
    point('pointermove', window, 50, 20);
    point('pointerup', window, 50, 20);
    expect(screen.getByLabelText('Cub').dataset.held).toBeUndefined();
  });

  it('the ways that share a condition stand together under it, said once', async () => {
    vi.mocked(loadGame).mockResolvedValue({ ...small, modeName: (m: Move) => `X = ${m.x}`, modeGroup: (m: Move) => (m.modes.length ? 'Tapping a creature' : undefined) });
    first = page([step(0, board())], { moves: [1, 2].map((x) => move(`bolt-${x}`, { source: 'bolt', x })).concat([1, 2, 3].map((x) => move(`bolt-tap-${x}`, { source: 'bolt', x, modes: [0] }))) });
    await sit();
    under(screen.getByLabelText('Bolt'));
    point('pointerdown', screen.getByLabelText('Bolt'), 10, 200);
    point('pointerup', window, 10, 200);
    const all = await screen.findByRole('dialog', { name: 'Choose one' }), shared = within(all).getByRole('group', { name: 'Tapping a creature' });
    expect(within(all).getAllByRole('button', { name: /^X = / }).map((b) => b.textContent)).toEqual(['X = 1', 'X = 2', 'X = 1', 'X = 2', 'X = 3']);
    expect(within(shared).getAllByRole('button')).toHaveLength(3);
  });

  // The cards to put back stood before you, and the frame asked for one of them in a panel of its own as well (2026-12-22).
  it('a board that measures itself before it draws is not asked for in a panel', async () => {
    vi.mocked(loadGame).mockResolvedValue({ ...small, Board: function Late() {
      const [ready, setReady] = useState(false);
      useLayoutEffect(() => setReady(true), []);
      return ready ? <Small /> : null;
    } });
    first = page([step(0, board())], { moves: [move('toss-rock', { kind: 'toss', targets: ['rock'] }), ...MOVES] });
    await sit();
    await act(() => new Promise((done) => { setTimeout(done, 60); }));
    expect(screen.queryByRole('dialog', { name: 'Choose one' })).toBeNull();
  });

  // A sheet with the card's picture a second time opened over the table, in every game (2026-12-23).
  describe('the card under the pointer', () => {
    const box = (el: Element) => (el.matches('.t-hand-card') ? new DOMRect(10, 150, 100, 140) : el.matches('[data-thing]') ? new DOMRect(500, 100, 120, 160) : el.matches('[data-hand]') ? new DOMRect(0, 150, 800, 140) : new DOMRect(0, 0, 0, 0));
    const over = (el: Element, x: number, y: number) => { under(el); point('pointerover', el, x, y); point('pointermove', window, x, y); };
    const read = () => document.querySelector<HTMLElement>('.t-read');
    beforeEach(() => {
      vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function rect(this: HTMLElement) { return box(this); });
      vi.mocked(loadGame).mockResolvedValue({ ...small, says: () => ['name'], about: () => ({ text: 'Burns.' }), Face: ({ card }) => <><img alt="" /><i>{card?.name}</i></> });
    });
    afterEach(() => { vi.restoreAllMocks(); });

    // 2026-12-25: at a desk the whole page was gone as soon as a card that Sangan offers was read: Yu-Gi-Oh! says `data-beside` of its tray, with nothing in it.
    it('is read where a game says "beside" and not beside what', async () => {
      vi.mocked(loadGame).mockResolvedValue({ ...small, about: () => ({ text: 'Burns.' }), Board: () => <div data-beside=""><Small /></div> });
      await sit();
      over(screen.getByLabelText('Imp'), 540, 160);
      await waitFor(() => expect(read()).toHaveTextContent('Burns.'));
    });

    it('comes up itself out of the hand, only once, and what is printed on it is not said again', async () => {
      await sit();
      const bolt = screen.getByLabelText('Bolt');
      over(bolt, 40, 200);
      await waitFor(() => expect(read()?.dataset.way).toBe('hand'));
      expect(read()?.querySelectorAll('.t-read-face')).toHaveLength(1);
      expect(read()?.querySelector('.t-read-name')).toBeNull();
      expect(read()).toHaveTextContent('Burns.');
      expect(bolt.dataset.read).toBe(''); // its place in the hand is empty as long
      over(document.querySelector('.t-board')!, 300, 20);
      expect(read()).toBeNull();
      expect(bolt.dataset.read).toBeUndefined();
    });

    // Of 60 cards that the mouse was sent to in Kindling's hand, 44 opened a neighbour: the first one touched opened over the others (2026-12-24).
    it('no card of the hand opens on the way over it, and the one that is open stays until the mouse rests on another', async () => {
      await sit();
      const [bolt, rock] = ['Bolt', 'Rock'].map((n) => screen.getByLabelText(n)), rest = () => act(() => new Promise((done) => { setTimeout(done, 130); }));
      const open = () => [bolt, rock].filter((c) => c.dataset.read !== undefined).map((c) => c.getAttribute('aria-label')).join();
      over(bolt, 40, 200);
      expect(open()).toBe('');
      over(rock, 140, 200);
      expect(open()).toBe('');
      await rest();
      expect(open()).toBe('Rock');
      over(bolt, 60, 200);
      expect(open()).toBe('Rock'); // nor does the hand close up in between
      await rest();
      expect(open()).toBe('Bolt');
      over(document.querySelector('.t-board')!, 300, 20);
      expect(open()).toBe('');
    });

    it('of a thing on the table its words are told beside it, and no second picture', async () => {
      await sit();
      const imp = screen.getByLabelText('Imp');
      over(imp, 520, 120);
      await waitFor(() => expect(read()?.dataset.way).toBe('table'));
      expect(read()?.querySelector('.t-read-face')).toBeNull();
      expect(read()).toHaveTextContent('Burns.');
    });

    // It lay over the middle of the table through the whole of their turn (2026-12-24).
    it('closes when their turn begins, and opens again when the mouse goes on', async () => {
      await sit();
      const imp = screen.getByLabelText('Imp');
      over(imp, 520, 120);
      await waitFor(() => expect(read()).not.toBeNull());
      moved = page([], { turn: 'foe', moves: [], last: 1 });
      fireEvent.click(screen.getByText('End turn'));
      await waitFor(() => expect(read()).toBeNull());
      over(imp, 530, 130);
      await waitFor(() => expect(read()).not.toBeNull());
    });

    it('is taken up from there, and hardly moved it goes back', async () => {
      await sit();
      const bolt = screen.getByLabelText('Bolt'), top = document.querySelector('.t-board')!;
      over(bolt, 40, 200);
      await waitFor(() => expect(read()).not.toBeNull());
      under(top); // large, it stands over the table
      point('pointerdown', bolt, 40, 60);
      expect(read()).not.toBeNull();
      point('pointermove', window, 60, 30);
      point('pointermove', window, 80, 20);
      expect(bolt.dataset.held).toBe('drag');
      expect(read()).toBeNull();
      point('pointerup', window, 80, 20);
      expect(bolt.dataset.held).toBeUndefined();
      expect(moves()).toEqual([]);
    });
  });

  // Most of a full table said nothing under a held finger (2026-12-23).
  describe('a sign that is no card', () => {
    const rung = vi.fn(), sheet = () => document.querySelector<HTMLElement>('.t-read');
    const box = (el: Element) => (el.matches('.lamp, .lamp *') ? new DOMRect(300, 100, 40, 40) : el.matches('.bell') ? new DOMRect(300, 200, 40, 40) : el.matches('.wick') ? new DOMRect(300, 400, 40, 40) : el.matches('.door, .door *') ? new DOMRect(300, 300, 90, 40) : el.matches('[data-thing]') ? new DOMRect(500, 100, 120, 160) : new DOMRect(0, 0, 0, 0));
    const hold = async (el: Element, x: number, y: number, pointerType = 'touch') => {
      under(el);
      point('pointerdown', el, x, y, pointerType);
      await act(() => new Promise((done) => { setTimeout(done, 470); }));
    };
    beforeEach(() => {
      rung.mockClear();
      vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function rect(this: HTMLElement) { return box(this); });
      vi.mocked(loadGame).mockResolvedValue({ ...small, terms: { oil: 'What a lamp burns.' }, Board: () => <>
        <span className="lamp" data-say="It goes out without oil." aria-label="Lamp 3"><b>3</b></span>
        <button type="button" className="bell" title="Ends your turn" onClick={rung}><svg /></button>
        <i className="cloud" />
        <span className="wick" aria-label="Two wicks burn oil" />
        <span className="door" data-say="Costs 5, and you have 2."><button type="button" onClick={rung}>Break in</button></span>
        <Small />
      </> });
    });
    afterEach(() => { vi.restoreAllMocks(); });

    it('that has only a name is explained by the words in it', async () => {
      await sit();
      await hold(document.querySelector('.wick')!, 320, 420);
      expect(sheet()).toHaveTextContent('Two wicks burn oil');
      expect(sheet()).toHaveTextContent('What a lamp burns.');
    });

    it('says under a held finger what it is and what it means, each word of it in turn, and letting go does nothing more', async () => {
      await sit();
      await hold(screen.getByText('3'), 320, 120);
      expect(sheet()!.querySelector('.t-read-text')).toHaveTextContent('3 lamp. It goes out without oil.');
      expect(sheet()).not.toHaveTextContent('What a lamp burns.'); // the list speaks when a word is touched
      point('pointerup', window, 320, 120, 'touch');
      expect(sheet()).not.toBeNull();
      const oil = within(sheet()!).getByRole('button', { name: 'oil' });
      point('pointerdown', oil, 330, 60, 'touch');
      point('pointerup', oil, 330, 60, 'touch');
      fireEvent.click(oil);
      expect(sheet()).toHaveTextContent('What a lamp burns.');
      const bell = document.querySelector('.bell')!;
      await hold(bell, 320, 220);
      expect(sheet()).toHaveTextContent('Ends your turn');
      point('pointerup', bell, 320, 220, 'touch');
      fireEvent.click(bell);
      expect(rung).not.toHaveBeenCalled();
      await act(() => new Promise((done) => { setTimeout(done, 0); }));
      point('pointerdown', bell, 320, 220, 'touch');
      point('pointerup', bell, 320, 220, 'touch');
      fireEvent.click(bell);
      expect(rung).toHaveBeenCalledOnce(); // a tap still rings it
    });

    it('what is said round a button with a word on it is said of the button', async () => {
      await sit();
      await hold(screen.getByRole('button', { name: 'Break in' }), 320, 320);
      expect(sheet()).toHaveTextContent('Costs 5, and you have 2.');
    });

    // With a cat taken up, a finger resting on a sign of the table played it (2026-12-23).
    it('asked about with a card taken up, it leaves that taken up and plays nothing, and so does what the card may go for', async () => {
      await sit();
      const bolt = screen.getByLabelText('Bolt');
      under(bolt);
      point('pointerdown', bolt, 510, 120, 'touch');
      point('pointerup', bolt, 510, 120, 'touch');
      expect(bolt.dataset.held).toBe('tap');
      const lamp = screen.getByText('3');
      await hold(lamp, 320, 120);
      expect(sheet()).toHaveTextContent('It goes out without oil.');
      point('pointerup', lamp, 320, 120, 'touch');
      const imp = screen.getByLabelText('Imp');
      await hold(imp, 510, 120);
      expect(sheet()).toHaveAttribute('aria-label', 'Imp');
      point('pointerup', imp, 510, 120, 'touch');
      const floor = document.querySelector('.t-board')!;
      await hold(floor, 20, 20); // nothing to say there: it was no tap either
      expect(sheet()).toBeNull();
      point('pointerup', floor, 20, 20, 'touch');
      expect(document.querySelector('.t-note')).toBeNull();
      expect(bolt.dataset.held).toBe('tap');
      expect(moves()).toEqual([]);
    });

    // Pressed on a cell of SCP, the mouse lay on the door that came there, and what the door's sign said covered "Turn back" (2026-12-24).
    it('says nothing of a view that has come under a mouse lying still, until that moves on', async () => {
      await sit();
      const lamp = screen.getByText('3'), board = document.querySelector('.t-board')!, rests = () => act(() => new Promise((done) => { setTimeout(done, 330); }));
      const to = (x: number, y: number) => { point('pointermove', lamp, x, y); return rests(); };
      under(lamp);
      await to(320, 120);
      expect(sheet()).toHaveTextContent('It goes out without oil.');
      act(() => newView(board));
      await to(326, 124); // the hand that pressed is not quite still
      expect(sheet()).toBeNull();
      await to(334, 130);
      expect(sheet()).toHaveTextContent('It goes out without oil.');
    });

    // "Up to 3 doors can stand here" lay over the last page of SCP and did not go, the mouse at rest where it had pressed (2026-12-24).
    it('says nothing over the last page of what lay under a mouse at rest', async () => {
      await sit();
      const lamp = screen.getByText('3');
      under(lamp);
      point('pointermove', lamp, 320, 120);
      await act(() => new Promise((done) => { setTimeout(done, 330); }));
      expect(sheet()).toHaveTextContent('It goes out without oil.');
      moved = page([step(1, board(), { by: null, kind: 'over', label: 'conceded' })], { turn: null, moves: [], over: { won: false, cause: 'conceded', turns: 3 } });
      fireEvent.click(screen.getByRole('button', { name: 'End turn' }));
      expect(await screen.findByText('You lost', undefined, { timeout: 5000 })).toBeInTheDocument();
      point('pointermove', lamp, 323, 121); // the hand that pressed is not quite still
      await act(() => new Promise((done) => { setTimeout(done, 330); }));
      expect(sheet()).toBeNull();
    });

    // Depths' shields stand only while a boat is taken up, and no mouse could ask them (depths-9 and cats-9, 2026-12-24).
    it('asked by a mouse at rest with a card taken up by a click, it is told, and nothing else is', async () => {
      await sit();
      const bolt = screen.getByLabelText('Bolt'), lamp = document.querySelector('.lamp')!, imp = screen.getByLabelText('Imp');
      const rest = async (el: Element, x: number, y: number) => {
        under(el);
        point('pointermove', el, x, y);
        await act(() => new Promise((done) => { setTimeout(done, 330); }));
      };
      under(bolt);
      point('pointerdown', bolt, 510, 120);
      point('pointerup', bolt, 510, 120);
      expect(bolt.dataset.held).toBe('click');
      await rest(lamp, 320, 120);
      expect(sheet()).toHaveTextContent('It goes out without oil.');
      await rest(imp, 560, 120);
      expect(sheet()).toBeNull();
      expect(bolt.dataset.held).toBe('click');
      expect(moves()).toEqual([]);
    });

    // "Whatever lies under it, and whether or not it had something to explain" (the lead, 2026-12-23).
    it('a finger that has rested plays, answers and presses nothing when it is lifted: on a place that takes the card, a sign without words, the big button', async () => {
      first = page([step(0, board())], { moves: [move('bolt-fire', { source: 'bolt', placement: 'fire' }), MOVES[2]] });
      await sit();
      const bolt = screen.getByLabelText('Bolt'), big = () => document.querySelector('.t-end')!;
      const rest = async (el: Element) => {
        await hold(el, 20, 20);
        if (el === big()) await act(() => new Promise((done) => { setTimeout(done, 330); })); // a slow press is a press there
        point('pointerup', el, 20, 20, 'touch');
        fireEvent.click(el);
      };
      const tap = (el: Element, x = 20, y = 20) => {
        under(el);
        point('pointerdown', el, x, y, 'touch');
        point('pointerup', el, x, y, 'touch');
        fireEvent.click(el);
      };
      tap(bolt, 510, 120);
      expect(big()).toHaveTextContent('Put back');
      for (const el of ['[data-place=fire]', '.cloud', '.t-end']) {
        await rest(document.querySelector(el)!);
        expect([el, sheet(), bolt.dataset.held, moves()]).toEqual([el, null, 'tap', []]);
      }
      tap(big());
      expect([bolt.dataset.held, big().textContent]).toEqual([undefined, 'End turn']);
      await rest(big());
      expect(moves()).toEqual([]);
      tap(big());
      await waitFor(() => expect(moves()).toEqual(['end']));
    });

    // "Day next" told of the table that lies under it, and a mob's number of the one beside it (a critic, 2026-12-23).
    describe('of what lies on each other the uppermost is told, also where it lets the pointer through', () => {
      const drawn = (...all: Element[]) => { document.elementsFromPoint = () => all; };

      it('a sign over a card, to a finger and to a mouse, and the card again beside it', async () => {
        await sit();
        const imp = screen.getByLabelText('Imp'), lamp = document.querySelector('.lamp')!, read = () => sheet()?.getAttribute('aria-label') ?? sheet()?.textContent;
        drawn(lamp, imp);
        await hold(imp, 320, 120);
        expect(sheet()).toHaveTextContent('It goes out without oil.');
        point('pointerup', imp, 320, 120, 'touch');
        fireEvent.click(within(sheet()!).getByRole('button', { name: 'Close' }));
        expect(sheet()).toBeNull();
        point('pointerover', imp, 321, 121);
        point('pointermove', imp, 321, 121);
        await waitFor(() => expect(sheet()).toHaveTextContent('It goes out without oil.'));
        drawn(imp);
        point('pointermove', imp, 520, 121);
        await waitFor(() => expect(read()).toBe('Imp'));
      });

      it('the sign on a card first and then the card, to a finger and to a mouse, and beside the sign the card with all it wears', async () => {
        await sit();
        const imp = screen.getByLabelText('Imp'), health = imp.querySelector('.t-stat')!;
        health.setAttribute('data-say', 'At 0 it dies.');
        health.setAttribute('aria-label', 'Health 2');
        drawn(health, imp);
        point('pointerover', health, 520, 121);
        point('pointermove', health, 520, 121);
        const first = () => sheet()?.querySelector('.t-read-text')?.textContent;
        await waitFor(() => expect(first()).toBe('2 health. At 0 it dies.'));
        expect(sheet()).toHaveAttribute('aria-label', 'Imp');
        drawn(imp);
        point('pointermove', imp, 600, 240);
        await waitFor(() => expect(first()).toBe('At 0 it dies.')); // one of the signs it wears
        drawn(health, imp);
        await hold(health, 520, 120);
        expect(first()).toBe('2 health. At 0 it dies.');
      });

      it('what a card wears outside of itself is the card', async () => {
        await sit();
        const floor = document.querySelector('.t-board')!, health = screen.getByLabelText('Imp').querySelector('.t-stat')!;
        drawn(health, floor);
        await hold(floor, 20, 20);
        expect(sheet()).toHaveAttribute('aria-label', 'Imp');
      });
    });

    it('says the same under a mouse that rests on it, in place of the slip of the browser, and is gone with it', async () => {
      await sit();
      const bell = document.querySelector('.bell')!;
      const to = (el: Element, x: number, y: number) => { under(el); point('pointermove', el, x, y); };
      to(bell, 320, 220);
      expect(sheet()).toBeNull(); // only passed over
      expect(bell).not.toHaveAttribute('title');
      await waitFor(() => expect(sheet()).toHaveTextContent('Ends your turn'));
      to(document.querySelector('.t-board')!, 20, 20);
      expect(sheet()).toBeNull();
      expect(bell).toHaveAttribute('title', 'Ends your turn');
      to(document.querySelector('.lamp')!, 320, 120);
      fireEvent.contextMenu(document.querySelector('.lamp')!, { clientX: 320, clientY: 120 }); // held open, as a card is
      fireEvent.click(within(sheet()!).getByRole('button', { name: 'oil' }));
      expect(sheet()).toHaveTextContent('What a lamp burns.');
    });
  });

  // With one card read, the finger that was held on the next one only closed the first (2026-12-23).
  it('from a card that is read a finger goes straight to the next, and a tap beside it only closes it', async () => {
    await sit();
    const bolt = screen.getByLabelText('Bolt'), imp = screen.getByLabelText('Imp'), read = () => document.querySelector('.t-read')?.getAttribute('aria-label');
    const beside = (el: Element) => { document.elementsFromPoint = () => [document.querySelector('.t-read-shade'), el].filter((e) => e !== null); };
    under(bolt);
    point('pointerdown', bolt, 10, 200, 'touch');
    await waitFor(() => expect(read()).toBe('Bolt'));
    point('pointerup', window, 10, 200, 'touch');
    beside(imp);
    under(imp);
    point('pointerdown', document.querySelector('.t-read-shade')!, 300, 60, 'touch');
    expect(read()).toBeUndefined();
    await waitFor(() => expect(read()).toBe('Imp'));
    point('pointerup', window, 300, 60, 'touch');
    beside(bolt);
    under(bolt);
    point('pointerdown', document.querySelector('.t-read-shade')!, 10, 200, 'touch');
    point('pointerup', window, 10, 200, 'touch');
    expect([read(), bolt.dataset.held]).toEqual([undefined, undefined]);
  });

  // Reading a card and playing it were two holds: the card pulled while it was read stayed where it was (2026-12-23).
  it('a card that is read under a finger comes along when it is pulled, and what was read is gone', async () => {
    await sit();
    const bolt = screen.getByLabelText('Bolt');
    under(bolt);
    point('pointerdown', bolt, 10, 200, 'touch');
    await waitFor(() => expect(document.querySelector('.t-read')).not.toBeNull());
    point('pointermove', window, 14, 192, 'touch');
    expect(document.querySelector('.t-read')).not.toBeNull(); // a finger is never quite still
    under(document.querySelector('.t-board')!);
    point('pointermove', window, 40, 120, 'touch');
    expect(document.querySelector('.t-read')).toBeNull();
    expect(bolt.dataset.held).toBe('drag');
    point('pointercancel', window, 40, 120, 'touch');
    expect(moves()).toEqual([]);
  });

  // Depths on a phone, 24 December 2026: a boat of the hand had been read, then their Flagship; pulled from its plate, the boat came along and stayed
  // held, and the finger that went down on "Put back" came up on "End turn".
  it('what was read before does not come along with a later finger', async () => {
    await sit();
    const bolt = screen.getByLabelText('Bolt');
    under(bolt);
    point('pointerdown', bolt, 10, 200, 'touch');
    await waitFor(() => expect(document.querySelector('.t-read')).not.toBeNull());
    point('pointerup', window, 10, 200, 'touch');
    const plate = document.querySelector('.t-read')!;
    under(plate);
    point('pointerdown', plate, 30, 150, 'touch');
    point('pointermove', window, 60, 60, 'touch');
    expect(bolt.dataset.held).toBeUndefined();
    point('pointerup', window, 60, 60, 'touch');
  });

  it('a button that comes up under a finger already down is not pressed by it, however long that stays', async () => {
    const { useState } = await import('react');
    vi.mocked(loadGame).mockResolvedValue({ ...small, Board: function Turns() {
      const [back, setBack] = useState(true);
      return <><Small />{back ? <button type="button" onPointerDown={() => setBack(false)}>Back</button> : <MoveButton move={move('roar', { kind: 'power' })}>Roar</MoveButton>}</>;
    } });
    await sit();
    point('pointerdown', screen.getByText('Back'), 5, 5, 'touch');
    await act(() => new Promise((done) => { setTimeout(done, 400); }));
    const roar = screen.getByText('Roar');
    point('pointerup', roar, 5, 5, 'touch');
    fireEvent.click(roar, { detail: 1, clientX: 5, clientY: 5 });
    expect(moves()).toEqual([]);
    point('pointerdown', roar, 5, 5, 'touch');
    point('pointerup', roar, 5, 5, 'touch');
    fireEvent.click(roar, { detail: 1, clientX: 5, clientY: 5 });
    await waitFor(() => expect(moves()).toEqual(['roar']));
  });

  it('a button made anew under the press, with the same word, is pressed', async () => {
    const { useState } = await import('react');
    vi.mocked(loadGame).mockResolvedValue({ ...small, Board: function Anew() {
      const [n, setN] = useState(0);
      return <><Small /><div onPointerDown={() => setN(n + 1)}><MoveButton key={n} move={move('roar', { kind: 'power' })}>Roar</MoveButton></div></>;
    } });
    await sit();
    point('pointerdown', screen.getByText('Roar'), 5, 5, 'touch');
    const roar = screen.getByText('Roar');
    point('pointerup', roar, 5, 5, 'touch');
    fireEvent.click(roar, { detail: 1, clientX: 5, clientY: 5 });
    await waitFor(() => expect(moves()).toEqual(['roar']));
  });
  it('a click that lands beside the button that was pressed, since that was made anew, is a click on it', async () => {
    await sit();
    const end = screen.getByRole('button', { name: 'End turn' }), bar = document.querySelector('.t-controls')!;
    under(end);
    point('pointerdown', bar, 5, 5);
    fireEvent.click(bar, { detail: 1, clientX: 5, clientY: 5 });
    expect(moves()).toEqual([]);
    point('pointerdown', end, 5, 5);
    fireEvent.click(bar, { detail: 1, clientX: 5, clientY: 5 });
    await waitFor(() => expect(moves()).toEqual(['end']));
  });

  // The draft on a phone, 24 December 2026: under the hand there is a free strip, and Mulldrifter, let go there to be put back, was cast.
  it.each([['on the table', 300, ['rock']], ['on the hand', 640, []], ['under the hand', 740, []]])('a card let go %s', async (_, y, made) => {
    first = page([step(0, board())], { moves: [MOVES[0], move('rock', { source: 'rock' }), MOVES[2]] });
    await sit();
    const rock = screen.getByLabelText('Rock');
    const sizes = vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function rect(this: HTMLElement) { return this.matches('[data-hand]') ? new DOMRect(0, 600, 390, 100) : new DOMRect(0, 0, 0, 0); });
    under(rock);
    point('pointerdown', rock, 195, 640, 'touch');
    point('pointermove', window, 195, 400, 'touch');
    expect(rock.dataset.held).toBe('drag');
    under(document.querySelector('.t-board')!);
    point('pointermove', window, 195, y, 'touch');
    point('pointerup', window, 195, y, 'touch');
    sizes.mockRestore();
    await act(() => new Promise((done) => { setTimeout(done, 40); }));
    expect(moves()).toEqual(made);
  });

  // Whoever read one card and went on along the hand to the next aimed with the first, all the way across (SCP and Nine Fires on a phone, 2026-12-24).
  it('a finger that reads a card and goes on along the hand reads the next, and up out of it takes that one', async () => {
    await sit();
    const bolt = screen.getByLabelText('Bolt'), rock = screen.getByLabelText('Rock'), read = () => document.querySelector('.t-read')?.getAttribute('aria-label');
    under(bolt);
    point('pointerdown', bolt, 10, 200, 'touch');
    await waitFor(() => expect(read()).toBe('Bolt'));
    under(rock);
    point('pointermove', window, 60, 196, 'touch');
    expect([read(), bolt.dataset.held]).toEqual(['Rock', undefined]);
    under(bolt);
    point('pointermove', window, 12, 198, 'touch');
    expect(read()).toBe('Bolt');
    point('pointermove', window, 14, 120, 'touch');
    expect([read(), bolt.dataset.held]).toEqual([undefined, 'drag']);
    point('pointercancel', window, 14, 120, 'touch');
    expect(moves()).toEqual([]);
  });

  // One's own figure, no card: rested on, its number was explained, and from then on it stayed where it was however far the finger went (Minecraft, 2026-12-24).
  it('what is no card comes along too when it is pulled while a sign on it is explained', async () => {
    const strike = move('strike', { kind: 'attack', source: 'me', targets: ['imp'] });
    vi.mocked(loadGame).mockResolvedValue({ ...small, Board: function Figure() {
      const { bind } = usePlay();
      return <><Small /><div ref={bind('thing:me')} data-thing="me"><i className="fist" data-say="You strike for 1">1</i></div></>;
    } });
    first = page([step(0, board())], { moves: [...MOVES, strike] });
    await sit();
    const fist = document.querySelector('.fist')!;
    under(fist);
    document.elementsFromPoint = () => [fist];
    point('pointerdown', fist, 200, 400, 'touch');
    await waitFor(() => expect(document.querySelector('.t-read')).toHaveTextContent('You strike for 1'));
    under(document.querySelector('.t-board')!);
    point('pointermove', window, 190, 300, 'touch');
    expect(document.querySelector('.t-read')).toBeNull();
    Reflect.deleteProperty(document, 'elementsFromPoint');
    under(screen.getByLabelText('Imp'));
    point('pointermove', window, 180, 200, 'touch');
    point('pointerup', window, 180, 200, 'touch');
    await waitFor(() => expect(moves()).toEqual(['strike']));
  });

  // Taken up on a phone, the first card of the hand lay over one's own life, and the reason why another cannot be played over the button beside it (2026-12-23).
  describe('what is said and what is held under a finger leaves free what one needs', () => {
    const LIFE = new DOMRect(2, 600, 100, 72), END = new DOMRect(200, 640, 180, 50), UP = new DOMRect(4, 612, 132, 183);
    const box = (el: Element) => (el.matches('.t-hand-card') ? UP : el.matches('.life') ? LIFE : el.matches('.t-controls > *') ? END : new DOMRect(0, 0, 0, 0));
    const meets = (a: DOMRect, b: DOMRect) => Math.min(a.right, b.right) > Math.max(a.left, b.left) && Math.min(a.bottom, b.bottom) > Math.max(a.top, b.top);
    beforeEach(() => {
      vi.stubGlobal('innerWidth', 390);
      vi.stubGlobal('innerHeight', 844);
      vi.stubGlobal('DOMMatrix', class { a = 1; e = 0; f = 0; });
      vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function rect(this: HTMLElement) { return box(this); });
      vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function wide(this: HTMLElement) { return this.matches('.t-hand-card') ? 88 : this.matches('.t-note') ? 160 : 0; });
      vi.spyOn(HTMLElement.prototype, 'offsetHeight', 'get').mockImplementation(function high(this: HTMLElement) { return this.matches('.t-hand-card') ? 122 : this.matches('.t-note') ? 40 : 0; });
      vi.mocked(loadGame).mockResolvedValue({ ...small, Board: () => <><Stat of="you.life" className="life" /><Small /></> });
    });
    afterEach(() => { vi.restoreAllMocks(); });

    it('your life, under the card that is taken up; put back, that lies where it lay', async () => {
      await sit();
      const bolt = screen.getByLabelText('Bolt');
      under(bolt);
      point('pointerdown', bolt, 40, 760, 'touch');
      point('pointerup', window, 40, 760, 'touch');
      expect(bolt.dataset.held).toBe('tap');
      const [, x, y, size] = /translate\((.+)px, (.+)px\) scale\((.+)\)/.exec(bolt.style.transform)!.map(Number);
      const middle = { x: UP.x + UP.width / 2 + x, y: UP.y + UP.height / 2 + y };
      expect(meets(new DOMRect(middle.x - 44 * size, middle.y - 61 * size, 88 * size, 122 * size), LIFE)).toBe(false);
      fireEvent.keyDown(window, { key: 'Escape' });
      expect(bolt.style.transform).toBe('');
    });

    it('the button, beside why a card cannot be played', async () => {
      await sit();
      const rock = screen.getByLabelText('Rock');
      under(rock);
      point('pointerdown', rock, 40, 760, 'touch');
      point('pointerup', window, 40, 760, 'touch');
      const note = await screen.findByText('Needs 3 mana'), at = new DOMRect(parseFloat(note.style.left), parseFloat(note.style.top), 160, 40);
      expect([meets(at, END), meets(at, LIFE)]).toEqual([false, false]);
    });

    // It stood in the window's upper left corner, over the game's name, whenever the mouse had lain on the card before (critic-9c, 2026-12-24).
    it('why a card cannot be played stands at that card, also when the mouse has read it first', async () => {
      vi.mocked(loadGame).mockResolvedValue({ ...small, refusal: (own) => own[0].why_not!, Board: () => <><Stat of="you.life" className="life" /><Small /></> });
      await sit();
      const rock = screen.getByLabelText('Rock'), field = screen.getByLabelText('Your field');
      const note = () => document.querySelector<HTMLElement>('.t-note');
      under(rock);
      point('pointerover', rock, 40, 760);
      point('pointermove', rock, 40, 760);
      await act(() => new Promise((done) => { setTimeout(done, 330); }));
      point('pointerdown', rock, 40, 760);
      point('pointerup', window, 40, 760);
      under(field);
      point('pointermove', window, 200, 300);
      point('pointerover', field, 200, 300);
      await waitFor(() => expect(note()).toHaveTextContent('Needs 3 mana'));
      expect(note()!.style.top).not.toBe('');
    });

    // The card that was read is large and high up when it is pulled, and on its way back while its reason is put down: that stood a hand's breadth above it (2026-12-24).
    it('and where the card goes back to, not where it was read', async () => {
      vi.mocked(loadGame).mockResolvedValue({ ...small, refusal: (own) => own[0].why_not!, Board: () => <><Stat of="you.life" className="life" /><Small /></> });
      await sit();
      const rock = screen.getByLabelText('Rock'), back = { currentTime: 0 };
      rock.getAnimations = () => [back as unknown as Animation];
      rock.getBoundingClientRect = () => (back.currentTime ? new DOMRect(300, 700, 90, 120) : new DOMRect(200, 300, 300, 400));
      under(document.querySelector('.t-board')!);
      point('pointerdown', rock, 340, 760);
      point('pointermove', window, 340, 500);
      await waitFor(() => expect(document.querySelector('.t-note')).toHaveTextContent('Needs 3 mana'));
      expect(parseFloat(document.querySelector<HTMLElement>('.t-note')!.style.top)).toBeGreaterThan(600);
    });
  });

  // On a slow phone the card's sheet opened under a drag, and the drag was lost (2026-12-22).
  it('a card pulled at once is dragged, however late the page hears of it', async () => {
    await sit();
    const bolt = screen.getByLabelText('Bolt'), late: FrameRequestCallback[] = [];
    const picture = vi.spyOn(window, 'requestAnimationFrame').mockImplementation((then) => late.push(then)); // the next one is long in coming
    point('pointerdown', bolt, 10, 200, 'touch');
    await act(() => new Promise((done) => { setTimeout(done, 470); }));
    under(document.querySelector('.t-board')!);
    point('pointermove', window, 60, 20, 'touch');
    picture.mockRestore();
    act(() => late.forEach((then) => then(performance.now())));
    expect(document.querySelector('.t-read')).toBeNull();
    expect(bolt.dataset.held).toBe('drag');
  });

  // On a slow phone a tap opened the card's sheet, and the next tap only closed it again (2026-12-22).
  it.each([['a tap', 90, 'tap'], ['a long press', 700, undefined]])('%s is known by when the finger went up, not by when the page hears of it', async (_, held, by) => {
    await sit();
    const bolt = screen.getByLabelText('Bolt'), t0 = performance.now();
    const at = (type: string, on: Element | Window, ms: number) => {
      const e = new PointerEvent(type, { bubbles: true, cancelable: true, clientX: 10, clientY: 200, button: 0, pointerType: 'touch', pointerId: 1 });
      Object.defineProperty(e, 'timeStamp', { value: t0 + ms });
      fireEvent(on, e);
    };
    under(bolt);
    at('pointerdown', bolt, 0);
    await waitFor(() => expect(document.querySelector('.t-read')).not.toBeNull());
    at('pointerup', window, held);
    expect(document.querySelector('.t-read') === null).toBe(by !== undefined);
    expect(bolt.dataset.held).toBe(by);
  });

  // A fourth door before a cell slid back without a word (2026-12-22).
  it('a card let go over a place that will not have it says why', async () => {
    first = page([step(0, board())], { moves: [...MOVES, move('bolt-fire', { source: 'bolt', placement: 'fire', why_not: 'The fire is full' })] });
    await sit();
    under(document.querySelector('[data-place=fire]')!);
    point('pointerdown', screen.getByLabelText('Bolt'), 10, 200);
    point('pointermove', window, 400, 400);
    point('pointerup', window, 400, 400);
    expect(await screen.findByText('The fire is full')).toBeInTheDocument();
    expect(moves()).toEqual([]);
  });

  // Finance on a phone, 2026-12-23: a Trader held over the coin, which would not have it, went to the pump beside it.
  it('a place that is meant when it is pointed at says no itself, and the lit one beside it does not take the card', async () => {
    first = page([step(0, board())], { moves: [move('bolt-fire', { source: 'bolt', placement: 'fire' }), move('bolt-tray', { source: 'bolt', placement: 'tray', why_not: 'Not before tomorrow' })] });
    await sit();
    const bolt = screen.getByLabelText('Bolt');
    under(bolt);
    point('pointerdown', bolt, 10, 200, 'touch');
    under(document.querySelector('[data-place=tray]')!);
    for (const y of [150, 100, 5]) point('pointermove', window, 8, y, 'touch');
    await screen.findByText('Not before tomorrow');
    point('pointerup', window, 8, 5, 'touch');
    await waitFor(() => expect(bolt.dataset.held).toBeUndefined());
    expect(moves()).toEqual([]);
  });

  it('a card let go over nothing it can hit goes back, and nothing is sent', async () => {
    await sit();
    under(screen.getByLabelText('Rock'));
    point('pointerdown', screen.getByLabelText('Bolt'), 10, 200);
    point('pointermove', window, 400, 400);
    expect(screen.getByLabelText('Bolt').dataset.held).toBe('drag');
    point('pointerup', window, 400, 400);
    expect(screen.getByLabelText('Bolt').dataset.held).toBeUndefined();
    expect(moves()).toEqual([]);
  });

  // It stood on for a second over a creature's number, when the card was long back in the hand (critic-6b, Magic, 2026-12-23).
  it('that a card asks for its target is said only while it is held', async () => {
    await sit();
    const said = () => document.querySelector('.t-note')?.textContent, field = screen.getByLabelText('Your field');
    screen.getByLabelText('Your hand').getBoundingClientRect = () => new DOMRect(0, 400, 600, 100);
    point('pointerdown', screen.getByLabelText('Bolt'), 10, 450);
    under(field);
    point('pointermove', window, 300, 200);
    point('pointerup', window, 300, 200);
    await waitFor(() => expect(said()).toBe('Choose what it goes for, or put it back'));
    fireEvent.keyDown(window, { key: 'Escape' });
    await waitFor(() => expect(screen.getByLabelText('Bolt').dataset.held).toBeUndefined());
    expect(said()).toBeUndefined();
  });

  // The owner: "If I pick a card I should be able to drop it back in my hand unless I've moved it into the play area".
  // SCP: "Break in past one door" let go on the cell behind the door went back without a word (2026-12-24).
  describe('a place that answers for another one', () => {
    const drag = (el: Element, type = 'mouse', card = 'Bolt') => {
      point('pointerdown', screen.getByLabelText(card), 10, 200, type);
      under(el);
      point('pointermove', window, 40, 100, type);
      point('pointermove', window, 50, 20, type);
      point('pointerup', window, 50, 20, type);
    };
    const said = () => document.querySelector('.t-note')?.textContent;
    beforeEach(() => {
      vi.mocked(loadGame).mockResolvedValue({ ...small, leads: (spot, spots) => (spot === 'place:field' ? [...spots.keys()][0] ?? null : null) });
    });

    it.each(['mouse', 'touch'])('takes the card as that one does: %s', async (type) => {
      await sit();
      drag(screen.getByLabelText('Your field'), type);
      await waitFor(() => expect(moves()).toEqual(['bolt-imp']));
    });

    it('gives the reason of that one, and where nothing has a reason it is said where the card goes', async () => {
      const den = move('no', { source: 'bolt', targets: ['rock'], why_not: 'Not this one' });
      first = page([step(0, board())], { moves: [MOVES[0], move('rock-kiln', { source: 'rock', placement: 'kiln' }), den] });
      vi.mocked(loadGame).mockResolvedValue({ ...small, leads: (spot, spots) => (spot === 'place:field' && spots.has('thing:rock') ? 'thing:rock' : null), elsewhere: () => 'This goes into the kiln' });
      await sit();
      drag(screen.getByLabelText('Your field'));
      await waitFor(() => expect(said()).toBe('Not this one'));
      fireEvent.keyDown(window, { key: 'Escape' });
      drag(screen.getByLabelText('Their field'), 'mouse', 'Rock');
      await waitFor(() => expect(said()).toBe('This goes into the kiln'));
      expect(moves()).toEqual([]);
    });
  });

  // A Burst Lightning let go in the middle of the table burned one's own Hired Claw, which lay there (2026-12-24, Magic).
  it('a card let go on what one hardly ever means asks for whom it is, and a press there does it', async () => {
    vi.mocked(loadGame).mockResolvedValue({ ...small, asksFirst: (m) => m.targets[0] === 'imp' });
    await sit();
    const imp = screen.getByLabelText('Imp');
    point('pointerdown', screen.getByLabelText('Bolt'), 10, 200);
    under(imp);
    point('pointermove', window, 40, 100);
    point('pointermove', window, 50, 20);
    point('pointerup', window, 50, 20);
    await waitFor(() => expect(document.querySelector('.t-note')?.textContent).toBe('Choose what it goes for, or put it back'));
    expect([screen.getByLabelText('Bolt').dataset.held, moves()]).toEqual(['click', []]);
    point('pointerdown', imp, 50, 20);
    point('pointerup', imp, 50, 20);
    await waitFor(() => expect(moves()).toEqual(['bolt-imp']));
  });

  describe('a click or a tap never spends a card', () => {
    const cards = { ...board().cards, cub: { name: 'Cub', health: 2 }, owl: { name: 'Owl' } };
    const all = [
      move('bolt-imp', { source: 'bolt', targets: ['imp'] }), move('rock', { source: 'rock' }), move('owl', { source: 'owl', placement: 'field' }),
      move('roar', { source: 'cub', kind: 'power' }), move('cub-imp', { source: 'cub', targets: ['imp'] }),
      move('dig', { source: 'cub', placement: 'field' }), move('end', { kind: 'end_turn' }),
    ];
    const press = (el: Element, type: string, x = 30, y = 200) => { under(el); point('pointerdown', el, x, y, type); point('pointerup', window, x, y, type); };
    const table = () => document.querySelector('.t-board')!;
    beforeEach(() => { first = page([step(0, board({ cards, you: { hand: ['bolt', 'rock', 'owl'], units: ['cub'] } }))], { moves: all }); });

    it.each(['mouse', 'touch'])('whatever is pressed, once or again and again: %s', async (type) => {
      await sit();
      const things = [...document.querySelectorAll('[data-thing]')];
      expect(things).toHaveLength(5);
      for (const el of things.filter((t) => t.getAttribute('data-thing') !== 'imp')) {
        for (let i = 0; i < 3; i++) press(el, type);
        press(el, type, 33, 203);
        fireEvent.keyDown(window, { key: 'Escape' });
      }
      expect(moves()).toEqual([]);
    });

    it('nor when it is a thing asked for: the first click points it out, the button or a second one gives it', async () => {
      first = page([step(0, board())], { moves: [move('take-imp', { kind: 'pick', targets: ['imp'] }), move('take-rock', { kind: 'pick', targets: ['rock'] })] });
      render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
      await waitFor(() => expect(screen.getByLabelText('Imp').dataset.can).toBe('spot'));
      press(screen.getByLabelText('Rock'), 'mouse');
      press(screen.getByLabelText('Imp'), 'mouse');
      expect(moves()).toEqual([]);
      fireEvent.click(await screen.findByText('take-imp'));
      await waitFor(() => expect(moves()).toEqual(['take-imp']));
    });

    // On a phone a card of Magic's hand that was one too many took back the one chosen beside it (2026-12-22).
    it('nor another than the one touched, when that one cannot be had now', async () => {
      first = page([step(0, board())], { moves: [move('back-imp', { kind: 'mark', targets: ['imp'] }), move('rock', { kind: 'mark', targets: ['rock'], why_not: 'Only 1' })] });
      render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
      await waitFor(() => expect(screen.getByLabelText('Imp').dataset.can).toBe('spot'));
      screen.getByLabelText('Imp').getBoundingClientRect = () => new DOMRect(40, 180, 60, 80);
      press(screen.getByLabelText('Rock'), 'touch');
      expect(await screen.findByText('Only 1')).toBeTruthy();
      expect(moves()).toEqual([]);
    });

    it('nor by a tap that was on its way when the question came up, nor by two quick ones on a slow page', async () => {
      const tapAt = (el: Element, at: number) => {
        under(el);
        const down = new PointerEvent('pointerdown', { bubbles: true, clientX: 30, clientY: 200, button: 0, pointerType: 'touch', pointerId: 1 });
        Object.defineProperty(down, 'timeStamp', { value: at });
        fireEvent(el, down);
        point('pointerup', window, 30, 200, 'touch');
      };
      moved = page([step(1, board())], { moves: [move('take-imp', { kind: 'pick', targets: ['imp'] })] });
      await sit();
      press(screen.getByLabelText('Rock'), 'touch');
      press(table(), 'touch', 300, 20);
      await waitFor(() => expect(screen.getByLabelText('Imp').dataset.can).toBe('spot'));
      const imp = screen.getByLabelText('Imp'), now = performance.now();
      tapAt(imp, now - 1000);
      tapAt(imp, now + 1000);
      tapAt(imp, now + 1100);
      expect(moves()).toEqual(['rock']);
      tapAt(imp, now + 2000);
      await waitFor(() => expect(moves()).toEqual(['rock', 'take-imp']));
    });

    // "Which of them do you burn?": the second tap on the card put it back, and nothing said how to give the answer (2026-12-22).
    describe.each(['pick', 'promote'])('a card that answers a question by going somewhere itself (%s)', (kind) => {
      const tapAt = (el: Element, at: number, type = 'touch') => {
        under(el);
        const down = new PointerEvent('pointerdown', { bubbles: true, clientX: 30, clientY: 200, button: 0, pointerType: type, pointerId: 1 });
        Object.defineProperty(down, 'timeStamp', { value: at });
        fireEvent(el, down);
        point('pointerup', window, 30, 200, type);
      };
      const asked = async () => {
        first = page([step(0, board())], { moves: [move('burn-rock', { kind, source: 'rock', placement: 'fire' }), move('burn-bolt', { kind, source: 'bolt', placement: 'fire' })] });
        render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
        await waitFor(() => expect(screen.getByLabelText('Rock').dataset.can).toBe('spot'));
        return screen.getByLabelText('Rock');
      };

      it.each(['mouse', 'touch'])('is given by a second touch on it, not by two quick ones: %s', async (type) => {
        const rock = await asked(), now = performance.now();
        tapAt(rock, now + 1000, type);
        tapAt(rock, now + 1100, type);
        expect(moves()).toEqual([]);
        expect(screen.getByText('burn-rock')).toBeInTheDocument();
        tapAt(rock, now + 2000, type);
        await waitFor(() => expect(moves()).toEqual(['burn-rock']));
      });

      // Touched low down, a card rose from under the finger, and the one beside it was pointed out (2026-12-22).
      it('is the card that was touched, though it rises and the one beside it is nearer then', async () => {
        const rock = await asked(), hand = screen.getByLabelText('Your hand');
        rock.getBoundingClientRect = () => new DOMRect(10, 60, 90, 120);
        screen.getByLabelText('Bolt').getBoundingClientRect = () => new DOMRect(-64, 100, 90, 120);
        under(hand);
        point('pointerdown', rock, 30, 200, 'touch');
        point('pointerup', window, 30, 200, 'touch');
        expect(screen.getByText('burn-rock')).toBeInTheDocument();
      });

      it('is given by a touch on where it goes, which is lit', async () => {
        const rock = await asked(), fire = document.querySelector('[data-place=fire]')!;
        tapAt(fire, performance.now() + 900);
        expect(moves()).toEqual([]);
        tapAt(rock, performance.now() + 1000);
        expect(fire).toHaveAttribute('data-can', 'spot');
        tapAt(fire, performance.now() + 1100);
        await waitFor(() => expect(moves()).toEqual(['burn-rock']));
      });

      it('can be dragged there, and let go over the hand it is not given', async () => {
        const rock = await asked(), fire = document.querySelector('[data-place=fire]')!, hand = screen.getByLabelText('Your hand');
        hand.getBoundingClientRect = () => new DOMRect(0, 250, 600, 100);
        for (const [to, y] of [[hand, 300], [fire, 20]] as const) {
          point('pointerdown', rock, 30, 300);
          under(to);
          point('pointermove', window, 300, y);
          point('pointerup', window, 300, y);
          if (to === hand) expect(moves()).toEqual([]);
        }
        await waitFor(() => expect(moves()).toEqual(['burn-rock']));
      });
    });

    // In Yu-Gi-Oh! on a phone nothing said how to fire a trap: its second touch and the only button put it back (2026-12-22).
    describe('raised while their move waits for an answer', () => {
      const answers = [move('bolt-imp', { kind: 'answer', source: 'bolt', targets: ['imp'] }), move('rock', { kind: 'answer', source: 'rock' }), move('let it be', { kind: 'pass' })];
      const tapAt = (el: Element, at: number, type: string) => {
        under(el);
        const down = new PointerEvent('pointerdown', { bubbles: true, clientX: 30, clientY: 200, button: 0, pointerType: type, pointerId: 1 });
        Object.defineProperty(down, 'timeStamp', { value: at });
        fireEvent(el, down);
        point('pointerup', window, 30, 200, type);
      };
      const asked = async (more: Partial<Page> = {}, active: 'you' | 'foe' = 'foe') => {
        first = page([step(0, board({ active }))], { ask: 'respond', moves: answers, ...more });
        await sit();
        return screen.getByLabelText('Rock');
      };

      it.each(['mouse', 'touch'])('a card that needs no target is given by a second touch on it, not by two quick ones: %s', async (type) => {
        const rock = await asked(), now = performance.now();
        tapAt(rock, now + 1000, type);
        tapAt(rock, now + 1100, type);
        expect(moves()).toEqual([]);
        expect(rock.dataset.held).toBeDefined();
        tapAt(rock, now + 2000, type);
        await waitFor(() => expect(moves()).toEqual(['rock']));
      });

      it('the big button gives it, and the one beside it puts it back', async () => {
        const rock = await asked();
        tapAt(rock, performance.now(), 'touch');
        fireEvent.click(await screen.findByText('Put back'));
        expect(rock.dataset.held).toBeUndefined();
        expect(screen.getByText('let it be')).toBeInTheDocument();
        tapAt(rock, performance.now() + 1000, 'touch');
        fireEvent.click(await screen.findByText('rock'));
        await waitFor(() => expect(moves()).toEqual(['rock']));
      });

      it('shows what it does, though the board had been showing what comes of letting it be', async () => {
        const Resting = () => { // as the question in Yu-Gi-Oh! does
          const { table, aimed, hold, rest } = usePlay(), pass = table.moves.find((m) => m.kind === 'pass');
          useEffect(() => { if (pass && !aimed && !hold) rest(pass); }, [pass, aimed, hold, rest]);
          return <Small />;
        };
        vi.mocked(loadGame).mockResolvedValue({ ...small, Board: Resting });
        const rock = await asked(), looked = () => sent.filter((s) => s.path.endsWith('/preview')).map((s) => s.body.move);
        await waitFor(() => expect(looked()).toEqual(['let it be']));
        tapAt(rock, performance.now(), 'touch');
        await waitFor(() => expect(looked()).toEqual(['let it be', 'rock']));
      });

      it('one that is aimed has its button once a finger has pointed out what at', async () => {
        await asked();
        tapAt(screen.getByLabelText('Bolt'), performance.now(), 'touch');
        expect(screen.queryByText('bolt-imp')).toBeNull();
        tapAt(screen.getByLabelText('Imp'), performance.now() + 1000, 'touch');
        fireEvent.click(await screen.findByText('bolt-imp'));
        await waitFor(() => expect(moves()).toEqual(['bolt-imp']));
      });

      it.each(['main', 'respond'])('but on your own turn, with nothing of theirs to answer, it goes back (%s)', async (ask) => {
        const rock = await asked({ ask }, 'you'), now = performance.now();
        tapAt(rock, now + 1000, 'touch');
        tapAt(rock, now + 2000, 'touch');
        expect(rock.dataset.held).toBeUndefined();
        expect(moves()).toEqual([]);
      });
    });

    it.each(['Rock', 'Owl'])('%s let go over the hand or where it was goes back; on the table it is played', async (name) => {
      await sit();
      const card = screen.getByLabelText(name);
      const drag = (to: Element, x: number, y: number) => {
        under(card);
        point('pointerdown', card, 30, 300);
        under(to);
        point('pointermove', window, x, y);
        point('pointerup', window, x, y);
      };
      const hand = screen.getByLabelText('Your hand');
      hand.getBoundingClientRect = () => new DOMRect(0, 250, 600, 100);
      for (const [to, x, y] of [[hand, 300, 300], [table(), 40, 285], [table(), 300, 260]] as const) {
        drag(to, x, y);
        expect(card.dataset.held).toBeUndefined();
      }
      expect(moves()).toEqual([]);
      drag(table(), 300, 100);
      await waitFor(() => expect(moves()).toEqual([name.toLowerCase()]));
    });

    // A blocker in Magic could not be taken back: others stood where it was let go, and the hand's box reaches up there (2026-12-22).
    it('a unit let go on a lit place goes there, though another stands on it and the hand begins there; a card goes back', async () => {
      await sit();
      screen.getByLabelText('Your hand').getBoundingClientRect = () => new DOMRect(0, 250, 600, 100);
      screen.getByLabelText('Your field').getBoundingClientRect = () => new DOMRect(0, 100, 600, 200);
      for (const [name, sends] of [['Owl', []], ['Cub', ['dig']]] as const) {
        const own = screen.getByLabelText(name);
        under(own);
        point('pointerdown', own, 30, 340);
        under(screen.getByLabelText('Rock'));
        point('pointermove', window, 300, 270);
        point('pointerup', window, 300, 270);
        await act(() => new Promise((done) => { setTimeout(done, 0); }));
        expect(moves()).toEqual(sends);
      }
    });

    // Cats draws its own hand: a cat let go over the others, or on "Put back", was played (2026-12-22).
    it('let go over a hand the board draws itself, or on the button that puts it back, it goes back', async () => {
      await sit();
      const card = screen.getByLabelText('Rock');
      const own = document.createElement('div');
      own.dataset.hand = '';
      table().append(own);
      for (const to of [() => own, () => screen.getByText('Put back')]) {
        under(card);
        point('pointerdown', card, 30, 300);
        under(table());
        point('pointermove', window, 300, 100);
        under(to());
        point('pointermove', window, 400, 300);
        point('pointerup', window, 400, 300);
        expect(card.dataset.held).toBeUndefined();
      }
      expect(moves()).toEqual([]);
    });

    it.each([[60, 'drag'], [160, undefined]])('a finger that goes %i aside and 40 up out of the hand: %s', async (aside, held) => {
      await sit();
      const card = screen.getByLabelText('Rock');
      under(card);
      point('pointerdown', card, 30, 300, 'touch');
      point('pointermove', window, 30 + aside, 260, 'touch');
      expect(card.dataset.held).toBe(held);
    });

    // Pulled flat from the right half of a hand to a place on the left, another card was taken, or none (a stranger, 2026-12-22).
    it.each([
      ['flat in a straight line takes the card it began on, though it passes over another', [[100, 276], [165, 252], [230, 228], [310, 198], [340, 186]], 'Bolt'],
      ['along the hand and then up takes the card it had come to', [[70, 299], [120, 300], [160, 300], [162, 260], [163, 215], [163, 180], [164, 150]], 'Rock'],
      ['along the hand takes none', [[70, 299], [120, 300], [160, 296], [190, 290]], null],
    ] as const)('a finger that goes %s', async (_, way, taken) => {
      await sit();
      const [bolt, rock] = ['Bolt', 'Rock'].map((name) => screen.getByLabelText(name));
      vi.spyOn(screen.getByLabelText('Your hand'), 'getBoundingClientRect').mockReturnValue(new DOMRect(0, 200, 390, 110));
      document.elementFromPoint = (x, y) => (y < 200 ? document.querySelector('.t-board')! : x < 110 ? bolt : rock);
      point('pointerdown', bolt, 30, 300, 'touch');
      way.forEach(([x, y]) => point('pointermove', window, x, y, 'touch'));
      expect([bolt, rock].filter((card) => card.dataset.held === 'drag').map((card) => card.getAttribute('aria-label'))).toEqual(taken ? [taken] : []);
    });

    it.each(['mouse', 'touch'])('lifted by one, it is played by a second on the table: %s', async (type) => {
      await sit();
      press(screen.getByLabelText('Rock'), type, 30, 300);
      expect(moves()).toEqual([]);
      press(table(), type, 200, 80);
      await waitFor(() => expect(moves()).toEqual(['rock']));
    });

    // In SCP on a phone the second of two quick taps fell between the card, on its way up, and the hand, and played it (2026-12-22).
    it('a second tap that falls between the lifted card and the hand puts it back', async () => {
      await sit();
      const card = screen.getByLabelText('Rock');
      screen.getByLabelText('Your hand').getBoundingClientRect = () => new DOMRect(0, 250, 390, 100);
      press(card, 'touch', 30, 300);
      card.getBoundingClientRect = () => new DOMRect(0, 60, 110, 150);
      press(table(), 'touch', 30, 230);
      expect(card.dataset.held).toBeUndefined();
      expect(moves()).toEqual([]);
    });

    // Iono shows a hand of other cards, the row closes up, and a second quick touch beside the card that had slid away played it
    // (2026-12-22). Pokemon, Cats and Clankers draw their own hand, so nothing here says where that is.
    it('a second tap where the lifted card was a moment ago puts it back, though it has slid aside', async () => {
      await sit();
      const card = screen.getByLabelText('Rock');
      press(card, 'touch', 240, 300);
      card.getBoundingClientRect = () => new DOMRect(100, 60, 110, 150);
      press(table(), 'touch', 240, 90);
      expect(card.dataset.held).toBeUndefined();
      expect(moves()).toEqual([]);
    });

    // Half a second on "End turn" did nothing: a finger that rests there looks at what it would do. A slow press is a press (2026-12-24).
    it.each([[550, ['end']], [900, []]])('a finger that rests on the big button for %i ms', async (ms, made) => {
      await sit();
      await act(async () => { await new Promise((ok) => setTimeout(ok, 320)); }); // the button is not new any more
      const end = screen.getByRole('button', { name: 'End turn' });
      point('pointerdown', end, 300, 300, 'touch');
      await act(async () => { await new Promise((ok) => setTimeout(ok, ms)); });
      point('pointerup', end, 300, 300, 'touch');
      fireEvent(end, new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));
      await act(async () => { await new Promise((ok) => setTimeout(ok, 60)); });
      expect(moves()).toEqual(made);
    });

    // A card that goes back into the hand leaves what lay under it: the browser gave its click to the pile there, and that opened (2026-12-24).
    it('the click of a finger that touched a card is none on the button that lies there by then', async () => {
      await sit();
      const end = () => screen.getByRole('button', { name: 'End turn' }), click = () => fireEvent(end(), new MouseEvent('click', { bubbles: true, cancelable: true, detail: 1 }));
      await act(async () => { await new Promise((ok) => setTimeout(ok, 320)); }); // the button is not new any more
      press(screen.getByLabelText('Imp'), 'touch', 30, 40);
      click();
      expect(moves()).toEqual([]);
      press(end(), 'touch', 300, 300);
      click();
      await waitFor(() => expect(moves()).toEqual(['end']));
    });

    // A blocker aimed at another attacker made the row slide, and the second touch fell on its neighbour, again and again (2026-12-22).
    it('a second touch in the same place gives it to what the first aimed at, though that has slid away', async () => {
      first = page([step(0, board({ foe: { life: 9, units: ['imp', 'cub'] }, cards }))], { moves: [MOVES[0], move('bolt-cub', { source: 'bolt', targets: ['cub'] })] });
      await sit();
      press(screen.getByLabelText('Bolt'), 'touch', 30, 300);
      press(screen.getByLabelText('Imp'), 'touch', 200, 80);
      expect(moves()).toEqual([]);
      press(screen.getByLabelText('Cub'), 'touch', 203, 84);
      await waitFor(() => expect(moves()).toEqual(['bolt-imp']));
    });

    // A creature sent to attack wanted a third touch (2026-12-22): its place was not known for the open board it had been shown on.
    it('lifted by a touch, it goes to the only place there is by the next', async () => {
      first = page([step(0, board())], { moves: [move('go', { source: 'rock', placement: 'field' })] });
      await sit('Rock');
      press(screen.getByLabelText('Rock'), 'touch', 30, 300);
      press(screen.getByLabelText('Your field'), 'touch', 200, 80);
      await waitFor(() => expect(moves()).toEqual(['go']));
    });
  });

  it('a card let go on its own ghost, where it is shown to go, is played', async () => {
    first = page([step(0, board())], { moves: [MOVES[0], move('rock', { source: 'rock' }), MOVES[2]] });
    preview = { ok: true, sure: true, board: board({ you: { hand: ['bolt'], units: ['rock'] } }) };
    await sit('Rock');
    under(document.querySelector('.t-board')!);
    point('pointerdown', screen.getByLabelText('Rock'), 10, 200);
    point('pointermove', window, 40, 100);
    point('pointermove', window, 50, 20);
    await waitFor(() => expect(document.querySelector('[data-ghost]')).toHaveAccessibleName('Rock'));
    under(document.querySelector('[data-ghost]')!);
    point('pointermove', window, 52, 24);
    point('pointerup', window, 52, 24);
    await waitFor(() => expect(moves()).toEqual(['rock']));
  });

  it('a unit put down that asks for a target stands where it was put, nothing else moves, and a click beside keeps it in hand', async () => {
    const units = { units: ['imp', 'elf'] };
    const cards = { ...board().cards, elf: { name: 'Elf', health: 1 }, hound: { name: 'Hound', health: 1 } };
    first = page([step(0, board({ cards }, units))], { moves: ['imp', 'elf'].map((t) => move(`rock-${t}`, { source: 'rock', placement: 'field', targets: [t] })) });
    preview = { ok: true, sure: true, board: board({ cards, you: { hand: ['bolt'], units: ['rock'] } }, { units: ['hound', 'imp', 'elf'] }) };
    await sit('Rock');
    const field = screen.getByLabelText('Your field');
    point('pointerdown', screen.getByLabelText('Rock'), 10, 200);
    under(field);
    point('pointermove', window, 40, 100);
    point('pointerup', window, 40, 100);
    await waitFor(() => expect(field.querySelector('[data-ghost]')).toHaveAccessibleName('Rock'));
    under(screen.getByLabelText('Elf'));
    point('pointermove', window, 50, 20);
    await waitFor(() => expect(sent[sent.length - 1]?.body.move).toBe('rock-elf'));
    await act(() => new Promise((done) => setTimeout(done, 20)));
    expect(screen.queryByLabelText('Hound')).toBeNull();
    under(document.querySelector('.t-board')!);
    point('pointerdown', document.querySelector('.t-board')!, 400, 400);
    point('pointerup', window, 400, 400);
    expect(screen.getByLabelText('Elf').dataset.can).toBe('spot');
    expect(screen.getByRole('status')).not.toBeEmptyDOMElement();
    under(screen.getByLabelText('Elf'));
    point('pointerdown', screen.getByLabelText('Elf'), 50, 20);
    point('pointerup', window, 50, 20);
    await waitFor(() => expect(moves()).toEqual(['rock-elf']));
  });

  // The first of "up to two targets" bore no mark and said nothing of what it came to (the draft's Travel Preparations, 2026-12-22).
  it('the first of two targets is marked, what comes of stopping there is shown, and "Done" stops there', async () => {
    const cards = { ...board().cards, elf: { name: 'Elf', health: 1 } }, two = { units: ['imp', 'elf'] };
    first = page([step(0, board({ cards }, two))], { moves: [['imp'], ['elf'], ['imp', 'elf'], ['elf', 'imp']].map((t) => move(`bolt-${t.join('-')}`, { source: 'bolt', targets: t })) });
    preview = { ok: true, sure: true, board: board({ cards: { ...cards, imp: { name: 'Imp', health: 1 } } }, two) };
    await sit();
    const imp = screen.getByLabelText('Imp');
    under(imp);
    point('pointerdown', screen.getByLabelText('Bolt'), 10, 200);
    point('pointermove', window, 40, 100);
    point('pointerup', window, 40, 100);
    await waitFor(() => expect(imp.querySelector('.t-chosen')).not.toBeNull());
    expect(screen.getByLabelText('Elf').querySelector('.t-chosen')).toBeNull();
    await waitFor(() => expect(sent.map((s) => s.body.move)).toContain('bolt-imp'));
    await waitFor(() => expect(imp.querySelector('.t-then')).toHaveTextContent('1'));
    expect(moves()).toEqual([]);
    fireEvent.click(screen.getByRole('button', { name: 'Done' }));
    await waitFor(() => expect(moves()).toEqual(['bolt-imp']));
  });

  // Kindling's Clockwright strikes and takes back a card of the used pile, which nothing on the board stands for (2026-12-22).
  it('what is still to be chosen and lies nowhere on the board is asked in a row of cards, and the blow is seen before that', async () => {
    const cards = { ...board().cards, oak: { name: 'Oak' }, elm: { name: 'Elm' } };
    first = page([step(0, board({ cards }))], { moves: [...['oak', 'elm'].map((t) => move(`bolt-${t}`, { source: 'bolt', targets: ['imp', t] })), MOVES[2]] });
    preview = { ok: true, sure: true, board: board({ cards: { ...cards, imp: { name: 'Imp', health: 1 } } }) };
    await sit();
    const imp = screen.getByLabelText('Imp');
    under(imp);
    point('pointerdown', screen.getByLabelText('Bolt'), 10, 200);
    point('pointermove', window, 40, 100);
    point('pointermove', window, 50, 20);
    await waitFor(() => expect(imp.querySelector('.t-then')).toHaveTextContent('1'));
    point('pointerup', window, 50, 20);
    const asked = await screen.findByRole('dialog');
    expect(moves()).toEqual([]);
    const elm = within(asked).getByText('Elm').closest('button')!;
    fireEvent.click(elm);
    fireEvent.click(elm);
    await waitFor(() => expect(moves()).toEqual(['bolt-elm']));
  });

  it('lights the place of the side that uses it, though both call it the same', async () => {
    first = page([step(0, board()), step(1, board())]);
    await sit();
    first = page([step(2, board(), { by: 'foe', source: 'gone', placement: 'field' })]);
    moved = page([], { turn: 'foe', moves: [], last: 1 });
    fireEvent.click(screen.getByText('End turn'));
    await waitFor(() => expect(screen.getByLabelText('Their field').dataset.struck).toBe(''));
    expect(screen.getByLabelText('Your field').dataset.struck).toBeUndefined();
  });

  it('a card is held up to be read when the mouse goes to it, not when it comes to lie under a still mouse', async () => {
    await sit();
    point('pointermove', window, 50, 20);
    point('pointerover', screen.getByLabelText('Imp'), 50, 20);
    await act(() => new Promise((r) => { setTimeout(r, 450); }));
    expect(screen.queryByRole('tooltip')).toBeNull();
    point('pointerover', screen.getByLabelText('Imp'), 52, 20);
    expect(await screen.findByRole('tooltip')).toBeTruthy();
  });

  it('a card that rises under the mouse that has just gone to it is still read', async () => {
    await sit();
    point('pointermove', window, 50, 20);
    point('pointerover', screen.getByLabelText('Imp'), 52, 20);
    point('pointermove', window, 52, 20);
    point('pointerover', screen.getByLabelText('Imp'), 52, 20);
    expect(await screen.findByRole('tooltip')).toBeTruthy();
  });

  it('a card that can only go to a place that must be hit goes there from nowhere else', async () => {
    first = page([step(0, board())], { moves: [move('burn', { source: 'bolt', placement: 'fire' })] });
    await sit();
    for (const [on, sends] of [[document.querySelector('.t-board')!, []], [document.querySelector('[data-place=fire]')!, ['burn']]] as const) {
      point('pointerdown', screen.getByLabelText('Bolt'), 10, 10);
      under(on);
      point('pointermove', window, 200, 100);
      point('pointerup', window, 200, 100);
      expect(moves()).toEqual(sends);
    }
  });

  it('on a phone the first tap on a target shows, the second does', async () => {
    await sit();
    const tap = (el: Element) => { under(el); point('pointerdown', el, 5, 5, 'touch'); point('pointerup', window, 5, 5, 'touch'); };
    tap(screen.getByLabelText('Bolt'));
    const imp = screen.getByLabelText('Imp');
    expect(imp.dataset.can).toBe('spot');
    tap(imp);
    await waitFor(() => expect(imp.dataset.fate).toBe('dies'));
    expect(moves()).toEqual([]);
    tap(imp);
    await waitFor(() => expect(moves()).toEqual(['bolt-imp']));
  });

  it('on a phone the first tap on a target asks which, where there are several ways to do it', async () => {
    first = page([step(0, board())], { moves: [1, 2].map((x) => move(`bolt-${x}`, { source: 'bolt', targets: ['imp'], x })) });
    await sit();
    const tap = (el: Element) => { under(el); point('pointerdown', el, 5, 5, 'touch'); point('pointerup', window, 5, 5, 'touch'); };
    tap(screen.getByLabelText('Bolt'));
    tap(screen.getByLabelText('Imp'));
    expect(await screen.findByLabelText('bolt-2')).toBeTruthy();
    expect(moves()).toEqual([]);
  });

  // Burning a card whose Ember needs a target looked as if nothing had happened (a player's evening on a phone, 2026-12-23).
  it.each([['kiln', true], ['fire', false]])('on a phone the first tap on a place asks for the target where the place is one that asks: %s', async (place, asks) => {
    first = page([step(0, board({}, { units: ['imp', 'orc'] }))], { moves: ['imp', 'orc'].map((x) => move(`bolt-${x}`, { source: 'bolt', targets: [x], placement: place })) });
    first.steps[0].board.cards.orc = { name: 'Orc', health: 2 };
    await sit();
    const tap = (el: Element, x = 5) => { under(el); point('pointerdown', el, x, 5, 'touch'); point('pointerup', window, x, 5, 'touch'); };
    const imp = screen.getByLabelText('Imp');
    tap(screen.getByLabelText('Bolt'));
    tap(document.querySelector(`[data-place=${place}]`)!, 300);
    expect(imp.dataset.can === 'spot').toBe(asks);
    if (!asks) tap(document.querySelector(`[data-place=${place}]`)!, 300); // the second does
    expect(imp.dataset.can).toBe('spot');
    tap(imp);
    expect(moves()).toEqual([]);
    tap(imp);
    await waitFor(() => expect(moves()).toEqual(['bolt-imp']));
  });

  // Its Ember's target wanted two touches where a minion is drawn onto its own in one pull (a critic, 2026-12-24).
  it('what asks for its target from the place where it was put is drawn on from there in one pull, and goes on asking when it hits nothing', async () => {
    first = page([step(0, board({}, { units: ['imp', 'orc'] }))], { moves: ['imp', 'orc'].map((x) => move(`bolt-${x}`, { source: 'bolt', targets: [x], placement: 'kiln' })) });
    first.steps[0].board.cards.orc = { name: 'Orc', health: 2 };
    await sit();
    const imp = screen.getByLabelText('Imp'), kiln = document.querySelector('[data-place=kiln]')!;
    under(kiln);
    point('pointerdown', screen.getByLabelText('Bolt'), 5, 400, 'touch');
    for (const y of [360, 300]) point('pointermove', window, 5, y, 'touch');
    point('pointerup', window, 5, 300, 'touch');
    await waitFor(() => expect(imp.dataset.can).toBe('spot'));
    const pull = (to: Element, type = 'touch') => {
      under(kiln);
      point('pointerdown', kiln, 300, 300, type);
      point('pointermove', window, 300, 260, type);
      under(to);
      point('pointermove', window, 300, 100, type);
    };
    pull(document.querySelector('.t-board')!);
    point('pointerup', window, 300, 100, 'touch');
    expect(imp.dataset.can).toBe('spot');
    pull(imp);
    await waitFor(() => expect(imp.dataset.aimed).toBeDefined());
    expect(moves()).toEqual([]);
    point('pointerup', window, 300, 100, 'touch');
    await waitFor(() => expect(moves()).toEqual(['bolt-imp']));
  });

  // A dragon lay in the fire and asked whom its Ember hits; the next card was lifted, and the dragon was in the hand again without a word (critic-14b, 2026-12-24).
  it.each(['touch', 'mouse'])('while a card waits for its target no other is taken up, by a pull or by a tap, and it is said: %s', async (type) => {
    first = page([step(0, board({}, { units: ['imp', 'orc'] }))], {
      moves: [...['imp', 'orc'].map((x) => move(`bolt-${x}`, { source: 'bolt', targets: [x], placement: 'kiln' })), move('rock', { source: 'rock', placement: 'field' })],
    });
    first.steps[0].board.cards.orc = { name: 'Orc', health: 2 };
    await sit();
    const imp = screen.getByLabelText('Imp'), rock = screen.getByLabelText('Rock'), kiln = document.querySelector('[data-place=kiln]')!, floor = document.querySelector('.t-board')!;
    under(kiln);
    point('pointerdown', screen.getByLabelText('Bolt'), 5, 400, type);
    for (const y of [360, 300]) point('pointermove', window, 5, y, type);
    point('pointerup', window, 5, 300, type);
    await waitFor(() => expect(imp.dataset.can).toBe('spot'));
    under(rock);
    point('pointerdown', rock, 60, 400, type);
    under(floor);
    for (const y of [360, 300, 200]) point('pointermove', window, 60, y, type);
    expect(rock.dataset.held).toBeUndefined();
    await screen.findByText('Choose what it goes for, or put it back');
    point('pointerup', window, 60, 200, type);
    under(rock);
    point('pointerdown', rock, 60, 400, type);
    point('pointerup', window, 60, 400, type);
    expect([rock.dataset.held, imp.dataset.can]).toEqual([undefined, 'spot']);
    fireEvent.click(screen.getByRole('button', { name: /Put back/ }));
    await waitFor(() => expect(imp.dataset.can).not.toBe('spot'));
    under(rock);
    point('pointerdown', rock, 60, 400, type);
    under(floor);
    for (const y of [360, 300]) point('pointermove', window, 60, y, type);
    expect(rock.dataset.held).toBe('drag');
    point('pointercancel', window, 60, 300, type);
  });

  // The browser took the finger away while a card of the hand stood raised: its neighbours stayed pushed aside, one of them out of the window (critic-14b, 2026-12-24).
  it('a finger that is taken away leaves no card of the hand raised', async () => {
    await sit();
    const bolt = screen.getByLabelText('Bolt');
    under(bolt);
    point('pointerdown', bolt, 10, 400, 'touch');
    expect(bolt.dataset.raised).toBe('');
    point('pointercancel', window, 10, 380, 'touch');
    expect(bolt.dataset.raised).toBeUndefined();
  });

  // The draft, 24 December 2026: an attacker that the block foreseen lifted by 44 px was gone from under the hand, and four blocks let go there were two.
  it.each([['is let go of', 'drag'], ['is clicked', 'click']])('what is aimed at keeps the place it had before what is foreseen moved it: %s', async (_, how) => {
    await sit();
    const imp = screen.getByLabelText('Imp'), floor = document.querySelector('.t-board')!;
    const lifted = () => imp.dataset.fate === 'dies';
    imp.getBoundingClientRect = () => new DOMRect(0, lifted() ? 56 : 100, 100, 200);
    document.elementFromPoint = (x, y) => { const r = imp.getBoundingClientRect(); return x <= r.right && y >= r.top && y <= r.bottom ? imp : y > 400 ? screen.getByLabelText('Bolt') : floor; };
    const bolt = screen.getByLabelText('Bolt');
    point('pointerdown', bolt, 10, 420);
    if (how === 'click') point('pointerup', bolt, 10, 420);
    point('pointermove', window, 40, 350);
    point('pointermove', window, 50, 290);
    await waitFor(() => expect(lifted()).toBe(true));
    for (const y of [289, 288, 290, 285]) {
      point('pointermove', window, 50, y);
      await new Promise((done) => { setTimeout(done, 30); });
      expect(lifted()).toBe(true);
    }
    if (how === 'click') point('pointerdown', floor, 50, 285);
    point('pointerup', how === 'click' ? floor : window, 50, 285);
    await waitFor(() => expect(moves()).toEqual(['bolt-imp']));
  });

  // Minecraft on a phone, 24 December 2026: a player set their own figure down where it had stood, to think, and struck whoever stood half on that ground.
  it.each([['touch', 25, 0], ['touch', 6, 60], ['mouse', 12, 0]])('what is pulled and set down again where it stood does nothing, whoever stands half on it (%s, %i px)', async (type, off, wanders) => {
    const strike = move('strike', { source: 'ox', targets: ['imp'] });
    first = page([step(0, board({ you: { hand: ['bolt', 'rock'], units: ['ox'] }, cards: { bolt: { name: 'Bolt' }, rock: { name: 'Rock' }, imp: { name: 'Imp', health: 2 }, ox: { name: 'Ox' } } }))], { moves: [strike, MOVES[2]] });
    await sit('Ox');
    const ox = screen.getByLabelText('Ox'), imp = screen.getByLabelText('Imp');
    ox.getBoundingClientRect = () => new DOMRect(100, 100, 60, 90);
    document.elementFromPoint = () => imp; // it stands before the other, and hides its feet
    point('pointerdown', ox, 130, 140, type);
    point('pointermove', window, 130, 126, type);
    point('pointermove', window, 130 + wanders, 100, type);
    point('pointermove', window, 130, 140 + off, type);
    expect(ox.dataset.held).toBe('drag');
    expect(imp.dataset.aimed).toBeUndefined();
    point('pointerup', window, 130, 140 + off, type);
    expect(ox.dataset.held).toBeUndefined();
    expect(moves()).toEqual([]);
    point('pointerdown', ox, 130, 140, type); // and a pull on to it strikes, as ever
    point('pointermove', window, 130, 160, type);
    point('pointermove', window, 130, 175, type);
    point('pointerup', window, 130, 175, type);
    await waitFor(() => expect(moves()).toEqual(['strike']));
  });

  it('what a held thing cannot be aimed at says why, held over it and let go there', async () => {
    first = page([step(0, board({}, { units: ['imp', 'wall'] }))], {
      moves: [move('bolt-wall', { source: 'bolt', targets: ['wall'] }), move('bolt-imp', { source: 'bolt', targets: ['imp'], why_not: 'Wall stands in the way' }), MOVES[2]],
    });
    first.steps[0].board.cards.wall = { name: 'Wall', health: 5 };
    await sit();
    under(screen.getByLabelText('Imp'));
    point('pointerdown', screen.getByLabelText('Bolt'), 10, 200);
    point('pointermove', window, 40, 100);
    point('pointermove', window, 50, 20);
    await screen.findByText('Wall stands in the way');
    point('pointerup', window, 50, 20);
    await waitFor(() => expect(screen.getByLabelText('Bolt').dataset.held).toBeUndefined());
    expect(screen.getByText('Wall stands in the way')).toBeTruthy();
    expect(moves()).toEqual([]);
  });

  // An answer was given with the big button; "End turn" then came up under the still pointer, and the board showed the end of
  // the turn: no mana, though all of it was there (Nine Fires, 2026-12-22).
  it('a button that comes up under a still pointer shows nothing until the pointer moves on it', async () => {
    first = page([step(0, board())], { moves: [move('imp', { kind: 'pick', targets: ['imp'] })] });
    moved = page([step(1, board())], { moves: MOVES });
    render(
      <MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>,
    );
    const imp = await screen.findByLabelText('Imp');
    await waitFor(() => expect(imp.dataset.can).toBe('spot'));
    under(imp);
    point('pointermove', window, 50, 20);
    point('pointerdown', imp, 50, 20);
    point('pointerup', window, 50, 20);
    const answer = await screen.findByRole('button', { name: 'imp' });
    under(answer);
    point('pointermove', window, 300, 500);
    fireEvent.click(answer);
    const end = await screen.findByRole('button', { name: 'End turn' });
    under(end);
    point('pointerover', end, 300, 500);
    await act(async () => { await new Promise((ok) => setTimeout(ok, 120)); });
    expect(sent.some((s) => s.path.endsWith('/preview') && s.body.move === 'end')).toBe(false);
    point('pointermove', end, 310, 506);
    await waitFor(() => expect(sent.some((s) => s.path.endsWith('/preview') && s.body.move === 'end')).toBe(true));
  });

  // Pressing "Next" to hurry the other side along went on into the turn that came: it ended with nothing played, and an
  // attack was let through (2026-12-22).
  it('who goes on pressing where "Next" stood does not end the turn that comes; after a pause the button does what it says', async () => {
    const foe = (n: number) => step(n, board({ turn: n }), { by: 'foe', kind: 'play', source: 'imp' });
    first = page([step(0, board()), foe(1), foe(2)]);
    render(
      <MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>,
    );
    const press = () => fireEvent.click(document.querySelector('.t-end')!, { detail: 1 });
    const pause = (ms: number) => act(async () => { await new Promise((ok) => setTimeout(ok, ms)); });
    await screen.findByText('Next');
    for (let i = 0; i < 12 && !screen.queryByText('End turn'); i++) {
      press();
      await pause(60);
    }
    expect(screen.getByText('End turn')).toBeInTheDocument();
    for (let i = 0; i < 3; i++) {
      await pause(450);
      press();
    }
    expect(moves()).toEqual([]);
    expect(screen.getByRole('status').textContent).toBe('Your move now');
    await pause(950);
    press();
    await waitFor(() => expect(moves()).toEqual(['end']));
  });

  // Only "Next" stood there while one's own blow was being shown: pressing where "End turn" stands skipped the blow, the turn
  // went on, and one waited for the other side (2026-12-22).
  it('the turn can be ended while the last blow of it is still being shown', async () => {
    vi.mocked(loadGame).mockResolvedValue({ ...small, beat: (raw) => raw as unknown as Beat });
    await sit();
    const imp = screen.getByLabelText('Imp');
    under(imp);
    moved = page([step(1, board({}, { units: [] }), { source: 'bolt', targets: ['imp'], beats: [{ kind: 'strike', source: 'bolt', targets: ['imp'] }, { kind: 'die', targets: ['imp'] }] as Beat[] })], { moves: [MOVES[2]] });
    point('pointerdown', screen.getByLabelText('Bolt'), 10, 200);
    point('pointermove', window, 40, 100);
    point('pointermove', window, 50, 20);
    point('pointerup', window, 50, 20);
    await waitFor(() => expect(moves()).toEqual(['bolt-imp']));
    await waitFor(() => expect(document.querySelector('.t-play')!.hasAttribute('data-watching')).toBe(true));
    expect(screen.queryByText('Next')).toBeNull();
    pushButton(screen.getByRole('button', { name: 'End turn' }));
    await waitFor(() => expect(moves()).toEqual(['bolt-imp', 'end']));
  });

  // While they thought about each shot of a Drone all lamps went out, the button said "Thinking" and then "Next", and a press was lost (Depths, 2026-12-24).
  it('while they answer a thing you used, your turn stands there as it was, and what is pressed has its turn afterwards', async () => {
    const own = (more: object = {}, foe: object = {}) => board({ active: 'you', ...more }, foe);
    const pause = (ms: number) => act(async () => { await new Promise((ok) => setTimeout(ok, ms)); });
    first = page([step(0, own())], { moves: [MOVES[0], move('rock-imp', { source: 'rock', targets: ['imp'] }), MOVES[2]] });
    await sit();
    under(screen.getByLabelText('Imp'));
    moved = page([step(1, own(), { source: 'bolt', targets: ['imp'] })], { turn: 'foe', moves: [], moving: 'foe' });
    first = page([step(2, own({}, { units: [] }), { by: 'foe', kind: 'let', targets: ['imp'] })], { moves: [MOVES[2]] });
    let answer = () => {};
    const get = fetch;
    vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
      if (init?.method !== 'POST' && sent.length) await new Promise<void>((done) => { answer = done; });
      return get(url, init);
    });
    point('pointerdown', screen.getByLabelText('Bolt'), 10, 200);
    point('pointermove', window, 50, 20);
    point('pointerup', window, 50, 20);
    await waitFor(() => expect(moves()).toEqual(['bolt-imp']));
    await pause(120);
    expect(screen.getByLabelText('Rock').dataset.can).toBe('use');
    expect(document.querySelector('.t-play')!.hasAttribute('data-watching')).toBe(false);
    expect([screen.queryByText('Thinking'), screen.queryByText('Beta is thinking')]).toEqual([null, null]);
    pushButton(screen.getByRole('button', { name: 'End turn' }));
    await pause(60);
    expect(moves()).toEqual(['bolt-imp']);
    answer();
    await waitFor(() => expect(moves()).toEqual(['bolt-imp', 'end']));
  });

  // Two quick drags were lost while Finance still told what the first had done (2026-12-23).
  it('a card pulled while the last move is still being shown is taken up at once, and that is over', async () => {
    vi.mocked(loadGame).mockResolvedValue({ ...small, beat: (raw) => raw as unknown as Beat });
    await sit();
    under(screen.getByLabelText('Imp'));
    const long = Array.from({ length: 6 }, () => ({ kind: 'strike', source: 'bolt', targets: ['imp'], lasts: 9 }));
    moved = page([step(1, board({ you: { hand: ['rock'] } }), { source: 'bolt', targets: ['imp'], beats: long as Beat[] })], { moves: [move('rock-imp', { source: 'rock', targets: ['imp'] }), MOVES[2]] });
    point('pointerdown', screen.getByLabelText('Bolt'), 10, 200);
    point('pointermove', window, 50, 20);
    point('pointerup', window, 50, 20);
    await waitFor(() => expect(document.querySelector('.t-play')!.hasAttribute('data-watching')).toBe(true));
    point('pointerdown', screen.getByLabelText('Rock'), 10, 200);
    point('pointermove', window, 50, 20);
    await waitFor(() => expect(screen.getByLabelText('Rock').dataset.held).toBe('drag'));
    point('pointerup', window, 50, 20);
    await waitFor(() => expect(moves()).toEqual(['bolt-imp', 'rock-imp']));
  });

  // Minecraft on a phone: "Loses Spider" lay over the "-2" of the blow before it, a number that game draws in its own world (2026-12-24).
  it('what is said of a move stands under a number that still floats there, whoever drew it', async () => {
    vi.mocked(loadGame).mockResolvedValue({ ...small, beat: (raw) => raw as unknown as Beat });
    await sit();
    under(screen.getByLabelText('Imp'));
    const number = Object.assign(document.createElement('span'), { className: 't-float', textContent: '−2' }), y = window.innerHeight * 0.42;
    Object.assign(number.style, { left: `${window.innerWidth / 2 + 20}px`, top: `${y + 4}px` });
    document.querySelector('.t-play')!.append(number);
    moved = page([step(1, board(), { source: 'bolt', targets: [], beats: [{ kind: 'lose', words: 'Loses Spider', lasts: 2 }] as unknown as Beat[] })]);
    point('pointerdown', screen.getByLabelText('Bolt'), 10, 200);
    point('pointermove', window, 50, 20);
    point('pointerup', window, 50, 20);
    const said = await screen.findByText('Loses Spider');
    expect(parseFloat(said.style.top)).toBeGreaterThanOrEqual(y + 4 + 40);
    number.remove();
  });

  // The button that ends the turn comes back when the card has been let go. Who was on it by then and pressed at once was
  // not heard: only a second press where the first one was is not meant for it (2026-12-22, Finance).
  it('a press on End turn counts, however soon after the card it comes', async () => {
    await sit();
    const imp = screen.getByLabelText('Imp');
    under(imp);
    moved = page([step(1, board({}, { units: [] }), { source: 'bolt', targets: ['imp'] })], { moves: [{ ...MOVES[2], label: 'End turn and pay 3' }] });
    point('pointerdown', screen.getByLabelText('Bolt'), 10, 200);
    point('pointermove', window, 40, 100);
    point('pointermove', window, 50, 20);
    point('pointerup', window, 50, 20);
    point('pointermove', window, 600, 500);
    await waitFor(() => expect(document.querySelector('.t-end[data-move=end]')).toBeTruthy());
    await waitFor(() => expect(moves()).toEqual(['bolt-imp']));
    const end = document.querySelector('.t-end')!;
    point('pointerdown', end, 600, 500);
    point('pointerup', end, 600, 500);
    pushButton(end);
    await waitFor(() => expect(moves()).toEqual(['bolt-imp', 'end']));
  });

  // Blaze "burns the first thing" and was said to have Burns: "Destroyed at daybreak", which it is not (2026-12-22).
  it('a card is explained by the words it has, and by those its text speaks of; an everyday word in it claims nothing', async () => {
    vi.mocked(loadGame).mockResolvedValue({
      ...small, terms: { Burns: 'Gone at daybreak.', Quick: 'Acts at once.' }, spoken: { Bed: 'You wake in it.' },
      about: () => ({ text: 'It burns their Bed.', terms: ['Quick'] }),
    });
    await sit();
    fireEvent.contextMenu(screen.getByLabelText('Bolt'));
    expect([...(await screen.findByRole('dialog')).querySelectorAll('dt')].map((t) => t.textContent)).toEqual(['Quick', 'Bed']);
  });

  // The preview of an Ability took the attack's button off the card, and that forgot the first tap on the Ability: tapping
  // it never did it (2026-12-22).
  it('a button that a preview takes away does not forget the one that is tapped', async () => {
    const [roar, bite] = [move('roar', { kind: 'power' }), move('bite', { kind: 'attack' })];
    vi.mocked(loadGame).mockResolvedValue({ ...small, Board: function Two() {
      const { preview: shown } = usePlay();
      return <><Small /><MoveButton move={roar} twice>Roar</MoveButton>{!shown && <MoveButton move={bite}>Bite</MoveButton>}</>;
    } });
    first = page([step(0, board())], { moves: [...MOVES, roar, bite] });
    await sit();
    await act(() => new Promise((done) => { setTimeout(done, 320); })); // a button does not answer the click that brought it up
    const tap = () => { const el = screen.getByText(/Roar/); point('pointerdown', el, 5, 5, 'touch'); point('pointerup', el, 5, 5, 'touch'); fireEvent.click(el, { detail: 1 }); };
    tap();
    await waitFor(() => expect(screen.queryByText('Bite')).toBeNull());
    expect(screen.getByText('Tap again')).toBeInTheDocument();
    tap();
    await waitFor(() => expect(moves()).toEqual(['roar']));
  });

  // The attack on the Active was touched, then their Active: its page opened over the board instead (2026-12-22).
  it('a move whose button was touched is made by touching what it goes to', async () => {
    const bite = move('bite', { kind: 'attack', source: 'bolt', targets: ['imp'] });
    vi.mocked(loadGame).mockResolvedValue({ ...small, Board: function One() { return <><Small /><MoveButton move={bite} twice>Bite</MoveButton></>; } });
    first = page([step(0, board())], { moves: [bite, MOVES[2]] });
    await sit();
    await act(() => new Promise((done) => { setTimeout(done, 320); }));
    const touch = (el: HTMLElement) => { point('pointerdown', el, 5, 5, 'touch'); point('pointerup', el, 5, 5, 'touch'); fireEvent.click(el, { detail: 1 }); };
    touch(screen.getByText('Bite'));
    expect(moves()).toEqual([]);
    touch(screen.getByLabelText('Imp'));
    await waitFor(() => expect(moves()).toEqual(['bite']));
  });

  it('plays from the keyboard: Enter picks up, Enter on the target does it, Escape puts back', async () => {
    await sit();
    const press = (el: HTMLElement, key: string) => { act(() => el.focus()); fireEvent.keyDown(el, { key }); };
    press(screen.getByLabelText('Bolt'), 'Enter');
    fireEvent.keyDown(window, { key: 'Escape' });
    expect(screen.getByLabelText('Imp').dataset.can).toBeUndefined();
    press(screen.getByLabelText('Bolt'), 'Enter');
    press(screen.getByLabelText('Imp'), 'Enter');
    await waitFor(() => expect(moves()).toEqual(['bolt-imp']));
  });

  // The key's own repeat was the second act (2026-12-22).
  it('Enter held down on a card takes it up and does not play it', async () => {
    first = page([step(0, board())], { moves: [MOVES[0], move('rock', { source: 'rock' }), MOVES[2]] });
    await sit('Rock');
    const rock = screen.getByLabelText('Rock');
    act(() => rock.focus());
    fireEvent.keyDown(rock, { key: 'Enter' });
    for (let i = 0; i < 3; i++) fireEvent.keyDown(rock, { key: 'Enter', repeat: true });
    expect([rock.dataset.held, moves()]).toEqual(['tap', []]);
    const back = screen.getByText('Put back');
    act(() => back.focus());
    expect(fireEvent.keyDown(back, { key: 'Enter', repeat: true })).toBe(false); // else the browser would click it
    act(() => rock.focus());
    fireEvent.keyDown(rock, { key: 'Enter' });
    await waitFor(() => expect(moves()).toEqual(['rock']));
  });

  it('a thing that cannot be used says why where it stands', async () => {
    await sit();
    const rock = screen.getByLabelText('Rock');
    under(rock);
    point('pointerdown', rock, 5, 5);
    point('pointerup', window, 5, 5);
    expect(await screen.findByText('Needs 3 mana')).toBeInTheDocument();
  });

  it('stands one Undo and one End turn, also when the board measures itself before it places them', async () => {
    const { useLayoutEffect, useState } = await import('react');
    const Late = () => {
      const [ready, set] = useState(false);
      useLayoutEffect(() => set(true), []);
      return <div>{ready && <Small />}</div>;
    };
    vi.mocked(loadGame).mockResolvedValue({ ...small, Board: Late });
    await sit();
    await act(() => new Promise((r) => setTimeout(r, 30)));
    expect(screen.getAllByRole('button', { name: /Undo/ })).toHaveLength(1);
  });

  it('offers a move the board has nothing for, so that nobody is stuck', async () => {
    first = page([step(0, board())], { moves: [...MOVES, move('Say yes', { kind: 'choice' })] });
    await sit();
    fireEvent.click(await screen.findByText('Say yes', undefined, { timeout: 3000 }));
    await waitFor(() => expect(moves()).toEqual(['Say yes']));
  });

  // It lay in Magic over the hand at every attack, with "End turn" in it, and "End turn" beside it (2026-12-22).
  it('does not ask for a move whose button has gone from the corner to the board', async () => {
    const Beside = () => {
      const { table } = usePlay();
      return <><Small />{table.moves.some((m) => m.kind === 'strike') && table.moves.filter((m) => m.kind === 'end_turn').map((m) => <MoveButton key={m.id} move={m}>Not yet</MoveButton>)}</>;
    };
    vi.mocked(loadGame).mockResolvedValue({ ...small, Board: Beside, endMove: (list) => list.find((m) => m.kind === 'strike') ?? list.find((m) => m.kind === 'end_turn') } as typeof small);
    first = page([step(0, board())], { moves: [MOVES[0], move('rock', { source: 'rock' }), MOVES[2]] });
    moved = page([step(1, board())], { moves: [move('strike', { kind: 'strike' }), MOVES[2]] });
    await sit('Rock');
    const table = document.querySelector('.t-board')!;
    under(table);
    point('pointerdown', screen.getByLabelText('Rock'), 10, 200);
    point('pointermove', window, 50, 20);
    point('pointerup', window, 50, 20);
    await screen.findByText('Not yet');
    await act(() => new Promise((r) => setTimeout(r, 700)));
    expect(screen.queryByRole('dialog', { name: 'Choose one' })).toBeNull();
  });

  it('does not ask for moves whose cards only come up a moment later', async () => {
    const Late = () => {
      const [up, setUp] = useState(false);
      useEffect(() => { const timer = setTimeout(() => setUp(true), 600); return () => clearTimeout(timer); }, []);
      return up ? <Small /> : null;
    };
    vi.mocked(loadGame).mockResolvedValue({ ...small, Board: Late } as typeof small);
    render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
    await screen.findByLabelText('Your hand', undefined, { timeout: 3000 });
    await waitFor(() => expect(screen.queryByRole('dialog', { name: 'Choose one' })).toBeNull());
  });

  it('tells in the log what happened inside a move: the trap that sprang, who is gone, whose deck ran out', async () => {
    const jaws = { ...board().cards, jaws: { name: 'Jaws' } };
    const beats = [{ kind: 'trap', source: 'jaws', by: 'foe' as const, says: 'springs the trap Jaws' }, { kind: 'hit', set: { 'imp.health': 1 }, by: undefined }];
    first = page([step(0, board()), step(1, board({ cards: jaws }, { units: [] }), { beats }), step(2, board(), { by: null, kind: 'over', label: 'x' })], { turn: null, moves: [], over: { won: true, cause: 'conceded', turns: 3 } });
    render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
    fireEvent.click(await screen.findByLabelText('What happened'));
    const lines = within(await screen.findByRole('dialog', { name: 'What happened' })).getAllByRole('listitem').map((l) => l.textContent);
    expect(lines).toEqual(expect.arrayContaining(['Beta springs the trap Jaws', expect.stringMatching(/Imp.*2.*1/), expect.stringContaining('Imp')]));
    expect(lines[lines.length - 1]).toContain('Beta');
  });

  // In Magic, where the last step is often one that says nothing, and after every Undo, what happened opened at its very beginning (2026-12-23).
  it('what happened opens at the last thing told, though the step after it says nothing or takes something back', async () => {
    vi.mocked(loadGame).mockResolvedValue({ ...small, tell: (s) => (s.kind === 'quiet' ? '' : s.label) });
    const by = { by: 'you' as const };
    first = page([step(0, board()), step(1, board(), { ...by, label: 'waits' }), step(2, board(), { ...by, label: 'hurries' }), step(3, board(), { ...by, kind: 'undo', undoes: 2, label: 'takes it back' }), step(4, board(), { ...by, kind: 'quiet' })]);
    await sit();
    fireEvent.click(screen.getByLabelText('What happened'));
    const lines = within(await screen.findByRole('dialog', { name: 'What happened' })).getAllByRole('button').filter((b) => b.dataset.kind);
    expect(lines.map((b) => [b.textContent, b.getAttribute('aria-current')]).pop()).toEqual(['You wait', 'step']);
  });

  // Asked something in their half of the turn, one's own half was then not called out (Kindling, 2026-12-22).
  it('calls out your turn also when you had to answer in it before', async () => {
    vi.mocked(loadGame).mockResolvedValue({ ...small, banner: (b) => (b.you.asked ? null : 'Now you') });
    first = page([step(0, board({ you: { hand: ['bolt', 'rock'], asked: true } }))]);
    moved = page([step(1, board())]);
    await sit();
    expect(screen.queryByText('Now you')).toBeNull();
    fireEvent.click(screen.getByText('End turn'));
    expect(await screen.findByText('Now you')).toBeInTheDocument();
  });

  // Closing the book in the middle of your turn called it out a second time, in every game (2026-12-23).
  it('calls out your turn once, however often you look into the book', async () => {
    vi.mocked(loadGame).mockResolvedValue({ ...small, banner: () => 'Now you' });
    const calls: string[] = [], seen = new MutationObserver((all) => all.forEach((m) => m.addedNodes.forEach((n) => n instanceof Element && n.classList.contains('t-banner') && calls.push(n.textContent ?? ''))));
    seen.observe(document.body, { childList: true, subtree: true });
    await sit();
    await screen.findByText('Now you');
    await waitFor(() => expect(screen.queryByText('Now you')).toBeNull(), { timeout: 3000 });
    fireEvent.click(screen.getByLabelText('Menu'));
    fireEvent.click(screen.getByText('How it plays'));
    for (let press = screen.queryByText(/^(Next|Play)$/); press; press = screen.queryByText(/^(Next|Play)$/)) fireEvent.click(press);
    expect(document.querySelector('.t-covered')).toBeNull();
    await act(() => new Promise<void>((then) => { setTimeout(then, 700); }));
    seen.disconnect();
    expect(calls).toEqual(['Now you']);
  });

  // Clankers' sign, dial and light say whose turn it is, and the words lay over the prices in the yard (critic-14j, 2026-12-25).
  it('lets your turn be heard alone where the table says it itself', async () => {
    vi.mocked(loadGame).mockResolvedValue({ ...small, banner: () => '' });
    const said = vi.spyOn(audio, 'say');
    first = page([step(0, { ...board(), turn: 1 }), step(1, { ...board(), turn: 2 })]);
    await sit();
    await waitFor(() => expect(said.mock.calls.map(([voice]) => voice)).toContain('turn'), { timeout: 4000 });
    expect(document.querySelector('.t-banner')).toBeNull();
    said.mockRestore();
  });

  // "Your turn" stood a whole second over the middle of the table in every turn of a match (critic-14, 2026-12-24); and where nothing moved any more
  // it was sometimes not called out at all, because the same words came again before the page had seen them go.
  it('calls out your turn in full twice, and from the third on in a breath', async () => {
    const turns = [1, 2, 3].map((turn, n) => step(n, { ...board(), turn }));
    first = page([turns[0]]);
    await sit();
    const stood: string[] = [];
    for (const next of [turns[1], turns[2], null]) {
      const plate = (await screen.findByText('Your turn', { selector: '.t-banner span' }, { timeout: 4000 })).parentElement!;
      stood.push(plate.dataset.brief === undefined ? 'in full' : 'a breath');
      await waitFor(() => expect(plate).not.toBeInTheDocument(), { timeout: 3000 });
      if (!next) break;
      moved = page([next]);
      fireEvent.click(screen.getByText('End turn'));
    }
    expect(stood).toEqual(['in full', 'in full', 'a breath']);
  });

  // Won by 11 to the face, and the last page told of the creature that was blocked beside it (2026-12-22).
  it('tells the blow that won, not the one that fell last', async () => {
    const beats = [
      { kind: 'blow', says: 'Ant hits them for 9', set: { 'foe.life': 0 } }, { kind: 'blow', says: 'Bee hits Imp for 1', set: { 'imp.health': 1 } },
    ] as unknown as Beat[];
    first = page([step(0, board()), step(1, board({}, { life: 0 }), { kind: 'fight', beats }), step(2, board({}, { life: 0 }), { by: null, kind: 'over', label: 'life' })], { turn: null, moves: [], over: { won: true, cause: 'life', turns: 9 } });
    render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
    expect(await screen.findByRole('dialog', { name: 'The match is over' }, { timeout: 3000 })).toHaveTextContent('Ant hits them for 9');
  });

  it('tells how it ended and deals the same match again', async () => {
    first = page([step(0, board()), step(1, board()), step(2, board(), { by: null, kind: 'over', label: 'x' })], { turn: null, moves: [], over: { won: true, cause: 'their king fell', turns: 9 } });
    render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
    expect(await screen.findByText('You won', undefined, { timeout: 3000 })).toBeInTheDocument();
    expect(screen.getByText('Their king fell')).toBeInTheDocument();
    expect(recordOf('small').matches).toEqual({}); // somebody else's match, or one that was counted when it ended
    first = { ...page([step(0, board())]), id: 'm2' };
    await act(() => new Promise<void>((then) => { setTimeout(then, 650); })); // a press as the end comes was meant for the board
    fireEvent.click(screen.getByText('Again on Hard'));
    await waitFor(() => expect(sent.map((s) => s.path)).toContain('/m1/again'));
    await waitFor(() => expect(screen.getByLabelText('Bolt').dataset.can).toBe('use'));
  });

  it('a match given up is a loss in your record, and it is there at the end of the match', async () => {
    countMatch({ ...page([step(1, board())], { turn: null, moves: [], over: { won: true, cause: 'life', turns: 5 } }), id: 'earlier' }); // the record stands on the last page from the second match on
    await sit();
    moved = page([step(1, board(), { by: null, kind: 'over', label: 'conceded' })], { turn: null, moves: [], over: { won: false, cause: 'conceded', turns: 3 } });
    for (const press of ['Menu', 'Give up', 'Yes, give up']) fireEvent.click(screen.getByRole('button', { name: press }));
    expect(await screen.findByLabelText(/newest at the end.*Lost on Hard/, undefined, { timeout: 3000 })).toBeInTheDocument();
    expect(recordOf('small').matches.hard).toMatchObject({ played: 2, lost: 1 });
  });

  // Kindling's said "Their turn ends" over "Who comes to the front?" (2026-12-24).
  it('says in its strip that the choice is yours, in whoever\'s turn', async () => {
    first = page([step(0, board({ active: 'foe' }))], { ask: 'choice', moves: ['bolt', 'rock'].map((id) => move(`take ${id}`, { kind: 'pick', targets: [id] })) });
    render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
    await screen.findByLabelText('Rock');
    expect(document.querySelector('.t-strip-said')).toHaveTextContent('Your choice');
  });

  // Kindling's walk to the front, which nobody chose: for a quarter of a second after the card "Your turn" stood there (2026-12-24).
  it('between what you did and what comes of it by itself the strip goes on saying what you did', async () => {
    await sit();
    const said: string[] = [], strip = document.querySelector('.t-strip-said')!;
    new MutationObserver(() => said.push(strip.textContent!)).observe(strip, { childList: true, characterData: true, subtree: true });
    moved = page([step(1, board(), { label: 'Rock', beats: [{ kind: 'falls', targets: ['imp'], words: 'Ow' }] }), step(2, board(), { kind: 'alone', label: 'Imp to the front', targets: ['imp'], beats: [{ kind: 'walk', targets: ['imp'], words: 'Walks' }] })]);
    fireEvent.click(screen.getByRole('button', { name: 'End turn' }));
    await waitFor(() => expect(said).toEqual(['You: Rock', 'You: Imp to the front', 'Your turn']), { timeout: 5000 });
  });

  it('says whose turn it is when the first hand has been dealt, and not before', async () => {
    HTMLElement.prototype.animate = (() => ({ finish() {}, cancel() {}, finished: Promise.resolve() })) as unknown as typeof HTMLElement.prototype.animate; // a browser that deals
    first = page([step(0, board())]);
    render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
    await screen.findByLabelText('Your hand');
    const strip = document.querySelector('.t-strip-said')!;
    expect(strip).not.toHaveTextContent('Your turn');
    await waitFor(() => expect(strip).toHaveTextContent('Your turn'), { timeout: 5000 });
    delete (HTMLElement.prototype as Partial<HTMLElement>).animate;
  });

  it('says over the board that the match goes on under cards that have changed', async () => {
    first = page([step(0, board()), step(1, board(), { by: null, kind: 'still', label: 'The game was updated' })]);
    await sit();
    expect(screen.getByText('The game was updated. Your turn')).toBeInTheDocument();
  });

  it.each([
    [{ ...page([step(0, board())]), id: 'm2' }, 'the new match'],
    [{ game: 'small', run: 'r1' }, 'the draft it belongs to'],
  ])('deals the same decks again when the game has changed too much for the match to go on', async (dealt, where) => {
    first = 410;
    again = dealt;
    render(
      <MemoryRouter initialEntries={['/play/m1']}>
        <Routes>
          <Route path="/play/m1" element={<MatchPage />} />
          <Route path="/play/m2" element={<p>the new match</p>} />
          <Route path="/draft/small/run/r1" element={<p>the draft it belongs to</p>} />
        </Routes>
      </MemoryRouter>,
    );
    fireEvent.click(await screen.findByRole('button', { name: 'Deal the same decks again' }));
    expect(await screen.findByText(where)).toBeInTheDocument();
  });

  it('says so when the match is gone', async () => {
    first = 404;
    render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
    expect(await screen.findByText('This match is over and gone.')).toBeInTheDocument();
  });

  it('gives the message with the code again to the browser that opened the match, and to no other', async () => {
    const guest = (code: string | null, name: string | null) => ({ side: 'foe' as const, code, name, here: false, said: null });
    first = page([step(0, board())], { turn: 'foe', moving: 'foe', moves: [], guest: guest(null, 'Claude') });
    moved = page([step(0, board())], { guest: guest('BCDF-2345', null) });
    const answer = fetch;
    let looked = false; // on their turn the server holds the next request until something happens
    vi.stubGlobal('fetch', (url: string, init?: RequestInit) => {
      const held = init?.method !== 'POST' && looked;
      looked = init?.method !== 'POST';
      return held ? new Promise(() => {}) : answer(url, init);
    });
    const see = () => render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
    const link = see(); // somebody who was only given the link
    await screen.findByText(/Claude has gone quiet/);
    expect(screen.queryByRole('button', { name: 'Call it back' })).toBeNull();
    link.unmount();
    await server.open({ game: 'small' }); // and this browser opens it itself
    see();
    fireEvent.click(await screen.findByRole('button', { name: 'Call it back' }));
    expect(screen.getByRole('dialog', { name: /Call Claude back/ })).toHaveTextContent('BCDF-2345');
  });
});
