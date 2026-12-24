/** A game's first lesson: what it points out, what is let be, and how it comes and goes. The lessons themselves are played on the real rules by tests/table/test_lessons.py. */
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import type { Board, GameOnTable, Move, Page, Step } from './types';
import DoorPage from './Door';
import { Controls, Hand, Thing } from './kit';
import { follow, type Lesson } from './lesson-steps';
import MatchPage from './Match';
import { beginLesson, keepPicked, lastPicked, leftMatches, lessonIn } from './memory';
import { defineGame, loadGame } from './module';

vi.mock('./module', async (real) => ({ ...(await real<object>()), loadGame: vi.fn() }));

const LESSON: Lesson = {
  seed: 31, later: 'Not this turn.',
  steps: [
    { say: 'Burn a card.', do: { kind: 'burn', at: 'you.front' } },
    { say: 'Strike.', do: { kind: 'attack', card: 'Fox' }, else: [{ say: 'Wake it first.', do: { kind: 'wake' } }] },
  ],
};
const move = (id: string, kind: string, source: string | null = null, targets: string[] = [], more: Partial<Move> = {}): Move =>
  ({ id, label: id, kind, source, targets, modes: [], placement: null, x: null, why_not: null, chance: false, attackers: [], blocks: [], ...more });
const board = (turn = 1): Board =>
  ({ turn, you: { hand: ['log', 'bell'], front: 'fox' }, foe: { front: 'imp' }, cards: { log: { name: 'Log' }, bell: { name: 'Bell' }, fox: { name: 'Fox' }, imp: { name: 'Imp' } } });
const BURN = move('burn', 'burn', 'log', [], { placement: 'mouth_fox' }), RING = move('ring', 'play', 'bell'), END = move('end', 'end_turn'), STRIKE = move('strike', 'attack', 'fox', ['imp']);
const step = (n: number, by: Step['by'], did?: Move, turn = 1, undoes: number | null = null): Step =>
  ({ n, by, kind: did?.kind ?? 'deal', label: '', source: did?.source ?? null, targets: did?.targets ?? [], placement: did?.placement ?? null, board: board(turn), beats: [], undoes });

