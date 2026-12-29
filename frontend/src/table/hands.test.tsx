/** What a hand means is what is done: with a mouse, with a finger, with the keys. Every test names what went wrong, and when (December 2026). */
import { act, fireEvent, screen, waitFor, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Controls, Hand, MoveButton, Thing, usePlay } from './kit';
import type { Board, Move } from './types';
import {
  board, button, can, CARDS, cleared, drag, el, END, escape, held, HIT, laid, later, letGo, lies, looked, made, move, note, page, place, plays, point, press, pull,
  ROCK, server, sit, Small, step, table, thing, under, type By,
} from '../test/table';

beforeEach(laid);
afterEach(cleared);
const BY: By[] = ['mouse', 'touch'];
/** The Imp and the Orc stand there, and these moves can be made. */
const two = (...moves: Move[]) => { server.match = page([step(0, board({}, { units: ['imp', 'orc'] }))], moves); };
const each = (source: string, more: object = {}) => ['imp', 'orc'].map((at) => move(`${source}-${at}`, { source, targets: [at], ...more }));
const hand = () => document.querySelector('[data-hand]')!;

describe('one target', () => {
  // The promise of BRIEF.md: over a target it shows what it does, and let go there does it.
  it.each(BY)('pulled there it shows what it does, and let go does it: %s', async (by) => {
    await sit();
    pull(el('bolt'), el('imp'), by);
    await waitFor(() => expect(el('imp').dataset.fate).toBe('dies'));
    expect(made()).toEqual([]);
    letGo(by);
    await waitFor(() => expect(made()).toEqual(['hit']));
    await waitFor(() => expect(thing('imp')).toBeNull());
  });

  // 28, Finance: a Trader pulled by its places for Debt, which are buttons, borrowed on the way and did not attack.
  it.each(BY)('pulled by a button that lies on it, it comes along, and the button does nothing: %s', async (by) => {
    const lends = move('lend', { source: 'orc' });
    plays({ Board: () => <><Thing id="imp" /><Thing id="orc"><MoveButton move={lends} /></Thing><Hand /></> });
    two(move('strike', { source: 'orc', targets: ['imp'] }), lends);
    await sit('orc');
    drag(button('lend'), el('imp'), by);
    await waitFor(() => expect(made()).toEqual(['strike']));
  });

  // 29, Clankers: a drone was pulled off the robot it rode on, and the whole robot came along; before that a press on the drone had taken the drone, where the robot was meant.
  it.each(BY)('a part that a pull takes by itself comes along alone, and a press on it is one on the whole: %s', async (by) => {
    plays({ Board: () => <><Thing id="imp" /><Thing id="orc"><i className="part" data-pulls="rock" /></Thing><Hand /></> });
    two(move('strike', { source: 'orc', targets: ['imp'] }), move('drops', { source: 'rock', targets: ['imp'] }));
    await sit('orc');
    const part = document.querySelector('.part')!;
    press(part, by);
    await waitFor(() => expect(held('orc')).toBeDefined());
    escape();
    await waitFor(() => expect(held('orc')).toBeUndefined());
    drag(part, el('imp'), by);
    await waitFor(() => expect(made()).toEqual(['drops']));
  });

  // 22: a blocker aimed at another attacker made the row slide, and the second touch fell on its neighbour, again and again.
  it('on a phone the first touch shows, the second does, also when that has slid away', async () => {
    two(HIT, move('other', { source: 'bolt', targets: ['orc'] }));
    await sit();
    press(el('bolt'), 'touch', 30, 300);
    press(el('imp'), 'touch', 200, 80);
    await waitFor(() => expect(looked()).toContain('hit'));
    expect(made()).toEqual([]);
    press(el('orc'), 'touch', 203, 84);
    await waitFor(() => expect(made()).toEqual(['hit']));
  });

  // 28, Clankers: an old program was touched, and nobody was asked yet what it runs on; the red line to it looked as if one were aiming already.
  it('on a phone the first touch does it where the game asks on only after it', async () => {
    plays({ Board: () => <><Thing id="imp" data-asks="next" /><Thing id="orc" /><Hand /></> });
    two(HIT, move('other', { source: 'bolt', targets: ['orc'] }));
    await sit();
    press(el('bolt'), 'touch', 30, 300);
    press(el('orc'), 'touch', 300, 80);
    await waitFor(() => expect(looked()).toContain('other'));
    expect(made()).toEqual([]);
    press(el('imp'), 'touch', 200, 80);
    await waitFor(() => expect(made()).toEqual(['hit']));
  });

  // 28, Clankers on a phone: an old program was pulled onto a robot like the same card out of the hand, and nothing happened.
  describe('an answer that hangs there like a card is pulled like one', () => {
    const asks = [move('on-orc', { targets: ['orc'] }), move('on-rock', { targets: ['bolt'] })];
    const hung = async (how: string) => {
      plays({ Board: () => <><Thing id="imp" data-asks={how} /><Thing id="orc" /><Hand /></> });
      two(HIT, move('other', { source: 'bolt', targets: ['orc'] }));
      await sit();
      press(el('bolt'), 'mouse', 30, 300);
    };
    it.each(BY)('and what the game asks after it is answered where it is let go: %s', async (by) => {
      await hung('next');
      server.moved = page([step(1, board({}, { units: ['imp', 'orc'] }))], asks);
      pull(el('imp'), el('orc'), by);
      await waitFor(() => expect(made()).toEqual(['hit']));
      await waitFor(() => expect(can('orc')).toBeDefined());
      letGo(by);
      await waitFor(() => expect(made()).toEqual(['hit', 'on-orc']));
    });
    it('and one that asks nothing more is given where it is let go', async () => {
      await hung('whole');
      pull(el('imp'), table());
      expect(made()).toEqual([]);
      letGo();
      await waitFor(() => expect(made()).toEqual(['hit']));
    });
  });

  // 28, Clankers: the sixth card of the first hand had been read, and stood raised, as if chosen, while the fourth and fifth were marked.
  it('a card that was read goes down when another one is pressed', async () => {
    plays({ gathers: { kind: 'back', word: (n: number) => `Give back ${n}` } });
    server.match = page([step(0)], [...['bolt', 'rock'].map((source) => move(`back-${source}`, { kind: 'back', source })), END]);
    await sit();
    under(el('rock'));
    point('pointerover', el('rock'), 60, 300);
    point('pointermove', el('rock'), 60, 300);
    await waitFor(() => expect(el('rock').dataset.raised).toBe(''));
    under(el('bolt'));
    point('pointerover', el('bolt'), 30, 300);
    press(el('bolt'), 'mouse', 30, 300);
    await waitFor(() => expect(button('Give back 1')).toBeTruthy());
    expect(el('rock').dataset.raised).toBeUndefined();
  });

  // 24, the draft: an attacker that the block foreseen lifted by 44 px was gone from under the hand, and four blocks let go there were two.
  it('keeps the place it had before what is foreseen moved it', async () => {
    await sit();
    const imp = el('imp'), up = () => imp.dataset.fate === 'dies';
    imp.getBoundingClientRect = () => new DOMRect(0, up() ? 56 : 100, 100, 200);
    document.elementFromPoint = (x, y) => { const r = imp.getBoundingClientRect(); return x <= r.right && y >= r.top && y <= r.bottom ? imp : y > 400 ? el('bolt') : table(); };
    point('pointerdown', el('bolt'), 10, 420);
    for (const y of [350, 290]) point('pointermove', window, 50, y);
    await waitFor(() => expect(up()).toBe(true));
    for (const y of [289, 285]) {
      point('pointermove', window, 50, y);
      await later(30);
    }
    letGo('mouse', [50, 285]);
    await waitFor(() => expect(made()).toEqual(['hit']));
  });

  it('by the keys: Enter takes up, Enter on the target does it, Escape puts back', async () => {
    await sit();
    const enter = (id: string) => { act(() => el(id).focus()); fireEvent.keyDown(el(id), { key: 'Enter' }); };
    enter('bolt');
    escape();
    expect(can('imp')).toBeUndefined();
    enter('bolt');
    enter('imp');
    await waitFor(() => expect(made()).toEqual(['hit']));
  });
});

