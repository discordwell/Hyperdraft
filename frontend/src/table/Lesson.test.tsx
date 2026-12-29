/**
 * The door, and the tutorial that it leads to (the owner, 24 December 2026: every game has "Regular", "Hard" and a tutorial to click on). That each game's
 * own tutorial can be done as it says is played on the real rules by `tests/table/test_lessons.py`.
 */
import { board as plain, button, can, cleared, el, END, laid, later, made, move, open, page, plays, press, server, step as made_step } from '../test/table';
import { cleanup, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { Route } from 'react-router-dom';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import DoorPage from './Door';
import { follow, type Lesson } from './lesson-steps';
import { beginLesson, keepPicked, lastPicked, leftMatches, lessonIn } from './memory';
import { recordOf } from './record';
import type { Board, Move, Step } from './types';

const LESSON: Lesson = {
  seed: 31, later: 'Not this turn.',
  steps: [{ say: 'Burn a card.', do: { kind: 'burn' } }, { say: 'Strike.', do: { kind: 'attack', card: 'Cub' }, else: [{ say: 'Wake it first.', do: { kind: 'wake' } }] }],
};
const board = (turn = 1, more: object = {}): Board => plain({ turn, you: { hand: ['rock', 'bolt'], units: ['cub'] }, ...more });
const BURN = move('burn', { kind: 'burn', source: 'rock', placement: 'fire' }), RING = move('ring', { source: 'bolt' }), STRIKE = move('strike', { kind: 'attack', source: 'cub', targets: ['imp'] });
const step = (n: number, by: Step['by'], did?: Move, turn = 1, more: Partial<Step> = {}): Step =>
  made_step(n, board(turn), { by, kind: did?.kind ?? 'deal', label: '', source: did?.source ?? null, targets: did?.targets ?? [], placement: did?.placement ?? null, ...more });
const deal = step(0, null), burnt = step(1, 'you', BURN);
const says = (steps: Step[], moves: Move[], lesson = LESSON) => follow(lesson, steps, moves);

describe('where a tutorial stands', () => {
  it('means the moves of its step, goes on when that has been done whatever came before, and back when it is taken back', () => {
    expect(says([deal], [BURN, RING, END])).toMatchObject({ done: 0, say: 'Burn a card.', moves: [BURN] });
    expect(says([deal, step(1, 'you', RING), step(2, 'you', BURN)], [RING, STRIKE, END])).toMatchObject({ done: 1, say: 'Strike.', moves: [STRIKE] });
    expect(says([deal, burnt, step(2, 'you', undefined, 1, { undoes: 1 })], [BURN]).done).toBe(0);
    expect(says([deal, step(1, 'foe', BURN)], [BURN]).done).toBe(0);
    expect(says([deal, burnt, step(2, 'you', STRIKE)], [END]).over).toBe(true);
  });

  // 24, Pokémon: over a question of a card it said to end the turn, because "None" was the only button.
  it('says what comes first where it cannot be done yet, to end the turn where nothing can, and neither over a question', () => {
    const wake = move('wake', { kind: 'wake', source: 'cub' });
    expect(says([deal, burnt], [wake, END])).toMatchObject({ say: 'Wake it first.', moves: [wake] });
    expect(says([deal, burnt], [{ ...STRIKE, why_not: 'It sleeps' }, END])).toMatchObject({ say: 'Not this turn.', moves: [END] });
    expect(says([deal, burnt], [move('none', { kind: 'done' }), move('pick', { kind: 'choose', source: 'rock' })])).toMatchObject({ say: 'Answer this as you like.', moves: [] });
  });

  // 24, Nine Fires: it said "Now play it on a minion of yours" when nobody knew any more what "it" was.
  it('names the one card it means, and knows the card the step before was done with', () => {
    const told: Lesson = { ...LESSON, steps: [{ say: 'Take {card} up.', do: { kind: 'take' } }, { say: 'Now play {card}.', do: { kind: 'play', card: 'it' } }] }, take = move('take', { kind: 'take', source: 'rock' }), rock = move('rock', { source: 'rock' });
    expect(says([deal], [take, END], told)).toMatchObject({ say: 'Take Rock up.', moves: [take] });
    expect(says([deal, step(1, 'you', take)], [RING, rock, END], told)).toMatchObject({ done: 1, say: 'Now play Rock.', moves: [rock] });
  });

  // 24: Magic's was gone after one "End turn", for the hand that was kept for you and what you do in their turn counted as turns of yours; the draft's in the
  // third turn of whoever had done as it said.
  it('stays for whoever does what it says comes first, and is over after three turns of one\'s own way', () => {
    const ends = [1, 2, 3].map((n) => step(n, 'you', END, n + 1)), first: Lesson = { ...LESSON, steps: [{ ...LESSON.steps[0], else: [{ say: 'End your turn.', do: { kind: 'end_turn' } }] }, LESSON.steps[1]] };
    expect([says([deal, ...ends.slice(0, 2)], [BURN, END]).over, says([deal, ...ends], [BURN, END]).over, says([deal, ...ends], [BURN, END], first).over]).toEqual([false, true, false]);
    const keep = move('keep', { kind: 'keep' }), pass = move('pass', { kind: 'pass' }), kept: Lesson = { ...LESSON, before: [{ kind: 'keep' }] };
    const on = (n: number, did: Move | undefined, turn: number, active: Board['active']) => step(n, did ? 'you' : null, did, turn, { board: board(turn, { active }) });
    const two = [on(0, undefined, 0, 'you'), on(1, keep, 1, 'you'), on(2, END, 2, 'foe'), on(3, pass, 3, 'you'), on(4, END, 4, 'foe'), on(5, pass, 5, 'you')];
    expect([says(two, [BURN, END], kept).over, says([...two, on(6, END, 6, 'foe')], [BURN, END], kept).over]).toEqual([false, true]);
  });
});

const lesson = () => screen.queryByRole('complementary', { name: 'Tutorial' });
beforeEach(() => {
  laid();
  plays({ lesson: LESSON });
  const id = { id: 'm1' }, first = page([deal], [BURN, RING, END], id);
  Object.assign(server, {
    match: first, opened: first, moved: page([burnt], [STRIKE, RING, END]), preview: { ok: true, sure: true, board: board() },
    games: [{ id: 'small', name: 'Small', decks: ['a', 'b', 'c'].map((deck) => ({ id: deck, name: `Deck ${deck}` })), first: { you: 'a', foe: 'b' }, levels: ['regular', 'hard'] }],
  });
});
afterEach(cleared);

describe('in a match', () => {
  const burn = async () => {
    await waitFor(() => expect(lesson()).toHaveTextContent('Burn a card.'));
    await later();
    press(el('rock'), 'touch');
    await later();
    press(document.querySelector('[data-place=fire]')!, 'touch', 300, 5);
    await waitFor(() => expect(made()).toEqual(['burn']));
  };
  beforeEach(() => beginLesson('small', 'm1'));

  it('lights only what it means, and goes on once that is done', async () => {
    open();
    await waitFor(() => expect([can('rock'), can('bolt')]).toEqual(['use', undefined]));
    await burn();
    await waitFor(() => expect(lesson()).toHaveTextContent('Strike.'));
    expect([can('cub'), can('bolt')]).toEqual(['use', undefined]);
  });

  // 24, Minecraft: "End your turn" with every card dark said that nothing else could be done; it could.
  it('leaves what can still be used its light when it says to end the turn', async () => {
    server.moved = page([burnt], [RING, END]);
    open();
    await burn();
    await waitFor(() => expect(lesson()).toHaveTextContent('Not this turn.'));
    expect(can('bolt')).toBe('use');
  });

  // 29, Nine Fires: in the middle of a turn sentence, dots and Skip were gone at once, a step still open, and the board grew: had one done something wrong?
  it('has a last word also for whoever went their own way', async () => {
    const own = [1, 2, 3, 4].map((n) => step(n, 'you', RING, n));
    server.match = page([deal, ...own], [BURN, RING, END], { id: 'm1' });
    open();
    await waitFor(() => expect(lesson()).toHaveTextContent('That was the tutorial.'));
    fireEvent.click(button('Play on'));
    expect(lesson()).toBeNull();
  });

  // 24, Finance and Clankers: "You cannot pay any back today, so end your turn" stood over their attack.
  it('has no line of your turn over theirs', async () => {
    server.moved = page([burnt, step(2, 'foe', RING, 2, { board: board(2, { active: 'foe' }) })], [], { turn: 'foe', moving: 'foe' });
    open();
    await burn();
    await waitFor(() => expect(lesson()).toHaveTextContent('Now it is their turn.'), { timeout: 5000 });
  });

  // 24: the draft's tutorial ended when the deck stood, and the first match taught nothing.
  it('comes in the first match of a draft that was the tutorial, is gone for good with one press of Skip, and is in no other match', async () => {
    lessonIn('small', 'r1');
    server.match = { ...page([deal], [BURN, RING, END], { run: 'r1' }), id: 'm2' };
    for (const [at, there] of [['m2', true], ['m2', false], ['m3', false]] as const) {
      const { unmount } = open(`/play/${at}`);
      await waitFor(() => expect(can('rock')).toBe('use'));
      expect([at, lesson() !== null]).toEqual([at, there]);
      if (there) fireEvent.click(button('Skip'));
      await later();
      expect([lesson(), can('bolt')]).toEqual([null, 'use']);
      unmount();
    }
  });

  // 29, SCP's new players: slip and "Skip" were gone all at once, and one stood in the middle of a match and knew no way to one's own.
  it('says that it is over, with a way on and a way to a match of one\'s own', async () => {
    server.moved = page([step(1, 'you', BURN), step(2, 'you', STRIKE)], [RING, END]);
    open();
    await burn();
    await waitFor(() => expect(lesson()).toHaveTextContent(/That was the tutorial/), { timeout: 5000 });
    expect(within(lesson() as HTMLElement).getByRole('link', { name: 'New match' })).toHaveAttribute('href', '/draft/small');
    fireEvent.click(button('Play on'));
    await later();
    expect(lesson()).toBeNull();
  });

  // 29, SCP: who had skipped the tutorial and given its match up had "Lost on Regular" at the door.
  it('does not stand in the record, also when the lesson was over before the match was', async () => {
    open();
    await waitFor(() => expect(can('rock')).toBe('use'));
    fireEvent.click(button('Skip'));
    server.moved = page([step(1, null, undefined, 1, { kind: 'over', label: 'conceded' })], [], { turn: null, over: { won: false, cause: 'conceded', turns: 1 } });
    for (const name of ['Menu', 'Give up', 'Yes, give up']) fireEvent.click(button(name));
    await screen.findByRole('dialog', { name: 'The match is over' }, { timeout: 5000 });
    expect(recordOf('small').matches).toEqual({});
  });
});

describe('the door', () => {
  const visit = async (word: string) => {
    open('/draft/small', <Route path="/draft/:game" element={<DoorPage />} />);
    await screen.findByRole('button', { name: word });
    await later();
  };
  const opened = () => server.sent.filter((s) => s.path === '').map((s) => s.body);

  it.each([['Regular', 'regular'], ['Hard', 'hard']])('%s begins with one press, with the decks played last, and with nothing before the table', async (word, level) => {
    keepPicked('small', { you: 'c', foe: 'b', level: 'hard' });
    await visit(word);
    fireEvent.click(button(word));
    await waitFor(() => expect(can('bolt')).toBe('use'));
    expect([opened(), lesson(), screen.queryByRole('dialog')]).toEqual([[expect.objectContaining({ game: 'small', deck: 'c', foe_deck: 'b', level })], null, null]);
  });

  // 27, SCP: a deck was chosen, its page read in the wiki, and the match began with the decks played last. It had to be given up, and counted as lost.
  it('still has the decks that were chosen when one comes back to it, and forgets them once others are played', async () => {
    const chosen = () => ['You play', 'Against'].map((seat) => within(screen.getByRole('radiogroup', { name: seat })).getByRole('radio', { checked: true }).getAttribute('aria-label'));
    keepPicked('small', { you: 'a', foe: 'b', level: 'hard' });
    await visit('Regular');
    fireEvent.click(within(screen.getByRole('radiogroup', { name: 'You play' })).getByRole('radio', { name: 'Deck c' }));
    expect(chosen()).toEqual(['Deck c', 'Deck b']);
    cleanup();
    await visit('Regular');
    expect([chosen(), lastPicked('small')!.you]).toEqual([['Deck c', 'Deck b'], 'a']);
    cleanup();
    keepPicked('small', { you: 'b', foe: 'a', level: 'hard' });
    await visit('Regular');
    expect(chosen()).toEqual(['Deck b', 'Deck a']);
  });

  // Decided by the coordinator, 2026-12-29: where nobody has chosen the other deck, Hard puts one that answers yours beside it.
  it.each([
    ['Regular', [], 'b'], ['Hard', [], 'c'], ['Hard', ['b'], 'b'], ['Hard', ['b', 'b'], 'c'],
  ])('%s plays the deck that is right for it, after %j was pressed among theirs: %s', async (word, pressed, foe) => {
    const [a, ...rest] = (server.games as { decks: object[] }[])[0].decks;
    (server.games as { decks: object[] }[])[0].decks = [{ ...a, answers: ['c'] }, ...rest];
    keepPicked('small', { you: 'a', foe: 'b', level: 'regular' });
    await visit('Regular');
    for (const deck of pressed) fireEvent.click(within(screen.getByRole('radiogroup', { name: 'Against' })).getByRole('radio', { name: `Deck ${deck}` }));
    // The page named one deck, and Hard came with another (a player, 2026-12-29): what stands there is what comes, whichever is pressed.
    const theirs = screen.getByRole('radiogroup', { name: 'Against' }), named = within(theirs).queryAllByRole('radio', { checked: true }).map((r) => r.getAttribute('aria-label'));
    expect(named).toEqual(pressed.length === 1 ? ['Deck b'] : []);
    if (!named.length) expect(theirs.querySelector('.t-seat-free')?.textContent).toBe('RegularDeck bHardDeck c');
    fireEvent.click(button(word));
    await waitFor(() => expect(opened()).toEqual([expect.objectContaining({ deck: 'a', foe_deck: foe })]));
  });

  it('gives the tutorial to whoever asks, and leaves the match they had and the decks they play', async () => {
    const mine = { you: 'c', foe: 'b', level: 'hard' } as const;
    keepPicked('small', mine);
    localStorage.setItem('hyperdraft:table:left', JSON.stringify({ small: { id: 'm9', game: 'small', you: 'C', foe: 'B', level: 'hard', turn: 4, at: 1 } }));
    await visit('Tutorial');
    fireEvent.click(button('Tutorial'));
    await waitFor(() => expect(lesson()).toHaveTextContent('Burn a card.'));
    expect([opened(), lastPicked('small'), leftMatches().small.id]).toEqual([[{ game: 'small', level: 'regular', seed: 31 }], mine, 'm9']);
  });

  // 23, Clankers: its tutorial began at the opening hand, which was kept already.
  it('begins a tutorial where the moves made before it have led', async () => {
    plays({ lesson: { ...LESSON, before: [{ kind: 'burn' }] } });
    server.moved = () => server.match = page([deal, burnt], [STRIKE, RING, END]);
    await visit('Tutorial');
    fireEvent.click(button('Tutorial'));
    await waitFor(() => expect(lesson()).toHaveTextContent('Strike.'));
  });
});