describe('where a lesson stands', () => {
  const deal = step(0, null), burnt = step(1, 'you', BURN);
  it('means the moves of its step, by a card, by where it goes, or by a place that names a card', () => {
    expect(follow(LESSON, [deal], [BURN, RING, END])).toMatchObject({ done: 0, say: 'Burn a card.', moves: [BURN] });
    expect(follow(LESSON, [deal, burnt], [RING, STRIKE, END])).toMatchObject({ done: 1, say: 'Strike.', moves: [STRIKE] });
  });
  it('goes on when it has been done, whatever was done before, and back when that is taken back', () => {
    expect(follow(LESSON, [deal, step(1, 'you', RING), step(2, 'you', BURN)], [STRIKE]).done).toBe(1);
    expect(follow(LESSON, [deal, burnt, step(2, 'you', undefined, 1, 1)], [BURN]).done).toBe(0);
    expect(follow(LESSON, [deal, step(1, 'foe', BURN)], [BURN]).done).toBe(0);
  });
  it('says what comes first where it cannot be done yet, and to end the turn where nothing can', () => {
    const wake = move('wake', 'wake', 'fox');
    expect(follow(LESSON, [deal, burnt], [wake, END])).toMatchObject({ say: 'Wake it first.', moves: [wake] });
    expect(follow(LESSON, [deal, burnt], [{ ...STRIKE, why_not: 'It sleeps' }, END])).toMatchObject({ say: 'Not this turn.', moves: [END] });
    // Over a question of a card it said to end the turn, because "None" was the only button (Pokemon, 2026-12-24).
    expect(follow(LESSON, [deal, burnt], [move('none', 'done'), move('pick', 'choose', 'log')])).toMatchObject({ moves: [] });
  });
  it('says a line only while the board is as it says, and what helps at any step after what helps at this one', () => {
    const told: Lesson = {
      ...LESSON, else: [{ say: 'Ring it.', do: { kind: 'play' } }],
      steps: [{ say: 'It is late.', do: { kind: 'burn' }, if: { turn: 3 }, else: [{ say: 'The imp is there.', do: { kind: 'burn' }, if: { 'foe.front': 'imp', 'you.hand.0': 'log', turn: 2 } }] }],
    };
    const said = (turn: number) => follow(told, [{ ...deal, board: board(turn) }], [BURN, RING, END]).say;
    expect([1, 2, 3, 4].map(said)).toEqual(['Ring it.', 'The imp is there.', 'It is late.', 'It is late.']);
  });
  it('says a line that speaks of another card only while that can be played too', () => {
    const told: Lesson = { ...LESSON, steps: [{ say: 'Save the bell and end your turn.', do: { kind: 'end_turn' }, beside: { kind: 'play', card: 'Bell' } }] };
    expect(follow(told, [deal], [RING, END])).toMatchObject({ say: 'Save the bell and end your turn.', moves: [END] });
    expect(follow(told, [deal], [{ ...RING, why_not: 'Not now' }, END]).say).toBe('Not this turn.');
  });
  // Nine Fires said "Now play it on a minion of yours" and "It needs a minion" when nobody knew any more what "it" was (2026-12-24).
  it('names the one card it means, and knows the card the step before was done with', () => {
    const told: Lesson = {
      ...LESSON,
      steps: [{ say: 'Take {card} up.', do: { kind: 'take' } }, { say: 'Now play {card}.', do: { kind: 'play', card: 'it' }, else: [{ say: 'Play {card} first.', do: { kind: 'play' } }] }],
    };
    const TAKE = move('take', 'take', 'log'), OTHER = move('other', 'take', 'bell'), LOG = move('log', 'play', 'log'), taken = step(1, 'you', TAKE);
    expect(follow(told, [deal], [TAKE, OTHER, END])).toMatchObject({ say: 'Take Log up.', moves: [TAKE] });
    expect(follow(told, [deal, taken], [RING, LOG, END])).toMatchObject({ done: 1, say: 'Now play Log.', moves: [LOG] });
    expect(follow(told, [deal, taken], [RING, END])).toMatchObject({ done: 1, say: 'Play Bell first.', moves: [RING] });
    expect(follow(told, [deal, taken, step(2, 'you', LOG)], [END])).toMatchObject({ done: 2, over: true });
  });
  // SCP waits for the first lie: whoever breaks in and finds a monster has done what it says, though it goes on saying it.
  it('waits for what comes of a move, and does not end meanwhile', () => {
    const waits: Lesson = { ...LESSON, steps: [{ say: 'Break in again.', do: { kind: 'run', came: 'lie' }, else: [{ say: 'Break the door.', do: { kind: 'break' } }] }, LESSON.steps[1]] };
    const RUN = move('run', 'run'), came = (n: number, what: string, did = RUN) => ({ ...step(n, 'you', did, n), beats: [{ kind: '', what }] }) as unknown as Step;
    const four = [deal, came(1, 'steal'), came(2, 'steal'), came(3, 'wreck', move('break', 'break')), came(4, 'steal')];
    expect(follow(waits, four, [RUN, END])).toMatchObject({ done: 0, over: false, say: 'Break in again.', moves: [RUN] });
    expect(follow(waits, [...four, came(5, 'lie')], [STRIKE, END])).toMatchObject({ done: 1, say: 'Strike.' });
  });
  it('is over at its end, and for somebody who plays three turns of their own', () => {
    expect(follow(LESSON, [deal, burnt, step(2, 'you', STRIKE)], [END]).over).toBe(true);
    const ends = [1, 2, 3].map((n) => step(n, 'you', END, n + 1));
    expect(follow(LESSON, [deal, ...ends.slice(0, 2)], [BURN, END]).over).toBe(false);
    expect(follow(LESSON, [deal, ...ends], [BURN, END]).over).toBe(true);
  });
  // The draft's was gone in the third turn of whoever had played a land and ended the turn, as it said, until a creature could be paid (2026-12-24).
  it('stays for whoever does what it says comes first', () => {
    const first: Lesson = { ...LESSON, steps: [{ say: 'Burn a card.', do: { kind: 'burn' }, else: [{ say: 'End your turn.', do: { kind: 'end_turn' } }] }, LESSON.steps[1]] };
    const ends = [1, 2, 3, 4].map((n) => step(n, 'you', END, n + 1)), rings = [1, 2, 3].map((n) => step(n, 'you', RING, n + 1));
    expect(follow(first, [deal, ...ends], [BURN, END])).toMatchObject({ done: 0, over: false, say: 'Burn a card.' });
    expect(follow(first, [deal, ...rings], [BURN, END]).over).toBe(true);
  });
  // Magic's was gone after one "End turn": the hand that was kept for you and what you do in their turn counted as turns of yours (2026-12-24).
  it('counts neither what was made for you nor what you do in their turn', () => {
    const KEEP = move('keep', 'keep'), PASS = move('pass', 'pass'), kept: Lesson = { ...LESSON, before: [{ kind: 'keep' }] };
    const on = (n: number, by: Step['by'], did: Move, turn: number, active: Board['active']): Step => ({ ...step(n, by, did), board: { ...board(turn), active } });
    const two = [{ ...deal, board: { ...board(0), active: 'you' as const } }, on(1, 'you', KEEP, 1, 'you'), on(2, 'you', END, 2, 'foe'), on(3, 'you', PASS, 3, 'you'), on(4, 'you', END, 4, 'foe'), on(5, 'you', PASS, 5, 'you')];
    expect(follow(kept, two, [BURN, END])).toMatchObject({ done: 0, over: false, say: 'Burn a card.' });
    expect(follow(kept, [...two, on(6, 'you', END, 6, 'foe')], [BURN, END]).over).toBe(true);
  });
});