describe('a place', () => {
  // 22: a creature sent to attack wanted a third touch.
  it('that is the only one there is takes the card at the next touch, and one that must be hit takes it from nowhere else', async () => {
    server.match = page([step(0)], [move('go', { source: 'rock', placement: 'field' }), move('burn', { source: 'bolt', placement: 'fire' })]);
    await sit();
    drag(el('bolt'), table());
    await later();
    expect(made()).toEqual([]);
    press(el('rock'), 'touch', 30, 300);
    press(place('field'), 'touch', 200, 80);
    await waitFor(() => expect(made()).toEqual(['go']));
  });

  it('takes what is let go on its own ghost, where it is shown to go', async () => {
    server.match = page([step(0)], [HIT, ROCK]);
    server.preview = { ok: true, sure: true, board: board({ you: { hand: ['bolt'], units: ['rock'] } }) };
    await sit();
    pull(el('rock'), table());
    await waitFor(() => expect(document.querySelector('[data-ghost]')).not.toBeNull());
    under(document.querySelector('[data-ghost]')!);
    point('pointermove', window, 302, 104);
    letGo('mouse', [302, 104]);
    await waitFor(() => expect(made()).toEqual(['rock']));
  });

  // 23: burning a card whose Ember needs a target looked as if nothing had happened. 24: that target wanted two touches where a minion is drawn onto its own in
  // one pull; and the next card lifted meanwhile put the first back into the hand without a word.
  it.each(BY)('that asks for a target is drawn on from there in one pull, and meanwhile no other card is taken up: %s', async (by) => {
    two(...each('bolt', { placement: 'kiln' }), ROCK);
    await sit();
    if (by === 'touch') {
      press(el('bolt'), by, 5, 400);
      press(place('kiln'), by, 300, 5);
    } else drag(el('bolt'), place('kiln'), by);
    await waitFor(() => expect(can('imp')).toBe('spot'));
    pull(el('rock'), table(), by);
    expect(held('rock')).toBeUndefined();
    await later(20);
    expect(note()).toBeDefined();
    letGo(by);
    drag(place('kiln'), table(), by); // it hits nothing, and goes on asking
    expect(can('imp')).toBe('spot');
    drag(place('kiln'), el('imp'), by);
    await waitFor(() => expect(made()).toEqual(['bolt-imp']));
  });

  // 23, Finance on a phone: a Trader held over the coin, which would not have it, went to the pump beside it.
  it('that is meant when it is pointed at says no itself, and the lit one beside it does not take the card', async () => {
    server.match = page([step(0)], [move('burn', { source: 'bolt', placement: 'fire' }), move('no', { source: 'bolt', placement: 'tray', why_not: 'Not before tomorrow' })]);
    await sit();
    drag(el('bolt'), place('tray'), 'touch', [8, 5]);
    await later(20);
    expect([note(), made()]).toEqual(['Not before tomorrow', []]);
  });

  // 27, Minecraft: a Villager let go over the forest, where it cannot come, went into the cave, two lanes further down.
  it('that says why it will not have a card is not taken for the only one there is', async () => {
    server.match = page([step(0)], [move('go', { source: 'rock', placement: 'field' }), move('no', { source: 'rock', placement: 'fire', why_not: 'Too bright' })]);
    await sit('rock');
    drag(el('rock'), place('fire'));
    await later(20);
    expect([note(), made()]).toEqual(['Too bright', []]);
  });

  // 24, SCP: "Break in past one door" let go on the cell behind the door went back without a word.
  it('that answers for another one takes the card as that does, gives its reason, or says where the card goes', async () => {
    two(HIT, move('no', { source: 'cub', targets: ['orc'], why_not: 'Not this one' }), move('kiln', { source: 'rock', placement: 'kiln' }));
    (server.match as { steps: { board: Board }[] }).steps[0].board.you.units = ['cub'];
    plays({ leads: (spot: string, spots: Map<string, unknown>) => (spot === 'place:field' && !spots.has('place:kiln') ? [...spots.keys()][0] ?? null : null), elsewhere: () => 'This goes into the kiln' });
    await sit();
    drag(el('cub'), place('field'));
    await later(20);
    expect(note()).toBe('Not this one');
    drag(el('rock'), place('field'));
    await later(20);
    expect(note()).toBe('This goes into the kiln');
    drag(el('bolt'), place('field'));
    await waitFor(() => expect(made()).toEqual(['hit']));
  });

  // 29, SCP: with 3 cards in the deck Archive Sprint could not be played, but The Broken Auction would buy it: "Choose what it goes for", and no word of the deck.
  it.each(['dragged', 'pressed'])('that only something on the table would take says why it cannot be played itself: %s', async (how) => {
    two({ ...ROCK, why_not: 'Your deck is too small' }, move('sell', { source: 'cub', targets: ['rock'] }));
    (server.match as { steps: { board: Board }[] }).steps[0].board.you.units = ['cub'];
    plays({ moves: (all: Move[]) => all.flatMap((m) => (m.id === 'sell' ? [m, { ...m, source: 'rock', targets: ['cub'] }] : [m])) });
    await sit('rock');
    if (how === 'dragged') drag(el('rock'), place('field'));
    else { press(el('rock')); await later(400); press(table(), 'mouse', 200, 80); }
    await later(20);
    expect([note(), made()]).toEqual(['Your deck is too small', []]);
    drag(el('rock'), el('cub'));
    await waitFor(() => expect(made()).toEqual(['sell']));
  });

  // 28, SCP: with The Broken Auction on the table, which takes a card of the hand, Archive Sprint let go on the open table said "Choose what it goes for, or
  // put it back", and only a button played it.
  it.each([['on the open board', 'rock'], ['on what would take it', 'sell']])('of its own keeps it, where something on the table would take the card for another: %s', async (where, done) => {
    two(ROCK, move('sell', { source: 'cub', targets: ['rock'] }));
    (server.match as { steps: { board: Board }[] }).steps[0].board.you.units = ['cub'];
    plays({ moves: (all: Move[]) => all.flatMap((m) => (m.id === 'sell' ? [m, { ...m, source: 'rock', targets: ['cub'] }] : [m])) });
    await sit('rock');
    press(el('rock'));
    await later(400);
    if (where === 'on the open board') press(table(), 'mouse', 200, 80);
    else press(el('cub'));
    await waitFor(() => expect(made()).toEqual([done]));
  });
});

