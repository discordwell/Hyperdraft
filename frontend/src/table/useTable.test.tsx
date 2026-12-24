import { act, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Beat, Move, Page, Step, Who } from './types';
import { useTable } from './useTable';

const step = (n: number, by: Who | null, more: Partial<Step> = {}): Step => ({
  n, by, kind: 'play', label: `step ${n}`, source: `c${n}`, targets: [], placement: null, beats: [], undoes: null,
  board: { turn: 1, you: {}, foe: {}, cards: {}, n } as unknown as Step['board'], ...more,
});
const move: Move = { id: 'm', label: 'm', kind: 'play', source: 'a', targets: [], modes: [], placement: null, x: null, why_not: null, chance: false, attackers: [], blocks: [] };
const page = (steps: Step[], turn: Who | null, more: Partial<Page> = {}): Page => ({
  id: 'x', game: 'g', level: 'hard', decks: { you: { id: 'a', name: 'A' }, foe: { id: 'b', name: 'B' } }, last: steps[steps.length - 1]?.n ?? 0,
  steps, turn, ask: turn === 'you' ? 'main' : null, moves: turn === 'you' ? [move] : [], undo: { can: false, why: null }, over: null, watch: false, moving: turn, guest: null, ...more,
});

/** Answers the requests in turn; one with no answer yet waits, as the server does. */
let answers: (Page | { status: number; detail: string } | 'down')[];
let asked: string[];
/** Answers the request that waits. */
let held: (page: Page) => void;
beforeEach(() => {
  localStorage.clear();
  vi.useFakeTimers();
  answers = [];
  asked = [];
  vi.stubGlobal('fetch', (url: string, init?: RequestInit) => {
    asked.push(url.replace('/api/table/x', '') + (init?.method === 'POST' ? ` ${init.body as string}` : ''));
    const next = answers.shift();
    if (next === undefined) {
      return new Promise((ok, no) => { held = (p) => ok(new Response(JSON.stringify(p))); init?.signal?.addEventListener('abort', () => no(new DOMException('gone', 'AbortError'))); });
    }
    if (next === 'down') return Promise.reject(new TypeError('no network'));
    return Promise.resolve('status' in next ? new Response(JSON.stringify(next), { status: next.status }) : new Response(JSON.stringify(next)));
  });
});
afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
/** In small steps: what React does after one timer may set the next. */
const later = async (ms: number) => {
  for (let left = ms; left >= 0; left -= 50) await act(() => vi.advanceTimersByTimeAsync(Math.min(50, left)));
};