function Small() {
  return <div><Thing id="fox" /><Thing id="imp" /><Hand /><Controls /></div>;
}
const small = defineGame({
  id: 'small', name: 'Small', line: '', theme: {}, Board: Small, Face: ({ card }) => <i>{card?.name}</i>, lesson: LESSON,
  intro: [{ title: 'Page one', text: '', picture: null }, { title: 'Page two', text: '', picture: null }],
});
const page = (steps: Step[], moves: Move[], more: Partial<Page> = {}): Page => ({
  id: 'm1', game: 'small', level: 'hard', decks: { you: { id: 'a', name: 'Alpha' }, foe: { id: 'b', name: 'Beta' } }, last: steps[steps.length - 1].n,
  steps, turn: 'you', ask: 'main', moves, undo: { can: false, why: null }, over: null, watch: false, moving: 'you', guest: null, ...more,
});
const served: GameOnTable = { id: 'small', name: 'Small', decks: ['a', 'b', 'c'].map((id) => ({ id, name: `Deck ${id}` })), first: { you: 'a', foe: 'b' }, levels: ['regular', 'hard'] };

let sent: { path: string; body: Record<string, unknown> }[], after: Page, first: Partial<Page>;
beforeEach(() => {
  first = {};
  localStorage.clear();
  vi.mocked(loadGame).mockResolvedValue(small);
  sent = [];
  after = page([step(1, 'you', BURN)], [STRIKE, RING, END]);
  vi.stubGlobal('fetch', async (url: string, init?: RequestInit) => {
    const path = url.replace(/^\/api\/table/, '').replace(/\?.*/, '');
    if (init?.method !== 'POST') return new Response(JSON.stringify(path === '/games' ? { games: [served] } : page([step(0, null)], [BURN, RING, END], { id: path.slice(1), ...first })));
    sent.push({ path, body: JSON.parse(init.body as string) });
    return new Response(JSON.stringify(path === '' ? page([step(0, null)], [BURN, RING, END], { id: `m${sent.length}` }) : path.endsWith('/preview') ? { ok: false, reason: 'late' } : after));
  });
});
afterEach(() => vi.unstubAllGlobals());