describe('more than one thing to choose', () => {
  // 22: the first of "up to two targets" bore no mark and said nothing of what it came to (the draft's Travel Preparations).
  it('the first of two targets is marked, what comes of stopping there is shown, and "Done" stops there', async () => {
    two(...[['imp'], ['orc'], ['imp', 'orc'], ['orc', 'imp']].map((t) => move(t.join('-'), { source: 'bolt', targets: t })));
    server.preview = { ok: true, sure: true, board: board({ cards: { ...CARDS, imp: { name: 'Imp', health: 1 } } }, { units: ['imp', 'orc'] }) };
    await sit();
    drag(el('bolt'), el('imp'));
    await waitFor(() => expect(el('imp').querySelector('.t-then')).toHaveTextContent('1'));
    expect([el('imp'), el('orc')].map((at) => at.querySelector('.t-chosen') !== null)).toEqual([true, false]);
    expect(made()).toEqual([]);
    press(button('Done'));
    await waitFor(() => expect(made()).toEqual(['imp']));
  });

  // 28, Finance: a finger that wandered a little on the second Trader of a Merger was told to choose what it goes for, and nothing was chosen.
  it.each(BY)('the second is chosen by a press that wanders on it: %s', async (by) => {
    two(move('join', { source: 'bolt', targets: ['imp', 'orc'] }), move('strike', { source: 'orc' }));
    await sit();
    drag(el('bolt'), el('imp'), by);
    await later(20);
    const wanders = () => { under(el('orc')); point('pointerdown', el('orc'), 300, 100, by); for (const type of ['pointermove', 'pointerup']) point(type, window, 312, 100, by); };
    if (by === 'touch') wanders(); // a finger is shown it first
    expect([note(), made()]).toEqual([undefined, []]);
    wanders();
    await waitFor(() => expect(made()).toEqual(['join']));
  });

  // 22: Kindling's Clockwright strikes and takes back a card of the used pile, which nothing on the board stands for.
  it('what lies nowhere on the board is asked in a row of cards, and so is which of several ways', async () => {
    server.match = page([step(0)], [...['owl', 'cub'].map((id) => move(`hit-${id}`, { source: 'bolt', targets: ['imp', id] })), ...[1, 2].map((x) => move(`throw-${x}`, { source: 'rock', targets: ['imp'], x }))]);
    await sit();
    press(el('rock'), 'touch', 30, 300);
    press(el('imp'), 'touch', 200, 80);
    expect(await screen.findByLabelText('throw-2')).toBeInTheDocument();
    escape();
    escape();
    await later();
    drag(el('bolt'), el('imp'));
    const cub = within(await screen.findByRole('dialog')).getByText('Cub').closest('button')!;
    expect(made()).toEqual([]);
    for (let i = 0; i < 2; i++) fireEvent.click(cub);
    await waitFor(() => expect(made()).toEqual(['hit-cub']));
  });

  it('a unit put down that asks for a target stands where it was put, and a click beside keeps it in hand', async () => {
    two(...each('rock', { placement: 'field' }));
    server.preview = { ok: true, sure: true, board: board({ you: { hand: ['bolt'], units: ['rock'] } }, { units: ['imp', 'orc'] }) };
    await sit('rock');
    drag(el('rock'), place('field'));
    await waitFor(() => expect(place('field').querySelector('[data-ghost]')).not.toBeNull());
    press(table(), 'mouse', 400, 400);
    expect([can('orc'), note()]).toEqual(['spot', expect.any(String)]);
    press(el('orc'), 'mouse', 50, 20);
    await waitFor(() => expect(made()).toEqual(['rock-orc']));
  });

  // 24: "Banish them both?" had one button, "Neither", and the yes was a touch on a card that did not say so.
  it('a question that one card says yes to has a button for yes beside the one for no', async () => {
    server.match = page([step(0)], [move('yes', { kind: 'pick', label: 'Banish both', targets: ['imp'] }), move('no', { kind: 'pick', label: 'Neither' })], { ask: 'choice' });
    await sit('imp');
    expect(button('Neither')).toBeInTheDocument();
    press(button('Banish both'));
    await waitFor(() => expect(made()).toEqual(['yes']));
  });

  // 22: cards to be given back before the first turn could not be marked, for the one given back moved the others.
  it('cards given back before the first turn are marked by a click, and one press gives back all that are marked', async () => {
    const back = (id: string) => move(`back ${id}`, { kind: 'back', source: id }), of = (ids: string[], n: number) => page([step(n, board({ you: { hand: ids } }))], [...ids.map(back), move('keep', { kind: 'done' })]);
    plays({ gathers: { kind: 'back', word: (n: number) => `Give back ${n}` } });
    server.match = of(['bolt', 'rock', 'owl'], 0);
    server.moved = (_, nth) => of([['rock', 'owl'], ['rock'], ['rock']][nth - 1], nth);
    await sit();
    for (const id of ['bolt', 'rock', 'owl', 'rock']) press(el(id));
    expect([el('rock').dataset.gathered, made()]).toEqual([undefined, []]);
    press(button('Give back 2'));
    await waitFor(() => expect(made().slice(0, 2)).toEqual(['back bolt', 'back owl']));
  });

  // 27, SCP: a sign with a bin and "2" stood over the hand, and the second card that was pressed let go of the first.
  it('where so many must go, so many are marked, the button waits for them, and the oldest makes way for one more', async () => {
    const drop = (id: string) => move(`drop ${id}`, { kind: 'drop', source: id }), of = (ids: string[], n: number) => page([step(n, board({ you: { hand: ids } }))], ids.map(drop));
    plays({ gathers: { kind: 'drop', word: (n: number, most: number) => (n < most ? `${n} of ${most}` : `Throw away ${n}`), most: () => 2 } });
    server.match = of(['bolt', 'rock', 'owl'], 0);
    server.moved = (_, nth) => of([['rock', 'owl'], ['rock']][nth - 1] ?? ['rock'], nth);
    await sit();
    press(el('rock'));
    expect(button('1 of 2')).toHaveAttribute('aria-disabled', 'true');
    press(button('1 of 2'));
    for (const id of ['bolt', 'owl']) press(el(id));
    expect([['rock', 'bolt', 'owl'].map((id) => el(id).dataset.gathered), made()]).toEqual([[undefined, '', ''], []]);
    under(el('owl'));
    point('pointermove', el('owl'), 300, 100, 'mouse');
    await waitFor(() => expect(looked().at(-1)).toBe('drop bolt\ndrop owl')); // 29: with three marked the numbers told of one card less
    press(button('Throw away 2'));
    await waitFor(() => expect(made().slice(0, 2)).toEqual(['drop bolt', 'drop owl']));
  });
});