describe('the match as the client holds it', () => {
  it('announces each of the opponent\'s moves over the old board, then shows it, and gives the turn back last', async () => {
    answers = [page([step(0, null)], 'foe'), page([step(1, 'foe'), step(2, 'foe')], 'you')];
    const { result } = renderHook(() => useTable('x', 1000));
    await later(0);
    await later(210);
    expect([result.current.step?.n, result.current.coming?.n, result.current.yours]).toEqual([0, 1, false]);
    for (let ms = 0; ms < 1000 && result.current.step?.n === 0; ms += 50) await later(50);
    expect([result.current.step?.n, result.current.coming, result.current.moves]).toEqual([1, null, []]);
    for (let ms = 0; ms < 1000 && !result.current.coming; ms += 50) await later(50);
    expect([result.current.step?.n, result.current.coming?.n, result.current.moves]).toEqual([1, 2, []]);
    await later(1000);
    expect([result.current.step?.n, result.current.yours, result.current.moves.length]).toEqual([2, true, 1]);
  });

  // Each shot of a Drone put out all that could be used and said "is thinking", and what was clicked meanwhile was lost (Depths, 2026-12-24).
  describe('while they answer what was done in your own turn', () => {
    const mine = (n: number, by: Who | null, more: Partial<Step> = {}): Step => step(n, by, { board: { turn: 1, active: 'you', you: {}, foe: {}, cards: {}, n } as unknown as Step['board'], ...more });
    const [fire, other, end] = [move, { ...move, id: 'o', source: 'b' }, { ...move, id: 'end', kind: 'end', source: null }];
    const seen = ({ current: t }: { current: ReturnType<typeof useTable> }) => ({ answers: t.answers, open: t.open.map((m) => m.id), yours: t.yours });
    const acts = async (made: Partial<Step>, more: Partial<Page> = {}) => {
      answers = [page([mine(0, null)], 'you', { moves: [fire, other, end] }), page([mine(1, 'you', { source: 'a', ...made })], 'foe', more)];
      const { result } = renderHook(() => useTable('x', 1000));
      await later(0);
      act(() => void result.current.act(fire));
      await later(100);
      return result;
    };

    it('your turn goes on, for a short answer', async () => {
      const result = await acts({});
      expect(seen(result)).toEqual({ answers: true, open: ['o', 'end'], yours: false });
      await later(200);
      held(page([mine(2, 'foe', { kind: 'let', source: null, targets: ['a'] })], 'you', { moves: [other] }));
      await later(0);
      expect(seen(result)).toEqual({ answers: true, open: ['o'], yours: false });
      await later(1000);
      expect(seen(result)).toEqual({ answers: false, open: ['o'], yours: true });
    });

    it('it is theirs once they have thought for a while, and does not come back before it is your move', async () => {
      const result = await acts({});
      await later(600);
      expect([result.current.answers, result.current.thinking]).toEqual([false, true]);
      held(page([mine(2, 'foe', { kind: 'let', source: null, targets: ['a'] })], 'you', { moves: [other] }));
      await later(0);
      expect(seen(result)).toMatchObject({ answers: false, yours: false });
      await later(1000);
      expect(seen(result)).toMatchObject({ answers: false, yours: true });
    });

    it('it is over with a move that uses nothing, with the end of the turn, and for who only watches', async () => {
      expect((await acts({ source: null })).current.answers).toBe(false);
      expect((await acts({ board: { turn: 2, active: 'foe', you: {}, foe: {}, cards: {} } as unknown as Step['board'] })).current.answers).toBe(false);
      expect((await acts({}, { watch: true })).current.answers).toBe(false);
    });
  });

  it('does not wait again for a step of theirs that says the same as the one before and shows nothing', async () => {
    const choice = { label: 'Chooses a card', source: null, placement: 'top' };
    answers = [page([step(0, null)], 'foe'), page([step(1, 'foe', choice), step(2, 'foe', choice), step(3, 'foe', choice)], 'you')];
    const { result } = renderHook(() => useTable('x', 1000));
    await later(0);
    await later(1000);
    expect([result.current.step?.n, result.current.yours]).toEqual([3, true]);
  });

  it('leaves a card up for as long as somebody reads on, and goes on at once when they are done', async () => {
    const a = card('Bolt', 'Deal 3 damage to any target.');
    answers = [page([step(0, null, { board: holding({}) })], 'foe'), page([step(1, 'foe', { source: 'a', board: holding({ a }) })], 'you')];
    const { result } = renderHook(() => useTable('x', 1000));
    await later(0);
    await later(210);
    act(() => result.current.keep(true));
    await later(5000);
    expect([result.current.shows?.id, result.current.step?.n]).toEqual(['a', 0]);
    act(() => result.current.keep(false));
    expect([result.current.shows, result.current.step?.n]).toEqual([null, 1]);
  });

  it('knows how long what came last is still at it, also when that very step gives the turn back', async () => {
    answers = [page([step(0, null)], 'foe'), page([step(1, 'foe', { kind: 'evolve' })], 'you')];
    const game = { leaves: ({ kind }: Step) => (kind === 'evolve' ? 0.8 : 0) };
    const { result } = renderHook(() => useTable('x', 1000, game));
    await later(0);
    for (let ms = 0; ms < 2000 && !result.current.yours; ms += 50) await later(50);
    expect(result.current.rests()).toBeGreaterThan(650);
    await later(800);
    expect(result.current.rests()).toBe(0);
  });

  it('shows the beats of a step one after another, the person\'s own too, and only then its board', async () => {
    answers = [page([step(0, null)], 'you'), page([step(1, 'you', { beats: [{ kind: 'hit', words: 'Hit' }, { kind: 'fall', words: 'Falls' }] })], 'you')];
    const { result } = renderHook(() => useTable('x', 1000));
    await later(0);
    await act(async () => { await result.current.act('m'); });
    expect([result.current.step?.n, result.current.coming?.n, result.current.beat?.kind, result.current.yours]).toEqual([0, 1, 'hit', false]);
    await later(430);
    expect(result.current.beat?.kind).toBe('fall');
    await later(430);
    expect([result.current.step?.n, result.current.beat, result.current.yours]).toEqual([1, null, true]);
  });

  /** How long a card stays held up, to 50 ms. */
  const stays = async (result: { current: ReturnType<typeof useTable> }, id: string) => {
    let ms = 0;
    while (ms < 3000 && result.current.shows?.id !== id) await later((ms += 50, 50));
    for (ms = 0; ms < 5000 && result.current.shows?.id === id; ms += 50) await later(50);
    return ms;
  };
  const card = (name: string, text: string) => ({ name, text });
  const holding = (cards: Record<string, ReturnType<typeof card>>) => ({ turn: 1, you: {}, foe: {}, cards });

  it('holds up a card nobody has seen until its words can be read, shorter when it comes again, and goes on to what it does when asked', async () => {
    const [a, b, t] = [card('Bolt', 'Deal 3 damage to any target.'), card('Bolt', 'Deal 3 damage to any target.'), card('Jaws', 'Bites.')];
    answers = [page([step(0, null, { board: holding({}) })], 'foe'), page([
      step(1, 'foe', { source: 'a', board: holding({ a }) }),
      step(2, 'foe', { source: 'b', board: holding({ a, b, t }), beats: [{ kind: 'hit', words: 'Hit' }, { kind: 'trap', source: 't' }] }),
    ], 'you')];
    const { result } = renderHook(() => useTable('x', 1000));
    await later(0);
    await later(210);
    expect(result.current.shows).toEqual({ id: 'a', fresh: true });
    expect(await stays(result, 'a')).toBeGreaterThan(900);
    expect([result.current.step?.n, result.current.coming]).toEqual([1, null]);
    for (let ms = 0; ms < 1000 && !result.current.coming; ms += 50) await later(50);
    expect(result.current.shows).toEqual({ id: 'b', fresh: false });
    act(() => result.current.next());
    expect([result.current.step?.n, result.current.beat?.kind]).toEqual([1, 'hit']);
    act(() => result.current.next());
    expect(result.current.shows).toEqual({ id: 't', fresh: true });
    act(() => result.current.next());
    expect(result.current.step?.n).toBe(2);
  });

  // Every match held every card up as new, and that was a third of the longest wait in every game (2026-12-22).
  it('gives a card with more words longer, and holds none up as new that this browser has shown in another match, unless its words have changed', async () => {
    const shown = async (text: string) => {
      answers = [page([step(0, null, { board: holding({}) })], 'foe'), page([step(1, 'foe', { source: 'a', board: holding({ a: card('Bolt', text) }) })], 'you')];
      const { result, unmount } = renderHook(() => useTable('x', 1000));
      const ms = await stays(result, 'a');
      unmount();
      return ms;
    };
    const first = await shown('Deal 3 damage to any target.');
    const again = await shown('Deal 3 damage to any target.');
    const changed = await shown('Deal 2 damage to any target. If it falls, its owner draws a card and loses a stone.');
    expect(again).toBeLessThan(first / 2);
    expect(changed).toBeGreaterThan(first);
  });

  it('does not wait on what it finds in place of the cards read before', async () => {
    localStorage.setItem('hyperdraft:table:read:g', '{"Bolt": 3}');
    answers = [page([step(0, null, { board: holding({}) })], 'foe'), page([step(1, 'foe', { source: 'a', board: holding({ a: card('Bolt', 'Deal 3.') }) })], 'you')];
    const { result } = renderHook(() => useTable('x', 1000));
    await later(3000);
    expect([result.current.step?.n, result.current.yours]).toEqual([1, true]);
  });

  it('changes the numbers beat by beat as the game reads them, and leaves out what it does not show', async () => {
    const hits = [{ kind: 'hit', on: 'imp', left: 2 }, { kind: 'count' }, { kind: 'hit', on: 'imp', left: 1 }];
    const at = (health: number) => ({ turn: 1, you: {}, foe: {}, cards: { imp: { name: 'Imp', health } } });
    answers = [page([step(0, null, { board: at(3) })], 'foe'), page([step(1, 'foe', { beats: hits, board: at(1) })], 'you')];
    const game = { beat: (raw: Record<string, unknown>): Beat | null => (raw.kind === 'hit' ? { kind: 'hit', set: { 'imp.health': raw.left } } : null) };
    const { result } = renderHook(() => useTable('x', 1000, game));
    const seen = new Set<unknown>();
    for (let i = 0; i < 60; i++) {
      await later(50);
      seen.add(`${result.current.beat?.kind ?? '-'} ${String(result.current.board!.cards.imp.health)}`);
    }
    expect([...seen]).toEqual(['- 3', 'hit 2', 'hit 1', '- 1']);
  });

  it('shows nothing more while a panel stands over the board, and goes on after', async () => {
    answers = [page([step(0, null)], 'foe'), page([step(1, 'foe')], 'you')];
    const { result } = renderHook(() => useTable('x', 1000));
    act(() => result.current.wait(true));
    await later(3000);
    expect([result.current.step?.n, result.current.yours]).toEqual([0, false]);
    act(() => result.current.wait(false));
    await later(1500);
    expect([result.current.step?.n, result.current.yours]).toEqual([1, true]);
  });

  it('is not held up by the steps that arrive while one is being shown', async () => {
    answers = [page([step(0, null)], 'foe'), page([step(1, 'foe')], 'foe')];
    const { result } = renderHook(() => useTable('x', 1000));
    for (let n = 2; n < 14; n++) {
      await later(100);
      await act(async () => held(page([step(n, 'foe')], 'foe')));
    }
    expect(result.current.steps.length).toBeGreaterThan(9);
    expect(result.current.step!.n).toBeGreaterThan(0);
  });

  it('shows both sides at a pace when nobody at the page moves', async () => {
    const others = { watch: true, moves: [] };
    answers = [page([step(0, null)], 'foe', others), page([step(1, 'you'), step(2, 'foe')], 'foe', others)];
    const { result } = renderHook(() => useTable('x', 1000));
    await later(0);
    await later(210);
    expect([result.current.coming?.n, result.current.yours]).toEqual([1, false]);
    await later(1700);
    expect([result.current.step?.n, result.current.thinking]).toEqual([2, true]);
  });

  it('shows the next step at once when asked, and a reopened match as it stands', async () => {
    answers = [page([step(0, null), step(1, 'you'), step(2, 'foe'), step(3, 'foe')], 'you')];
    const { result } = renderHook(() => useTable('x', 1000));
    await later(0);
    expect([result.current.step?.n, result.current.yours]).toEqual([3, true]);
    answers = [page([step(4, 'you'), step(5, 'foe'), step(6, 'foe')], 'you')];
    act(() => void result.current.act('m'));
    await later(1);
    expect(result.current.step?.n).toBe(4);
    act(() => result.current.next());
    expect(result.current.step?.n).toBe(5);
    act(() => result.current.skip());
    expect([result.current.step?.n, result.current.yours]).toEqual([6, true]);
  });

  it('plays a new match from the deal when all that was done in it had no choice', async () => {
    answers = [page([step(0, null), step(1, 'you', { kind: 'alone' }), step(2, 'foe')], 'you')];
    const { result } = renderHook(() => useTable('x', 1000));
    await later(0);
    await later(210);
    expect([result.current.step?.n, result.current.coming?.n, result.current.yours]).toEqual([0, 1, false]);
  });

  it('does not put an old answer over a newer board', async () => {
    answers = [page([step(0, null), step(1, 'you')], 'you')];
    const { result } = renderHook(() => useTable('x'));
    await later(0);
    answers = [page([step(1, 'you'), step(2, 'you')], 'you'), page([], 'you', { last: 0 })];
    await act(async () => { await result.current.act('m'); });
    await act(async () => { await result.current.act('m'); });
    expect(result.current.steps.map((s) => s.n)).toEqual([0, 1, 2]);
    expect(result.current.page?.last).toBe(2);
  });

  it('returns why a move was refused, and lets the person go on', async () => {
    answers = [page([step(0, null)], 'you'), page([], 'you', { last: 0, refused: 'Needs 3 mana' })];
    const { result } = renderHook(() => useTable('x'));
    await later(0);
    let why: string | null = '';
    await act(async () => { why = await result.current.act('m'); });
    expect([why, result.current.yours]).toEqual(['Needs 3 mana', true]);
  });

  // A lost move counted as made: the card stayed at the pointer, and the next click anywhere played it (2026-12-22).
  it('sends a move the line has lost again until it is answered, and it is under way until then', async () => {
    answers = [page([step(0, null)], 'you'), 'down', { status: 503, detail: 'starting' }];
    const { result } = renderHook(() => useTable('x'));
    await later(0);
    const done = vi.fn();
    act(() => void result.current.act('m').then(done));
    await later(100);
    expect([result.current.offline, result.current.busy, result.current.yours]).toEqual([true, true, false]);
    vi.stubGlobal('fetch', (url: string, init?: RequestInit) => {
      asked.push(url.replace('/api/table/x', '') + (init?.method === 'POST' ? ` ${init.body as string}` : ''));
      return Promise.resolve(new Response(JSON.stringify(init?.method === 'POST' ? page([step(1, 'you')], 'you') : page([], 'you', { last: 0 }))));
    });
    expect(done).not.toHaveBeenCalled();
    await later(4000);
    expect(done.mock.calls).toEqual([[null]]);
    expect([result.current.offline, result.current.yours, result.current.step?.n]).toEqual([false, true, 1]);
    expect(new Set(asked.filter((a) => a.startsWith('/move')))).toEqual(new Set(['/move {"move":"m","at":0,"line":["m"]}']));
  });

  // The page stood at "is thinking" for ever: the look that had begun while it was our move was over, and none followed it (2026-12-22).
  it.each([['look', 'move'], ['move', 'look']])('goes on asking when the server is back and answers the %s and the %s at once', async (...order) => {
    answers = [page([step(0, null)], 'you'), 'down'];
    const { result } = renderHook(() => useTable('x', 1000));
    await later(0);
    act(() => void result.current.act('m'));
    const answer: Record<string, (p: Page) => void> = {};
    const theirs = page([step(2, 'foe')], 'you');
    vi.stubGlobal('fetch', (url: string, init?: RequestInit) => {
      if (url.includes('since=1')) return Promise.resolve(new Response(JSON.stringify(theirs)));
      return new Promise((ok) => { answer[init?.method === 'POST' ? 'move' : 'look'] = (p) => ok(new Response(JSON.stringify(p))); });
    });
    await later(3000);
    await act(async () => {
      for (const one of order) answer[one](one === 'move' ? page([step(1, 'you')], 'foe') : page([], 'you', { last: 0 }));
    });
    await later(6000);
    expect([result.current.step?.n, result.current.yours]).toEqual([2, true]);
  });

  it('says so when the server cannot make a move, and lets the person go on', async () => {
    answers = [page([step(0, null)], 'you'), { status: 500, detail: '' }, page([], 'you', { last: 0 })];
    const { result } = renderHook(() => useTable('x'));
    await later(0);
    let why: string | null = null;
    await act(async () => { why = await result.current.act('m'); });
    expect(why).toBeTruthy();
    await later(2000);
    expect([result.current.offline, result.current.yours]).toEqual([false, true]);
  });

  it('asks once for a preview, and again after an answer that was none', async () => {
    answers = [page([step(0, null)], 'you'), 'down'];
    const { result } = renderHook(() => useTable('x'));
    await later(0);
    await act(async () => { await result.current.look(move); });
    answers = [{ ok: false, reason: 'No' } as unknown as Page];
    await act(async () => { await result.current.look(move); await result.current.look(move); });
    expect(asked.filter((a) => a.startsWith('/preview'))).toHaveLength(2);
  });

  // A deploy that changed the cards adds a step to a match whose page waits for nothing: it is your move (2026-12-22).
  const updated = step(1, null, { kind: 'still', label: 'The game was updated' });
  it('catches up when a look at a move says that the match has moved on', async () => {
    answers = [page([step(0, null)], 'you'), { ok: false, reason: 'late' } as unknown as Page, page([updated], 'you')];
    const { result } = renderHook(() => useTable('x'));
    await later(0);
    await act(async () => { await result.current.look(move); });
    await later(0);
    expect([result.current.step?.label, result.current.yours]).toEqual(['The game was updated', true]);
  });

  it('says that a move was not made when the match had moved on without it, and not when it had been made', async () => {
    answers = [page([step(0, null)], 'you'), page([updated], 'you', { late: true }), page([step(2, 'you')], 'you', { late: true })];
    const { result } = renderHook(() => useTable('x'));
    await later(0);
    await act(async () => { await result.current.act('m'); });
    expect([result.current.step?.n, result.current.refused]).toEqual([1, 'That did not work. Try it again.']);
    await act(async () => { await result.current.act('m'); });
    expect([result.current.step?.n, result.current.refused]).toEqual([2, null]);
  });

  it('says when a match is gone', async () => {
    answers = [{ status: 410, detail: 'The game has changed too much for this match to go on.' }];
    const { result } = renderHook(() => useTable('x'));
    await later(0);
    expect(result.current.gone).toMatchObject({ status: 410, message: 'The game has changed too much for this match to go on.' });
  });
});