const at = (path: string) => render(
  <MemoryRouter initialEntries={[path]}><Routes><Route path="/draft/:game" element={<DoorPage />} /><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>,
);
const lesson = () => screen.queryByRole('complementary', { name: 'Tutorial' });
const lit = (name: string) => screen.getAllByLabelText(name)[0].dataset.can;

describe('the lesson in a match', () => {
  beforeEach(() => beginLesson('small', 'm1'));
  it('lights only what it means, lets everything else be done, and goes on once it is', async () => {
    at('/play/m1');
    await waitFor(() => expect(lesson()).toHaveTextContent('Burn a card.'));
    expect(screen.queryByText('Page one')).toBeNull();
    expect([lit('Log'), lit('Bell')]).toEqual(['use', undefined]);
    const bell = screen.getAllByLabelText('Bell')[0];
    document.elementFromPoint = () => bell;
    fireEvent(bell, new PointerEvent('pointerdown', { bubbles: true, clientX: 10, clientY: 200, button: 0, pointerType: 'mouse', pointerId: 1 }));
    fireEvent(window, new PointerEvent('pointerup', { bubbles: true, clientX: 10, clientY: 200, button: 0, pointerType: 'mouse', pointerId: 1 }));
    await waitFor(() => expect(bell.dataset.held).toBe('click'));
    fireEvent.keyDown(window, { key: 'Escape' });
    act(() => screen.getAllByLabelText('Log')[0].focus());
    fireEvent.keyDown(document.activeElement!, { key: 'Enter' });
    fireEvent.keyDown(document.activeElement!, { key: 'Enter' });
    await waitFor(() => expect(sent.filter((s) => s.path.endsWith('/move')).map((s) => s.body.move)).toEqual(['burn']));
    await waitFor(() => expect(lesson()).toHaveTextContent('Strike.'));
    expect([lit('Fox'), lit('Bell')]).toEqual(['use', undefined]);
  });

  // "End your turn" with every card dark said that nothing else could be done; it could (Minecraft, 2026-12-24).
  it('leaves what can still be used its light when it says to end the turn', async () => {
    after = page([step(1, 'you', BURN)], [RING, END]);
    at('/play/m1');
    await waitFor(() => expect(lesson()).toHaveTextContent('Burn a card.'));
    act(() => screen.getAllByLabelText('Log')[0].focus());
    fireEvent.keyDown(document.activeElement!, { key: 'Enter' });
    fireEvent.keyDown(document.activeElement!, { key: 'Enter' });
    await waitFor(() => expect(lesson()).toHaveTextContent('Not this turn.'));
    await waitFor(() => expect(lit('Bell')).toBe('use'));
  });

  // "You cannot pay any back today, so end your turn" stood over their attack (Finance, Clankers, 2026-12-24).
  it('has no line of your turn over theirs, nor over a question it does not know', async () => {
    const theirs = { ...step(2, 'foe', RING, 2), board: { ...board(2), active: 'foe' as const } };
    after = page([step(1, 'you', RING), theirs], [], { turn: 'foe' });
    at('/play/m1');
    await waitFor(() => expect(lesson()).toHaveTextContent('Burn a card.'));
    const bell = screen.getAllByLabelText('Bell')[0];
    act(() => bell.focus());
    fireEvent.keyDown(document.activeElement!, { key: 'Enter' });
    fireEvent.keyDown(document.activeElement!, { key: 'Enter' });
    await waitFor(() => expect(lesson()).toHaveTextContent('Now it is their turn.'), { timeout: 4000 });
    expect(follow(LESSON, [step(0, null), theirs], [move('none', 'done'), move('pick', 'choose', 'log')])).toMatchObject({ say: 'Answer this as you like.', moves: [] });
  });

  // The draft's tutorial ended when the deck stood, and the first match taught nothing (2026-12-24).
  it('comes in the first match of a draft that was the tutorial, and in that one only', async () => {
    lessonIn('small', 'r1');
    first = { run: 'r1' };
    const seen = at('/play/m2');
    await waitFor(() => expect(lesson()).toHaveTextContent('Burn a card.'));
    fireEvent.click(screen.getByRole('button', { name: 'Skip' }));
    seen.unmount();
    at('/play/m3');
    await waitFor(() => expect(lit('Bell')).toBe('use'));
    expect(lesson()).toBeNull();
  });

  it('is gone for good with one press of Skip', async () => {
    const seen = at('/play/m1');
    fireEvent.click(await screen.findByRole('button', { name: 'Skip' }));
    expect(lesson()).toBeNull();
    await waitFor(() => expect(lit('Bell')).toBe('use'));
    seen.unmount();
    at('/play/m1');
    await waitFor(() => expect(lit('Bell')).toBe('use'));
    expect(lesson()).toBeNull();
    expect(screen.queryByText('Page one')).toBeNull(); // what the pages say it has had
  });
});