// 22: six damage counters were six questions of two touches each, and none could be taken back.
describe('a question that is laid out before it is answered', () => {
  const put = (id: string) => move(`put ${id}`, { kind: 'part', targets: [id] }), none = move('none', { kind: 'choose' });
  const asks = (due: number) => board({ due }, { units: ['imp', 'orc'] });
  function Laid() {
    const { zone, laid: there, lay } = usePlay();
    return <>{zone('foe.units').map(({ id }) => <div key={id} data-n={there.get(id) ?? 0}><Thing id={id} /><button type="button" onClick={() => lay(id, true)}>{`less ${id}`}</button></div>)}<Hand /><Controls /></>;
  }
  const lie = () => ['imp', 'orc'].map((id) => Number(el(id).closest<HTMLElement>('[data-n]')!.dataset.n));
  type Lays = { due?: number };

  it.each(BY)('one press lays one, any of them comes back, and only the button makes them: %s', async (by) => {
    plays({ Board: Laid, lays: ({ due }: Lays, there: ReadonlyMap<string, number>) => {
      const n = [...there.values()].reduce((x, y) => x + y, 0);
      return due ? { due, ready: n === due, word: n === due ? `Put ${n}` : `${due - n} left` } : null;
    } });
    server.match = page([step(0, asks(3))], [put('imp'), put('orc')], { undo: { can: true, why: null } });
    server.moved = (_, nth) => (nth === 3 ? page([step(3)], [END]) : page([step(nth, asks(3 - nth))], [put('imp'), put('orc')]));
    await sit('imp');
    for (const id of ['imp', 'imp', 'orc', 'orc']) press(el(id), by, 10, 20); // for the last none is left
    expect(lie()).toEqual([2, 1]);
    press(button('less imp'));
    press(button('1 left')); // not all lie: nothing is made
    press(button(/Undo/)); // the last one laid, not the last move
    expect(lie()).toEqual([1, 0]);
    for (const id of ['imp', 'orc']) press(el(id), by, 10, 20);
    expect(server.sent).toEqual([]);
    press(button('Put 3'));
    await waitFor(() => expect(made()).toEqual(['put imp', 'put imp', 'put orc']));
  });

  // 24, the draft: "+1/+1 counter on up to two creatures" was asked one after the other.
  it('where each takes one, a second press takes it back, and fewer than could be are ended with "no more"', async () => {
    plays({ Board: Laid, lays: ({ due }: Lays, there: ReadonlyMap<string, number>) => (due ? { due, ready: true, once: true, stop: 'none', word: `Put ${there.size}` } : null) });
    server.match = page([step(0, asks(2))], [put('imp'), put('orc'), none]);
    server.moved = (_, nth) => (nth === 2 ? page([step(2)], [END]) : page([step(1, asks(1))], [put('orc'), none]));
    await sit('imp');
    for (const id of ['orc', 'imp', 'orc']) {
      press(el(id));
      await later();
    }
    expect(lie()).toEqual([1, 0]);
    press(button('Put 1'));
    await waitFor(() => expect(made()).toEqual(['put imp', 'none']));
  });

  // 24, Pokémon: Munkidori's damage counters were four presses, and the last answer was three as good as always.
  it('an answer that stands ready goes with the press, fewer if so wanted, is foreseen with it, and Undo takes both back', async () => {
    const asked = board({ asks: true }), can = { can: true, why: null }, count = [3, 2, 1].map((n) => move(`count ${n}`, { kind: 'pick' }));
    plays({
      Board: () => { const { takeFewer } = usePlay(); return <><Small /><button type="button" onClick={() => takeFewer('imp', 1)}>fewer</button></>; },
      brings: (m: Move, _: unknown, fewer: Map<string, number>) => (m.id === 'hit' ? [`count ${3 - (fewer.get('imp') ?? 0)}`] : []), between: (b: Board) => 'asks' in b,
    });
    server.moved = (_, nth) => (nth === 1 ? page([step(1, asked)], count, { undo: can }) : page([step(2, board({}, { life: 7 }))], undefined, { undo: can }));
    await sit();
    press(el('bolt'), 'mouse', 30, 300);
    press(button('fewer'));
    under(el('imp'));
    point('pointermove', window, 50, 20);
    await waitFor(() => expect(looked()).toContain('hit\ncount 2'));
    press(el('imp'), 'mouse', 50, 20);
    await waitFor(() => expect(made()).toEqual(['hit', 'count 2']));
    await waitFor(() => expect(button(/Undo/)).not.toHaveAttribute('aria-disabled'));
    server.undone = (nth) => (nth === 1 ? page([step(3, asked, { kind: 'undo', undoes: 1 })], count, { undo: can }) : page([step(4, board(), { kind: 'undo', undoes: 0 })]));
    press(button(/Undo/));
    await waitFor(() => expect(server.sent.filter((s) => s.path === '/undo')).toHaveLength(2));
  });
});