// Owner, 2026-12-24: every game has "Regular" and "Hard" and a tutorial to click on, instead of a new game first and then how hard.
describe('the door', () => {
  const press = async (name: string) => fireEvent.click(await screen.findByRole('button', { name }));
  const opened = () => sent.filter((s) => s.path === '').map((s) => s.body);
  it.each([['Regular', 'regular'], ['Hard', 'hard']])('%s begins with one press, with nothing before the table', async (word, level) => {
    at('/draft/small');
    await press(word);
    await waitFor(() => expect(lit('Bell')).toBe('use'));
    expect(opened()).toEqual([expect.objectContaining({ game: 'small', deck: 'a', foe_deck: 'b', level })]);
    expect([lesson(), screen.queryByText('Page one')]).toEqual([null, null]);
  });

  it('begins with the decks played last, at either strength, or with those picked on it', async () => {
    keepPicked('small', { you: 'c', foe: 'b', level: 'hard' });
    at('/draft/small');
    expect((await screen.findAllByRole('radio', { name: 'Deck c' }))[0]).toBeChecked();
    fireEvent.click(screen.getAllByRole('radio', { name: 'Deck a' })[1]);
    await press('Regular');
    await waitFor(() => expect(opened()).toEqual([expect.objectContaining({ deck: 'c', foe_deck: 'a', level: 'regular' })]));
  });

  it('gives the tutorial to whoever asks, and leaves the match they had and the decks they play', async () => {
    const mine = { you: 'c', foe: 'b', level: 'hard' } as const;
    keepPicked('small', mine);
    localStorage.setItem('hyperdraft:table:left', JSON.stringify({ small: { id: 'm9', game: 'small', you: 'C', foe: 'B', level: 'hard', turn: 4, at: 1 } }));
    at('/draft/small');
    await press('Tutorial');
    await waitFor(() => expect(lesson()).toHaveTextContent('Burn a card.'));
    expect(opened()).toEqual([{ game: 'small', level: 'regular', seed: 31 }]);
    expect([lastPicked('small'), leftMatches().small.id]).toEqual([mine, 'm9']);
  });

  it('deals the tutorial with decks of its own, if it names two', async () => {
    vi.mocked(loadGame).mockResolvedValue({ ...small, lesson: { ...LESSON, decks: { you: 'c', foe: 'a' } } } as typeof small);
    at('/draft/small');
    await press('Tutorial');
    await waitFor(() => expect(opened()).toEqual([{ game: 'small', level: 'regular', seed: 31, deck: 'c', foe_deck: 'a' }]));
  });

  it('begins a tutorial where the moves made before it have led', async () => { // Clankers' began at the opening hand, which was kept already (2026-12-23)
    vi.mocked(loadGame).mockResolvedValue({ ...small, lesson: { ...LESSON, before: [{ kind: 'burn' }] } } as typeof small);
    const ask = globalThis.fetch, burnt = page([step(0, null), step(1, 'you', BURN)], [STRIKE, RING, END]);
    vi.stubGlobal('fetch', async (url: string, init?: RequestInit) =>
      (init?.method !== 'POST' && sent.some((s) => s.path.endsWith('/move')) ? new Response(JSON.stringify(burnt)) : ask(url, init)));
    at('/draft/small');
    await press('Tutorial');
    await waitFor(() => expect(lesson()).toHaveTextContent('Strike.'));
  });
});