describe('a finger', () => {
  // 22: pulled flat from the right half of a hand to a place on the left, another card was taken, or none.
  it.each<[string, [number, number][], string | null]>([
    ['flat in a straight line takes the card it began on, though it passes over another', [[100, 276], [165, 252], [230, 228], [310, 198], [340, 186]], 'bolt'],
    ['along the hand and then up takes the card it had come to', [[70, 299], [120, 300], [160, 300], [162, 260], [163, 215], [163, 180], [164, 150]], 'rock'],
    ['along the hand takes none', [[70, 299], [120, 300], [160, 296], [190, 290]], null],
  ])('that goes %s', async (_, way, taken) => {
    server.match = page([step(0)], [HIT, ROCK]);
    await sit();
    lies(hand(), 0, 200, 390, 110);
    document.elementFromPoint = (x, y) => (y < 200 ? table() : el(x < 110 ? 'bolt' : 'rock'));
    point('pointerdown', el('bolt'), 30, 300, 'touch');
    way.forEach((at) => point('pointermove', window, ...at, 'touch'));
    expect(['bolt', 'rock'].filter((id) => held(id) === 'drag')).toEqual(taken ? [taken] : []);
  });

  // 27, Nine Fires on a phone held sideways: the fire stands beside the hand and not over it. A card pulled straight into it went back without a word.
  it('that goes out at the side of the hand takes its card to the place that lies there', async () => {
    server.match = page([step(0)], [HIT, move('burn', { source: 'rock', placement: 'fire' })]);
    await sit();
    lies(hand(), 100, 200, 290, 110);
    document.elementFromPoint = (x) => (x < 90 ? place('fire') : el(x < 200 ? 'bolt' : 'rock'));
    point('pointerdown', el('rock'), 250, 300, 'touch');
    for (const x of [230, 180, 120, 60]) point('pointermove', window, x, 299, 'touch');
    expect([held('bolt'), held('rock')]).toEqual([undefined, 'drag']);
    letGo('touch', [60, 299]);
    await waitFor(() => expect(made()).toEqual(['burn']));
  });

  // 29, SCP on a phone held sideways: gear lies beside the hand and has no place of its own. Pulled there it went back without a word.
  it('that goes out at the side of the hand to where such cards lie takes its card along', async () => {
    server.match = page([step(0)], [HIT, move('play', { source: 'rock' })]);
    await sit();
    lies(hand(), 100, 200, 290, 110);
    const ground = table().appendChild(document.createElement('i'));
    ground.dataset.lands = '';
    document.elementFromPoint = (x) => (x < 90 ? ground : el(x < 200 ? 'bolt' : 'rock'));
    point('pointerdown', el('rock'), 250, 300, 'touch');
    for (const x of [230, 180, 120, 60]) point('pointermove', window, x, 299, 'touch');
    expect([held('bolt'), held('rock')]).toEqual([undefined, 'drag']);
    letGo('touch', [60, 299]);
    await waitFor(() => expect(made()).toEqual(['play']));
  });

  // 29, SCP on a phone: the picture of a card that was held up was touched to close it, and stayed. The next tap, meant for "Lock up", only closed it.
  it('that touches the picture of what it reads closes it', async () => {
    await sit();
    under(el('bolt'));
    point('pointerdown', el('bolt'), 10, 200, 'touch');
    await later(600);
    point('pointerup', window, 10, 200, 'touch');
    fireEvent.click(document.querySelector('.t-read-face')!, { detail: 1, clientX: 40, clientY: 80 });
    await later(300);
    expect(document.querySelector('.t-read')).toBeNull();
  });

  // 28, Magic, twice: a wide wall was pulled up into the fight, let go over the head of its own place, and went back without a word.
  it('that has pulled a large thing well away lets it go where it goes, though part of its own place is still there', async () => {
    server.match = page([step(0)], [move('fight', { source: 'imp', placement: 'fire' })]);
    await sit('imp');
    lies(el('imp'), 0, 100, 300, 230);
    lies(place('fire'), 0, 0, 400, 260);
    document.elementFromPoint = () => el('imp');
    for (const [to, done] of [[160, []], [110, ['fight']]] as const) {
      point('pointerdown', el('imp'), 150, 220, 'mouse');
      for (const y of [200, 180, to]) point('pointermove', window, 150, y, 'mouse');
      letGo('mouse', [150, to]);
      await later(30);
      expect(made()).toEqual(done);
    }
  });

  // 27, Cats on a phone held sideways, twice: a cat pulled flat onto the couch sat in the hand again, and no word why. That game draws its hand itself, as Pokémon does.
  it('that goes flat out of a hand the game draws itself takes the card along', async () => {
    plays({ Board: () => <><Thing id="imp" /><div data-hand=""><Thing id="bolt" /><Thing id="rock" /></div></> });
    server.match = page([step(0)], [HIT, ROCK]);
    await sit();
    lies(hand(), 0, 300, 390, 80);
    document.elementFromPoint = (x, y) => el(y < 300 ? 'imp' : x < 110 ? 'bolt' : 'rock');
    point('pointerdown', el('bolt'), 50, 340, 'touch');
    for (const [x, y] of [[80, 330], [140, 310], [200, 290], [260, 270]]) point('pointermove', window, x, y, 'touch');
    letGo('touch', [260, 270]);
    await waitFor(() => expect(made()).toEqual(['hit']));
  });

  const read = () => document.querySelector('.t-read')?.getAttribute('aria-label') ?? null;
  // 23: reading a card and playing it were two holds. 24: whoever read one card and went on along the hand to the next aimed with the first, all the way across.
  it('that reads a card and goes on along the hand reads the next, and up out of it takes that one along', async () => {
    await sit();
    under(el('bolt'));
    point('pointerdown', el('bolt'), 10, 200, 'touch');
    await later(600);
    expect(read()).toBe('Bolt');
    under(el('rock'));
    point('pointermove', window, 60, 196, 'touch');
    expect([read(), held('bolt')]).toEqual(['Rock', undefined]);
    under(el('bolt'));
    point('pointermove', window, 12, 198, 'touch');
    point('pointermove', window, 14, 120, 'touch');
    expect([read(), held('bolt')]).toEqual([null, 'drag']);
  });

  // 29, Minecraft on a phone held sideways: read, and then pulled flat to a lane left of the hand, the card stayed, for the finger's first step had opened its neighbour.
  it('that reads a card and pulls it out flat in a straight line takes it along, though it passes over another', async () => {
    server.match = page([step(0)], [HIT, ROCK]);
    await sit();
    lies(hand(), 0, 200, 390, 110);
    document.elementFromPoint = (x, y) => (y < 200 ? table() : el(x < 110 ? 'bolt' : 'rock'));
    point('pointerdown', el('bolt'), 30, 300, 'touch');
    await later(600);
    expect(read()).toBe('Bolt');
    [[100, 276], [165, 252], [230, 228], [310, 198], [340, 186]].forEach(([x, y]) => point('pointermove', window, x, y, 'touch'));
    expect([read(), held('bolt'), held('rock')]).toEqual([null, 'drag', undefined]);
  });

  // 27, the draft: their enchantment lay under the place of the fight, and a tap on it told nothing; nor did one on a tag. Only a finger that stayed was told.
  it('that taps what it can do nothing with is told what one that rests there is told', async () => {
    plays({ Board: () => <><Small /><p className="over" /><i className="tag" data-say="All out: attack with everything">All out</i></> });
    server.match = page([step(0)], [move('burn', { source: 'bolt', placement: 'fire' })]);
    await sit();
    const [over, tag] = ['.over', '.tag'].map((c) => document.querySelector(c)!);
    lies(el('imp'), 0, 0, 90, 60);
    lies(tag, 0, 100, 60, 20);
    document.elementsFromPoint = (_, y) => (y < 60 ? [over, el('imp')] : y < 120 ? [tag] : [table()]);
    under(over);
    press(over, 'touch', 40, 30);
    expect(read()).toBe('Imp');
    press(document.querySelector('.t-read-shade')!, 'touch', 300, 300);
    expect(read()).toBeNull();
    press(table(), 'touch', 300, 300);
    expect(document.querySelector('.t-read')).toBeNull();
    under(tag);
    press(tag, 'touch', 30, 110);
    expect(document.querySelector('.t-read')).toHaveTextContent('attack with everything');
  });

  // 24, Minecraft: rested on, the number of one's own figure was explained, and from then on it stayed where it was however far the finger went.
  it('takes along what is no card too, when it is pulled while a sign on it is explained', async () => {
    plays({ Board: () => <><Small /><div ref={usePlay().bind('thing:me')} data-thing="me"><i className="fist" data-say="You strike for 1">1</i></div></> });
    server.match = page([step(0)], [HIT, move('strike', { kind: 'attack', source: 'me', targets: ['imp'] })]);
    await sit();
    const fist = document.querySelector('.fist')!;
    document.elementsFromPoint = () => [fist];
    under(fist);
    point('pointerdown', fist, 200, 400, 'touch');
    await later(600);
    expect(document.querySelector('.t-read')).toHaveTextContent('You strike for 1');
    under(el('imp'));
    point('pointermove', window, 190, 300, 'touch');
    letGo('touch', [190, 290]);
    await waitFor(() => expect(made()).toEqual(['strike']));
  });

  // 24, Depths: a boat of the hand had been read, then their Flagship; pulled from its plate, the boat came along and stayed held.
  it('does not take along what an earlier one has read, and reads the next card where one lies open', async () => {
    await sit();
    under(el('bolt'));
    point('pointerdown', el('bolt'), 10, 200, 'touch');
    await later(600);
    point('pointerup', window, 10, 200, 'touch');
    const plate = document.querySelector('.t-read')!;
    under(plate);
    point('pointerdown', plate, 30, 150, 'touch');
    point('pointermove', window, 60, 60, 'touch');
    expect(held('bolt')).toBeUndefined();
    point('pointerup', window, 60, 60, 'touch');
    const shade = document.querySelector('.t-read-shade')!;
    document.elementsFromPoint = () => [shade, el('imp')];
    under(el('imp'));
    point('pointerdown', shade, 300, 60, 'touch'); // 23: this only closed the first
    await later(600);
    expect(read()).toBe('Imp');
  });

  // 27, Depths: the card that is read is not seen, and lay over the one beside it: held there, the finger read the first one again.
  it('reads the card that is seen beside the one that is read', async () => {
    await sit();
    under(el('bolt'));
    point('pointerdown', el('bolt'), 10, 200, 'touch');
    await later(600);
    point('pointerup', window, 10, 200, 'touch');
    const shade = document.querySelector('.t-read-shade')!, bolt = el('bolt');
    lies(bolt, 0, 180, 90, 60);
    document.elementsFromPoint = () => [...(shade.isConnected ? [shade, bolt] : []), el('rock')];
    under(el('rock'));
    point('pointerdown', shade, 80, 200, 'touch');
    await later(600);
    expect(read()).toBe('Rock');
  });

  // 29, Nine Fires on a phone: the page was dark behind a description, and the press beside it that closed it ended the turn too, for "End turn" lay under the shade.
  it.each(BY)('that closes a description presses nothing that lies under its shade: %s', async (by) => {
    await sit();
    under(el('bolt'));
    point('pointerdown', el('bolt'), 10, 200, 'touch');
    await later(600);
    point('pointerup', window, 10, 200, 'touch');
    const shade = document.querySelector('.t-read-shade')!, end = document.querySelector<HTMLElement>('.t-controls .t-end')!;
    document.elementsFromPoint = () => [...(shade.isConnected ? [shade] : []), end];
    point('pointerdown', shade, 300, 380, by);
    under(end);
    point('pointerup', end, 300, 380, by);
    fireEvent.click(end, { detail: 1, clientX: 300, clientY: 380 }); // the browser gives the click to what is there when the finger goes up
    await later(300);
    expect(read()).toBeNull();
    expect(made()).toEqual([]);
    press(end, by, 300, 380);
    await later(300);
    expect(made()).toEqual(['end']);
  });

  // 29, Clankers on a phone: with an explanation open a card was pulled out of the hand at once; it was not taken, and its own explanation opened.
  it.each([80, 300])('that pulls a card out from under an open description takes the card along, after %i ms', async (rests) => {
    await sit();
    lies(hand(), 0, 250, 600, 100);
    lies(el('imp'), 200, 40, 120, 160);
    under(el('imp'));
    point('pointerdown', el('imp'), 250, 100, 'touch');
    await later(600);
    point('pointerup', window, 250, 100, 'touch');
    expect(read()).toBe('Imp');
    const shade = document.querySelector<HTMLElement>('.t-read-shade')!;
    document.elementsFromPoint = () => [...(shade.isConnected ? [shade] : []), el('bolt')];
    point('pointerdown', shade, 30, 300, 'touch');
    await later(rests);
    under(table());
    point('pointermove', window, 34, 260, 'touch');
    await later(20);
    point('pointermove', window, 40, 180, 'touch');
    await later(500);
    expect([held('bolt'), read()]).toEqual(['drag', null]);
  });

  // 29, Cats, Clankers and Nine Fires on a phone: a card that could not be played just then was read and pulled; its text stayed open, and nothing said why it did not come.
  it('that has read a card it cannot play and pulls it is told why, and the text is gone', async () => {
    server.match = page([step(0)], [{ ...HIT, why_not: 'Needs 3 mana' }, ROCK]);
    await sit('rock');
    lies(hand(), 0, 250, 600, 100);
    under(el('bolt'));
    point('pointerdown', el('bolt'), 30, 300, 'touch');
    await later(600);
    expect(read()).toBe('Bolt');
    under(table());
    point('pointermove', window, 34, 260, 'touch');
    point('pointermove', window, 40, 180, 'touch');
    await later(40);
    expect([read(), held('bolt'), note()]).toEqual([null, undefined, 'Needs 3 mana']);
  });

  // 29, SCP on a phone held sideways: the box about a thing of the table covered the hand; a card held through its words was read, and pulled from there it did not come.
  // A finger near a word that is explained, or near "Wiki", is given to that button: held there the card was read all the same, and did not come (Nine Fires, Clankers and Magic).
  it.each([[600, 'drag', 'the words'], [60, undefined, 'the words'], [600, 'drag', 'a button among them']] as const)('that goes down on the words of a description takes the card under them along once that is read: held for %i ms, %s, on %s', async (rests, comes, on) => {
    await sit();
    lies(hand(), 0, 250, 600, 100);
    lies(el('imp'), 200, 40, 120, 160);
    under(el('imp'));
    point('pointerdown', el('imp'), 250, 100, 'touch');
    await later(600);
    point('pointerup', window, 250, 100, 'touch');
    expect(read()).toBe('Imp');
    const words = document.querySelector<HTMLElement>('.t-read-words')!;
    document.elementsFromPoint = () => [...(words.isConnected ? [words] : []), el('bolt')];
    under(words);
    point('pointerdown', on === 'the words' ? words : words.appendChild(document.createElement('button')), 30, 300, 'touch');
    await later(rests);
    under(table());
    point('pointermove', window, 34, 260, 'touch');
    point('pointermove', window, 40, 180, 'touch');
    await later(60);
    expect(held('bolt')).toBe(comes);
    expect(made()).toEqual([]);
  });

  // 29, Nine Fires on a phone: the large card that had just been read still lay over a minion, and a pull on that minion did nothing.
  it('that pulls on a picture held up takes along what lies under it, and a tap there takes nothing', async () => {
    const reads = async () => {
      under(el('rock'));
      point('pointerdown', el('rock'), 60, 300, 'touch');
      await later(600);
      point('pointerup', window, 60, 300, 'touch');
      const face = document.querySelector<HTMLElement>('.t-read-face')!;
      document.elementsFromPoint = () => [...(face.isConnected ? [face] : []), el('bolt')];
      return face;
    };
    await sit();
    const tapped = await reads();
    point('pointerdown', tapped, 30, 200, 'touch');
    await later(60);
    point('pointerup', tapped, 30, 200, 'touch');
    await later(300);
    expect([held('bolt'), made()]).toEqual([undefined, []]);
    fireEvent.keyDown(window, { key: 'Escape' });
    await later(300);
    const pulled = await reads();
    point('pointerdown', pulled, 30, 200, 'touch');
    under(table());
    point('pointermove', window, 34, 170, 'touch');
    point('pointermove', window, 60, 90, 'touch');
    await later(60);
    expect([held('bolt'), read()]).toEqual(['drag', null]);
  });

  // 29, Cats on a phone: a cat was held to be read, then the open book in the strip was tapped, and nothing opened. What the strip has plays nothing: it answers, dark or not.
  it('that closes a description presses the button of the strip it falls on', async () => {
    await sit();
    under(el('bolt'));
    point('pointerdown', el('bolt'), 10, 200, 'touch');
    await later(600);
    point('pointerup', window, 10, 200, 'touch');
    const shade = document.querySelector<HTMLElement>('.t-read-shade')!, menu = document.querySelector<HTMLElement>('.t-strip [data-opens=menu]')!;
    expect(shade.dataset.clear).toBeUndefined();
    document.elementsFromPoint = () => [...(shade.isConnected ? [shade] : []), menu];
    point('pointerdown', shade, 300, 10, 'touch');
    under(menu);
    point('pointerup', menu, 300, 10, 'touch');
    fireEvent.click(menu, { detail: 1, clientX: 300, clientY: 10 });
    await later(300);
    expect(read()).toBeNull();
    expect(document.querySelector('.t-strip [data-opens=menu]')).toHaveAttribute('aria-pressed', 'true');
  });

  // 29, Clankers on a phone: beside the plate of a sign "End turn" stood green and in full view, and the press on it only closed the plate. What one sees decides: a button in the
  // bright is pressed, and a thing one would take up is read first.
  it.each(BY)('beside a mere plate presses the button that is seen there, and takes nothing up: %s', async (by) => {
    await sit();
    const reads = async () => {
      Reflect.deleteProperty(document, 'elementsFromPoint');
      lies(el('imp'), 200, 40, 120, 160);
      under(el('imp'));
      point('pointerdown', el('imp'), 250, 100, 'touch');
      await later(600);
      point('pointerup', window, 250, 100, 'touch');
      expect(read()).toBe('Imp');
      return document.querySelector<HTMLElement>('.t-read-shade')!;
    };
    const presses = async (shade: HTMLElement, on: HTMLElement) => {
      expect(shade.dataset.clear).toBe('');
      document.elementsFromPoint = () => [...(shade.isConnected ? [shade] : []), on];
      point('pointerdown', shade, 300, 380, by);
      under(on);
      point('pointerup', on, 300, 380, by);
      fireEvent.click(on, { detail: 1, clientX: 300, clientY: 380 }); // where the browser gives a click of its own, it is not a second press
      await later(300);
    };
    await presses(await reads(), el('bolt'));
    expect([held('bolt'), made()]).toEqual([undefined, []]);
    fireEvent.keyDown(window, { key: 'Escape' });
    await later(900);
    await presses(await reads(), document.querySelector<HTMLElement>('.t-controls .t-end')!);
    expect([read(), made()]).toEqual([null, ['end']]);
  });

  // 22, on a slow phone: the card's sheet opened under a drag, and the drag was lost; a tap opened the sheet, and the next one only closed it.
  it('is known by when it went up and where it went, not by when the page hears of it', async () => {
    await sit();
    const late: FrameRequestCallback[] = [], tap = () => {
      under(el('bolt'));
      point('pointerdown', el('bolt'), 10, 200, 'touch');
    };
    tap();
    await later(600);
    point('pointerup', window, 10, 200, 'touch', 1, 510);
    expect([read(), held('bolt')]).toEqual([null, 'tap']);
    escape();
    await later();
    const picture = vi.spyOn(window, 'requestAnimationFrame').mockImplementation((then) => late.push(then)); // the next one is long in coming
    tap();
    await later(470);
    under(table());
    point('pointermove', window, 60, 20, 'touch');
    picture.mockRestore();
    act(() => late.forEach((then) => then(performance.now())));
    expect([read(), held('bolt')]).toEqual([null, 'drag']);
  });
});

describe('a power', () => {
  const ROAR = move('roar', { source: 'cub', kind: 'power', label: 'Roar' });
  beforeEach(() => { server.match = page([step(0, board({ you: { hand: ['bolt'], units: ['cub'] } }))], [HIT, ROAR, END]); });

  // 24, Yu-Gi-Oh! on a phone: turning a monster up took three touches: on it, on the only button there was, and on that again.
  it('that is the only line of a menu shows at once what it does, and the next touch takes it', async () => {
    await sit();
    press(el('cub'), 'touch');
    const line = await screen.findByRole('button', { name: /^Roar/ });
    await waitFor(() => expect(looked()).toEqual(['roar']));
    await later();
    press(line, 'touch');
    await waitFor(() => expect(made()).toEqual(['roar']));
  });

  // 23, Nine Fires: the power of a hero took three touches, two of them in a box that lay over the hand. 24: "Call a Retainer" was put away by a touch on the
  // Retainer it showed.
  it.each(['on it', 'on what it is shown to bring', 'elsewhere'])('that is drawn on its own picture shows at the first touch and is done at the second, %s', async (where) => {
    plays({ again: (id: string) => id === 'cub' });
    server.preview = { ok: true, sure: true, board: board({ you: { hand: ['bolt'], units: ['cub', 'owl'] } }) };
    await sit();
    press(el('cub'), 'touch', 5, 5);
    await waitFor(() => expect(looked()).toEqual(['roar']));
    expect(screen.queryByRole('dialog')).toBeNull();
    press(el('cub'), 'touch', 5, 5); // two quick ones are one
    expect(made()).toEqual([]);
    await waitFor(() => expect(thing('owl')).not.toBeNull());
    lies(el('owl'), 200, 200, 80, 100);
    await later();
    if (where === 'on it') press(el('cub'), 'touch', 5, 5);
    else press(place('field'), 'touch', where === 'elsewhere' ? 500 : 240, where === 'elsewhere' ? 5 : 250);
    await later();
    expect(made()).toEqual(where === 'elsewhere' ? [] : ['roar']);
  });

  // 22: the preview of an Ability took the attack's button off the card, and that forgot the first tap on the Ability. And the attack on the Active was touched,
  // then their Active: its page opened over the board instead.
  it('on a button of its own is done by a second touch on it, or on what it goes to', async () => {
    const [roar, bite] = [move('roar', { kind: 'power' }), move('bite', { kind: 'attack', source: 'bolt', targets: ['imp'] })];
    plays({ Board: () => { const { preview } = usePlay(); return <><Small /><MoveButton move={roar} twice>Roar</MoveButton>{preview?.move.id !== 'roar' && <MoveButton move={bite} twice>Bite</MoveButton>}</>; } });
    server.match = page([step(0)], [roar, bite, END]);
    server.moved = page([step(1)], [bite, END]);
    await sit('imp').catch(() => later());
    press(screen.getByText('Roar'), 'touch', 5, 5);
    await waitFor(() => expect(screen.queryByText('Bite')).toBeNull());
    press(screen.getByText(/Roar/), 'touch', 5, 5);
    await waitFor(() => expect(made()).toEqual(['roar']));
    await screen.findByText('Bite');
    await later(1000);
    press(screen.getByText('Bite'), 'touch', 5, 5);
    press(el('imp'), 'touch', 5, 5);
    await waitFor(() => expect(made()).toEqual(['roar', 'bite']));
  });
});

describe('the button that ends the turn', () => {
  // 22, Finance: it comes back when the card has been let go, and who was on it by then and pressed at once was not heard.
  it('counts however soon after the card it is pressed, and though it was made anew under the press', async () => {
    server.moved = (_, nth) => (nth === 1 ? page([step(1)], [{ ...END, label: 'End turn and pay 3' }]) : page([step(2)], []));
    await sit();
    drag(el('bolt'), el('imp'));
    point('pointermove', window, 600, 500);
    await waitFor(() => expect(made()).toEqual(['hit']));
    const bar = document.querySelector('.t-controls')!, end = document.querySelector('.t-end')!;
    under(end);
    point('pointerdown', end, 600, 500);
    point('pointerup', end, 600, 500);
    fireEvent.click(bar, { detail: 1, clientX: 600, clientY: 500 }); // the browser's click falls beside what is no more
    await waitFor(() => expect(made()).toEqual(['hit', 'end']));
  });

  // 29, Kindling on a phone: "Lullaby" was touched in the first choice, and Mossling beside it came up.
  it('a finger on a card of the hand that is no answer does not mean the one beside it', async () => {
    server.match = page([step(0)], [move('take the bolt', { kind: 'pick', targets: ['bolt'] }), END], { ask: 'choice' });
    await sit();
    lies(el('bolt'), 0, 300, 80, 100);
    lies(el('rock'), 84, 300, 80, 100);
    press(el('rock'), 'touch', 88, 340);
    await later();
    expect([el('bolt').dataset.aimed, made()]).toEqual([undefined, []]);
  });

  // 29, Nine Fires: too dear to be played, but it could be burned: let go over the table it slid home without a word.
  it('a card let go over the table says why it cannot be played, also where it could be burned', async () => {
    server.match = page([step(0)], [move('play', { source: 'bolt', why_not: 'Needs 3 mana' }), move('burn', { source: 'bolt', placement: 'fire' }), END]);
    await sit();
    drag(el('bolt'), table());
    await later();
    expect([note(), made()]).toEqual(['Needs 3 mana', []]);
  });
});
