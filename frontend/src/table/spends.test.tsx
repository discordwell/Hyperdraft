/**
 * The owner, 21 and 22 December 2026: "If I pick a card I should be able to drop it back in my hand unless I've moved it into the play area", and
 * a click or a tap never spends a card. All dates here are December 2026.
 */
import { act, fireEvent, screen, waitFor } from '@testing-library/react';
import { useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Hand, MoveButton, Place, Thing, usePlay } from './kit';
import type { Page } from './types';
import {
  board, button, can, cleared, drag, el, END, escape, held, HIT, laid, later, letGo, lies, made, move, note, open, page, place, plays, point, press, pull, ROCK, server,
  sit, Small, step, table, under, type By,
} from '../test/table';

beforeEach(laid);
afterEach(cleared);
const BY: By[] = ['mouse', 'touch'];
const pick = (id: string, more = {}) => move(`take ${id}`, { kind: 'pick', targets: [id], ...more });

describe('what is pressed', () => {
  // The owner's rule, and 22: Mogg Fanatic, clicked twice, shot itself.
  it.each(BY)('once or again and again, plays nothing: %s', async (by) => {
    server.match = page([step(0, board({ you: { hand: ['bolt', 'rock', 'owl'], units: ['cub'] } }))],
      [HIT, ROCK, move('owl', { source: 'owl', placement: 'field' }), move('roar', { source: 'cub', kind: 'power' }), move('cub-self', { source: 'cub', targets: ['cub'] }), move('dig', { source: 'cub', placement: 'field' }), END]);
    await sit('rock');
    for (const name of ['bolt', 'rock', 'owl', 'cub']) {
      for (let i = 0; i < 4; i++) {
        press(el(name), by, 30 + i, 200);
        await later(i % 2 ? 60 : 600);
      }
      escape();
    }
    expect(made()).toEqual([]);
    press(el('rock'), by, 30, 300);
    press(table(), by, 200, 80); // lifted by one, it is played by a second on the table
    await waitFor(() => expect(made()).toEqual(['rock']));
  });

  // "Which of them do you burn?" (22): a card that is an answer is pointed out by the first touch and given by a second one, by the button, or by a touch on
  // where it goes; never by two quick ones, nor by a touch that was on its way when the question came up.
  it.each(BY.flatMap((by) => ['pick', 'answer'].flatMap((kind) => (kind === 'pick' ? ['again', 'button', 'fire', 'drag'] : ['again', 'button']).map((way) => [kind, way, by] as const))))('an answer (%s) is given by a second act: %s, %s', async (kind, way, by) => {
    const mine = kind === 'pick', answers = ['rock', 'bolt'].map((id) => move(`burn ${id}`, { kind, source: id, placement: mine ? 'fire' : null })).concat(mine ? [] : [move('let it be', { kind: 'pass' })]);
    server.match = page([step(0, board({ active: mine ? 'you' : 'foe' }))], answers, { ask: mine ? 'choice' : 'respond' });
    await sit('rock');
    press(el('rock'), by);
    await later(100);
    press(el('rock'), by);
    expect(made()).toEqual([]);
    await later(900);
    if (way === 'drag') drag(el('rock'), place('fire'), by);
    else press(way === 'again' ? el('rock') : way === 'button' ? button('burn rock') : place('fire'), by);
    await waitFor(() => expect(made()).toEqual(['burn rock']));
  });

  // 22, Magic on a phone: a card that was one too many took back the one chosen beside it; and a card touched low down rose from under the finger, so that
  // the one beside it was the nearer.
  it('it is the card that was touched, whatever stands nearer by then', async () => {
    server.match = page([step(0)], [pick('imp'), move('take rock', { kind: 'pick', targets: ['rock'], why_not: 'Only 1' }), pick('bolt')], { ask: 'choice' });
    await sit();
    lies(el('imp'), 40, 180, 60, 80);
    press(el('rock'), 'touch');
    expect([note(), made()]).toEqual(['Only 1', []]);
    lies(el('bolt'), 10, 60, 90, 120);
    under(document.querySelector('[data-hand]')!);
    point('pointerdown', el('bolt'), 30, 200, 'touch');
    point('pointerup', window, 30, 200, 'touch');
    expect(button('take bolt')).toBeInTheDocument();
  });

  // 22: a tap that was on its way when the question came up answered it.
  it('a touch from before the question answers nothing', async () => {
    server.match = page([step(0)], [HIT, ROCK, END]);
    server.moved = page([step(1)], [pick('imp')]);
    await sit();
    press(el('rock'), 'touch', 30, 300);
    press(table(), 'touch', 300, 20);
    await waitFor(() => expect(can('imp')).toBe('spot'));
    for (const ago of [2000, 0]) {
      point('pointerdown', el('imp'), 30, 200, 'touch', 1, ago);
      point('pointerup', window, 30, 200, 'touch');
      await later(20);
    }
    expect(made()).toEqual(['rock']);
  });

  // 24, Magic: one press on "Pay 3 life" at 3 life was the end of the match, and nothing takes that back. 28, Yu-Gi-Oh!: the question
  // goes while the answer is on its way, and the word stood in the middle of the table instead of at the button to press.
  it.each(['a button', 'a card let go on its target'])('what loses the match takes a second press: %s', async (how) => {
    const pays = move('pay', { kind: 'pick', label: 'Pay 3 life', targets: ['imp'] }), pressed = how === 'a button';
    if (pressed) server.match = page([step(0)], [pays, move('no', { kind: 'pick', label: 'Discard a card' })], { ask: 'choice' });
    const { moved } = server;
    server.moved = () => (server.sent.at(-1)!.body.line ? { ...(server.match as Page), steps: [], loses: true } : moved);
    await sit(pressed ? 'imp' : 'bolt');
    const act = () => (pressed ? press(button(/^Pay 3 life/), 'mouse', 600, 500) : drag(el('bolt'), el('imp')));
    act();
    expect(!!(await screen.findByText('Once more')).closest('button')).toBe(pressed);
    await later();
    const asked = server.sent.length;
    act();
    await waitFor(() => expect(server.sent.slice(asked).filter((s) => s.path === '/move').map((s) => s.body.line)).toEqual([undefined]));
  });
});

describe('what is taken up', () => {
  const hand = () => document.querySelector('[data-hand]')!;
  beforeEach(() => { server.match = page([step(0)], [HIT, ROCK, END]); });

  // The owner's rule. 22: Cats draws its own hand, and a cat let go over the others, or on "Put back", was played. 24, the draft on a phone: under the hand
  // there is a free strip, and Mulldrifter, let go there to be put back, was cast.
  it.each<[string, () => Element, [number, number], By, string[]]>([
    ['on the table', table, [300, 100], 'mouse', ['rock']], ['on the table', table, [300, 100], 'touch', ['rock']],
    ['over the hand', hand, [300, 300], 'mouse', []], ['where it was', table, [40, 285], 'mouse', []], ['under the hand', table, [195, 380], 'touch', []],
    ['on "Put back"', () => button('Put back'), [600, 100], 'mouse', []], ['over a hand the board draws itself', () => document.querySelector('.own')!, [400, 90], 'touch', []],
  ])('is played or goes back by where it is let go: %s', async (_, where, at, by, moves) => {
    plays({ Board: () => <><Small /><div className="own" data-hand="" /></> });
    await sit();
    lies(hand(), 0, 250, 600, 100);
    pull(el('rock'), table(), by);
    under(where());
    point('pointermove', window, ...at, by);
    letGo(by, at);
    await later(40);
    expect([held('rock'), made()]).toEqual([moves.length ? held('rock') : undefined, moves]);
  });

  // 24, SCP: the Archivist was laid instead of the Answer Box: she had come up on the way there, and her raised edge lay over the next one's place.
  // 29, Pokemon: nor where the neighbour has gone aside for it, further than a card is wide.
  it.each([0, 180])('with a mouse is the card whose place in the hand lies there, not the one that has come up over it; the other gone aside by %i', async (aside) => {
    await sit();
    lies(hand(), 0, 250, 200, 100);
    for (const [name, at] of [['bolt', -30], ['rock', 30]] as const) {
      const x = at + (name === 'rock' ? aside : 0);
      lies(el(name), 50 + x, 250, 100, 100);
      el(name).dataset.lies = `${at}`;
      el(name).style.setProperty('--x', `${x}px`);
      Object.defineProperty(el(name), 'offsetWidth', { value: 100 });
    }
    under(el('bolt'));
    point('pointerdown', el('bolt'), 100, 300);
    under(table());
    point('pointermove', window, 300, 100);
    letGo();
    await waitFor(() => expect(made()).toEqual(['rock']));
  });

  // 29, Pokemon: the mouse rests on a card of the hand and it comes up large; pressed there, above its place in the hand, it went away and nothing was played.
  it('is the card that has come up large, where the mouse presses it while it is still seen', async () => {
    const spies = (['offsetWidth', 'offsetHeight'] as const).map((side) => vi.spyOn(HTMLElement.prototype, side, 'get').mockReturnValue(100));
    await sit();
    lies(hand(), 0, 720, 600, 100);
    lies(el('rock'), 40, 720, 60, 100);
    under(el('rock'));
    point('pointermove', el('rock'), 60, 750);
    point('pointerover', el('rock'), 60, 750);
    await later(200);
    const large = document.querySelector<HTMLElement>('.t-read')!, [x, y] = [parseFloat(large.style.left) + 50, parseFloat(large.style.top) + 5];
    expect(y).toBeLessThan(720);
    under(table());
    point('pointerout', el('rock'), x, y);
    point('pointerover', table(), x, y);
    point('pointerdown', table(), x, y);
    point('pointerup', window, x, y);
    await later(40);
    expect(held('rock')).toBeDefined();
    spies.forEach((spy) => spy.mockRestore());
  });

  // 29, Clankers on a phone: a tapped card jumps 45 px for a moment, the second of two quick taps went after it onto the table, and that played it.
  it('is not played by the second of two quick taps, which goes where the card is seen to jump', async () => {
    await sit();
    press(el('rock'), 'touch', 30, 300);
    await later(180);
    press(table(), 'touch', 32, 252);
    await later(400);
    expect([held('rock'), made()]).toEqual([undefined, []]);
    press(el('rock'), 'touch', 30, 300);
    await later(400);
    press(table(), 'touch', 200, 80);
    await waitFor(() => expect(made()).toEqual(['rock']));
  });

  // 29, Clankers on a phone: a drone on a robot is lifted as it is tapped, the second quick tap went after it onto the floor, and it climbed down.
  it('nor is a thing of the table that is lifted as it is tapped', async () => {
    server.match = page([step(0, board({ you: { hand: ['bolt'], units: ['cub', 'owl'] } }))], [HIT, move('down', { source: 'cub', placement: 'field' }), END]);
    await sit();
    press(el('cub'), 'touch', 300, 200);
    await later(180);
    press(place('field'), 'touch', 288, 163);
    await later(400);
    expect(made()).toEqual([]);
    press(el('cub'), 'touch', 300, 200);
    await later(180);
    press(el('owl'), 'touch', 288, 163); // what it stood on
    await later(400);
    expect(made()).toEqual([]);
  });

  // 29, Nine Fires and Kindling on a phone: the tap on the attacker that would win the match showed nothing, for a finger aims at nothing before it presses.
  it.each(BY)('says that it wins as soon as it is taken up, and no longer once it is let go: %s', async (by) => {
    server.preview = { ok: true, sure: true, won: true, board: board({}, { units: [] }) };
    server.match = page([step(0)], [HIT, END]);
    await sit();
    press(el('bolt'), by, 30, 200);
    await later(400);
    expect(screen.getByText('You win')).toBeInTheDocument();
    press(el('imp'), by, 30, 200);
    await later(400);
    if (by === 'touch') press(el('imp'), by, 30, 200); // the first tap marks it
    await waitFor(() => expect(made()).toEqual(['hit']));
    expect(screen.queryByText('You win')).toBeNull();
  });

  // 22: a blocker in Magic could not be taken back: another stood where it was let go, and the hand's box reaches up there.
  it('a unit let go on a lit place goes there, though the hand begins there', async () => {
    server.match = page([step(0, board({ you: { hand: ['bolt', 'rock'], units: ['cub'] } }))], [HIT, ROCK, move('dig', { source: 'cub', placement: 'field' })]);
    await sit();
    lies(hand(), 0, 250, 600, 100);
    lies(place('field'), 0, 100, 600, 200);
    drag(el('cub'), el('imp'), 'mouse', [300, 270]);
    await waitFor(() => expect(made()).toEqual(['dig']));
  });

  // 24, Minecraft on a phone: a player set their own figure down where it had stood, to think, and struck whoever stood half on that ground.
  it.each(BY)('and set down again where it stood it does nothing, whoever stands half there: %s', async (by) => {
    server.match = page([step(0, board({ you: { hand: ['bolt'], units: ['cub'] } }))], [move('strike', { source: 'cub', targets: ['imp'] }), END]);
    await sit('cub');
    lies(el('cub'), 100, 100, 60, 90);
    under(el('imp'));
    const go = (...ys: number[]) => {
      point('pointerdown', el('cub'), 130, 140, by);
      ys.forEach((y) => point('pointermove', window, 130, y, by));
      point('pointerup', window, 130, ys.at(-1)!, by);
    };
    go(120, 100, by === 'touch' ? 165 : 146); // a finger sets it down less exactly
    expect([held('cub'), made()]).toEqual([undefined, []]);
    go(160, 175);
    await waitFor(() => expect(made()).toEqual(['strike']));
  });

  it('Escape puts it back though the button is still down', async () => {
    await sit();
    pull(el('bolt'), el('imp'));
    escape();
    letGo();
    await later();
    expect([held('bolt'), made()]).toEqual([undefined, []]);
  });

  // 22: the window lost the mouse, the release never came, and the next click was taken for it. A thumb resting on the board was lifted, and the card the
  // other finger held over the hand was played. 24: the browser took a finger away, and its card stood raised for good.
  it('is let go by its own pointer alone, and is over when that has been lost', async () => {
    await sit();
    pull(el('rock'), table());
    point('pointerdown', table(), 300, 20);
    point('pointerup', window, 300, 20);
    expect(held('rock')).toBeUndefined();
    point('pointerdown', table(), 300, 20, 'touch', 1);
    point('pointerdown', el('rock'), 30, 300, 'touch', 2);
    point('pointermove', window, 30, 200, 'touch', 2);
    point('pointerup', window, 300, 22, 'touch', 1);
    expect(held('rock')).toBe('drag');
    point('pointercancel', window, 30, 200, 'touch', 2);
    expect([held('rock'), el('rock').dataset.raised, made()]).toEqual([undefined, undefined, []]);
  });

  // 27, Clankers on a phone: a finger that had rested on the gun of a robot, and then pulled, had the gun's words, and the robot stayed where it was.
  it('comes along with a finger that has rested on what is fixed to it', async () => {
    plays({ Board: () => <><Thing id="cub"><i data-look="owl" /></Thing><Place name="field" /><Hand /></> });
    server.match = page([step(0, board({ you: { hand: ['bolt'], units: ['cub'] } }))], [HIT, move('dig', { source: 'cub', placement: 'field' }), END]);
    await sit('cub');
    const part = el('cub').querySelector('[data-look]')!;
    under(part);
    point('pointerdown', part, 130, 140, 'touch');
    await later(500);
    under(place('field'));
    for (const y of [100, 40]) point('pointermove', window, 200, y, 'touch');
    expect(held('cub')).toBe('drag');
    letGo('touch', [200, 40]);
    await waitFor(() => expect(made()).toEqual(['dig']));
  });

  // 22, SCP on a phone: the second of two quick taps fell between the card, on its way up, and the hand, and played it; the row closes up, and where the card was
  // is table by then.
  it('goes back at a second tap where it was a moment ago', async () => {
    await sit();
    lies(hand(), 0, 250, 390, 100);
    press(el('rock'), 'touch', 240, 300);
    lies(el('rock'), 100, 60, 110, 150);
    press(table(), 'touch', 240, 230);
    expect([held('rock'), made()]).toEqual([undefined, []]);
  });

  // 24, Magic: a Burst Lightning let go in the middle of the table burned one's own creature, which lay there.
  it('asks for whom it is where it is let go on what one hardly ever means, and a press there does it', async () => {
    plays({ asksFirst: () => 'It is yours' });
    await sit();
    drag(el('bolt'), el('imp'));
    await later(20);
    expect([held('bolt'), made()]).toEqual(['click', []]);
    expect(document.body.textContent).toContain('It is yours'); // the skull stood on it, and letting go did nothing one could tell (29 December 2026)
    press(el('imp'));
    await waitFor(() => expect(made()).toEqual(['hit']));
  });

  // 24, Magic: a finger that pulled their creature had answered "Let it happen", for the pass was told with the creature it was about.
  it.each(BY)('what cannot be, answers nothing when it is pulled, nor does a sweep over the open board: %s', async (by) => {
    plays({ atOnce: () => true });
    server.match = page([step(0, board({}, { units: ['imp', 'orc'] }))], [HIT, move('pass', { kind: 'pass', source: 'imp' }), move('orc', { kind: 'answer', targets: ['orc'] })], { ask: 'respond' });
    await sit();
    drag(el('imp'), place('field'), by);
    for (const end of ['imp', 'orc']) drag(place('field'), el(end), by);
    await later();
    expect(made()).toEqual([]);
  });

  // 22: the key's own repeat was the second act.
  it('Enter held down takes a card up and does not play it; pressed again it does', async () => {
    await sit();
    act(() => el('rock').focus());
    for (const repeat of [false, true, true]) fireEvent.keyDown(el('rock'), { key: 'Enter', repeat });
    expect([held('rock'), made()]).toEqual(['tap', []]);
    fireEvent.keyDown(el('rock'), { key: 'Enter' });
    await waitFor(() => expect(made()).toEqual(['rock']));
  });
});

describe('a button', () => {
  // 27, a phone, five games' new players: the first touch showed what the card would do, the big button said "Put back", and nobody found that a second touch
  // on the same thing does it. A game that says so where it is touched keeps its button out of it.
  it('makes what a finger has pointed out, and the one beside it puts it back', async () => {
    const points = async () => {
      press(el('bolt'), 'touch', 30, 300);
      await later();
      press(el('imp'), 'touch');
      await later();
    };
    server.match = page([step(0)], [HIT, END]);
    await sit();
    await points();
    press(button(/Put back/));
    await later();
    expect([held('bolt'), made()]).toEqual([undefined, []]);
    await points();
    press(button('Play'));
    await waitFor(() => expect(made()).toEqual(['hit']));
  });

  // 29, four turns of three new players (Minecraft, the draft): the touch on the target had played the card already, "Put back" had become "End turn", and the next tap, meant for the
  // "Play" that had stood there every time before, ended the turn. Whoever pulls the card has the way back to go and is not kept waiting.
  it.each<[string, () => Promise<void>, string[]]>([
    ['a finger that touched the target', async () => {
      for (const id of ['bolt', 'imp']) {
        press(el(id), 'touch', 30, 200);
        await later(400);
      }
      press(el('imp'), 'touch', 30, 200);
    }, ['hit']],
    ['nobody who pulled the card there', async () => { drag(el('bolt'), el('imp')); }, ['hit', 'end']],
  ])('that says "End turn" where another word has just stood waits for %s', async (_, plays, then) => {
    server.match = page([step(0)], [HIT, END]);
    server.moved = page([step(1)], [HIT, END]);
    await sit();
    await plays();
    await waitFor(() => expect(made()).toEqual(['hit']));
    press(button('End turn'), 'touch', 600, 500);
    await later(150);
    expect(made()).toEqual(then);
    await later(700);
    press(button('End turn'), 'touch', 600, 500);
    await waitFor(() => expect(made().slice(0, 2)).toEqual(['hit', 'end']));
  });

  // 29, the class of it, in all twelve: whatever the big button said a moment ago, the same place pressed again ends no turn. Nine Fires' player came 1.7 s after the second tap on his target.
  const big = () => document.querySelector<HTMLElement>('.t-controls .t-end')!;
  it.each<[string, number[], () => Promise<void>]>([
    ['the word itself was pressed', [120], async () => {
      for (const id of ['bolt', 'imp']) { press(el(id), 'touch', 30, 200); await later(400); }
      press(big(), 'touch', 600, 500);
    }],
    ['a second tap on the target played it', [1700], async () => {
      for (const id of ['bolt', 'imp', 'imp']) { press(el(id), 'touch', 30, 200); await later(400); }
    }],
    ['what was held was let go over the hand', [1700], async () => {
      const row = document.querySelector('[data-hand]')!;
      lies(row, 0, 250, 600, 100);
      pull(el('bolt'), table(), 'touch');
      point('pointermove', window, 300, 100, 'touch');
      under(row);
      point('pointermove', window, 300, 300, 'touch');
      letGo('touch', [300, 300]);
    }],
    ['a question was answered on the table', [1700], async () => {
      press(el('imp'), 'touch', 30, 200);
      await later(400);
      if (!made().length) press(el('imp'), 'touch', 30, 200);
    }],
  ])('pressed in the same place again at once ends no turn: %s', async (how, at, plays) => {
    server.match = /question/.test(how) ? page([step(0)], [pick('imp'), move('none', { kind: 'done', label: 'None' })], { ask: 'choice' }) : page([step(0)], [HIT, END]);
    server.moved = page([step(1)], [HIT, END]);
    await sit(/question/.test(how) ? 'imp' : undefined);
    await plays();
    for (const ms of [...at, 150]) { // and the second of two quick ones there does not mean it either
      await later(ms);
      press(big(), 'touch', 600, 500);
      await later(20);
      expect(made()).not.toContain('end');
    }
    await later(450);
    expect(big()).toHaveTextContent('End turn');
    press(big(), 'touch', 600, 500); // pressed again after it has shaken its head: that means it
    await waitFor(() => expect(made()).toContain('end'));
  });

  // 28, Nine Fires on a phone: a hero's power went on saying only "Put back" when the rest had their word, and so did a Pokémon's retreat.
  it.each([['power', 'Use'], ['retreat', 'Retreat']])('with a word for a %s too', async (kind, word) => {
    server.match = page([step(0)], [move(`${kind} at the imp`, { kind, source: 'bolt', targets: ['imp'] }), END]);
    await sit();
    press(el('bolt'), 'touch', 30, 300);
    await later();
    press(el('imp'), 'touch');
    await later();
    press(button(word));
    await waitFor(() => expect(made()).toEqual([`${kind} at the imp`]));
  });

  it('and where the card was pulled to a place that then asked for a target', async () => {
    const burns = ['imp', 'orc'].map((id) => move(`burn on ${id}`, { kind: 'burn', source: 'bolt', placement: 'kiln', targets: [id] }));
    server.match = page([step(0, board({}, { units: ['imp', 'orc'] }))], [...burns, END]);
    await sit();
    drag(el('bolt'), place('kiln'), 'touch');
    await later();
    press(el('orc'), 'touch');
    await later();
    expect(made()).toEqual([]);
    press(button('Burn'));
    await waitFor(() => expect(made()).toEqual(['burn on orc']));
  });

  // 29, Yu-Gi-Oh! on a phone: Cyber Dragon stood on its place for the one monster it could be paid with, and the button went on saying "Put back".
  it('and where the only target there is needs no asking', async () => {
    plays({ sole: () => true });
    server.match = page([step(0)], [move('burn on imp', { kind: 'burn', source: 'bolt', placement: 'kiln', targets: ['imp'] }), move('lay', { kind: 'set', source: 'bolt', placement: 'fire' }), END]);
    await sit();
    press(el('bolt'), 'touch', 30, 300);
    await later();
    press(place('kiln'), 'touch');
    await later();
    expect(made()).toEqual([]);
    press(button('Burn'));
    await waitFor(() => expect(made()).toEqual(['burn on imp']));
  });

  it('leaves it to a second touch where the game says so itself', async () => {
    plays({ fires: () => false });
    server.match = page([step(0)], [HIT, END]);
    await sit();
    press(el('bolt'), 'touch', 30, 300);
    await later();
    press(el('imp'), 'touch');
    await later();
    expect([screen.queryByRole('button', { name: 'Play' }), made()]).toEqual([null, []]);
    press(el('imp'), 'touch');
    await waitFor(() => expect(made()).toEqual(['hit']));
  });

  const end = () => document.querySelector('.t-end')!;

  // 22 and 24: a button that comes up under a finger or a pointer was pressed by the click that brought it; a card that goes back leaves what lay under it, and
  // the browser gave its click to the pile there.
  it('that comes up under the finger is not pressed by it, however long that stays', async () => {
    plays({ Board: function Turns() {
      const [back, setBack] = useState(true);
      return <><Small />{back ? <i className="back" onPointerDown={() => setTimeout(setBack, 20, false)} /> : <MoveButton move={move('roar', { kind: 'power' })}>Roar</MoveButton>}</>;
    } });
    await sit();
    point('pointerdown', document.querySelector('.back')!, 5, 5, 'touch');
    await later();
    const roar = screen.getByText('Roar');
    point('pointerup', roar, 5, 5, 'touch');
    fireEvent.click(roar, { detail: 1, clientX: 5, clientY: 5 });
    point('pointerdown', el('imp'), 30, 40, 'touch');
    point('pointerup', el('imp'), 30, 40, 'touch');
    fireEvent.click(end(), { detail: 1 });
    expect(made()).toEqual([]);
    await later();
    press(roar, 'touch', 5, 5);
    await waitFor(() => expect(made()).toEqual(['roar']));
  });

  // 22: pressing "Next" to hurry the other side along went on into the turn that came, and that ended with nothing played.
  it('that stands where "Next" stood is not pressed by who goes on pressing; after a pause it is', async () => {
    const foe = (n: number) => step(n, board({ turn: n }), { by: 'foe', source: 'imp' });
    server.match = page([step(0), foe(1), foe(2)]);
    open();
    await screen.findByText('Next');
    for (let i = 0; i < 12 && !screen.queryByText('End turn'); i++) {
      fireEvent.click(end(), { detail: 1 });
      await later(60);
    }
    expect(end()).toHaveTextContent('End turn');
    for (let i = 0; i < 3; i++) {
      await later(450);
      fireEvent.click(end(), { detail: 1 });
    }
    expect(made()).toEqual([]);
    await later(1000);
    fireEvent.click(end(), { detail: 1 });
    await waitFor(() => expect(made()).toEqual(['end']));
  });

  // 29, Yu-Gi-Oh!: its question takes the button away and brings one of its own, which knew nothing of who was pressing "Next": it said "Let it happen", and the next press gave the trap away, and a match.
  it('nor where the board has taken the button away meanwhile and brings a new one', async () => {
    plays({ Board: function Anew() { return <div key={usePlay().table.yours ? 'yours' : 'theirs'}><Small /></div>; } });
    const foe = (n: number) => step(n, board({ turn: n }), { by: 'foe', source: 'imp' });
    server.match = page([step(0), foe(1), foe(2)]);
    open();
    await screen.findByText('Next');
    for (let i = 0; i < 12 && !screen.queryByText('End turn'); i++) {
      fireEvent.click(end(), { detail: 1 });
      await later(60);
    }
    expect(end()).toHaveTextContent('End turn');
    for (let i = 0; i < 3; i++) {
      await later(450);
      fireEvent.click(end(), { detail: 1 });
    }
    expect(made()).toEqual([]);
    await later(1000);
    fireEvent.click(end(), { detail: 1 });
    await waitFor(() => expect(made()).toEqual(['end']));
  });

  // 29, the draft: "This one", pressed twice for Flametongue Kavu's target. The button had said nothing while the answer was on its way, then "End turn", and the second press had the turn.
  it.each(BY)('that was the word for an answer is not yet "End turn" to its second press, though it said nothing in between: %s', async (by) => {
    server.match = page([step(0)], [pick('imp'), pick('rock')], { ask: 'choice' });
    server.moved = page([step(1)], [HIT, END]);
    await sit('imp');
    press(el('imp'), by);
    await later(900);
    press(button('take imp'), by, 700, 500);
    await waitFor(() => expect(end()).toHaveTextContent('End turn'));
    await later(350);
    press(end(), by, 700, 500);
    await later(100);
    expect(made()).toEqual(['take imp']);
    await later(800);
    press(end(), by, 700, 500);
    await waitFor(() => expect(made()).toEqual(['take imp', 'end']));
  });

  // 29, Kindling: let go over the hand, the card was back in it, and the press meant for "Put back" ended the turn and lost the match.
  it('that said "Put back" is not yet "End turn" to who presses it as what was held goes home', async () => {
    server.match = page([step(0)], [HIT, END]);
    await sit();
    pull(el('bolt'), table());
    expect(button('Put back')).toBeInTheDocument();
    under(el('rock'));
    point('pointermove', window, 40, 300);
    letGo('mouse', [40, 300]);
    await later(450);
    press(end(), 'mouse', 700, 500);
    await later(100);
    expect(made()).toEqual([]);
    await later(600);
    press(end(), 'mouse', 700, 500);
    await waitFor(() => expect(made()).toEqual(['end']));
  });

  // 23: "whatever lies under it, and whether or not it had something to explain": a finger that has rested plays, answers and presses nothing when it is lifted.
  // 24: but half a second on "End turn" is a slow press, and did nothing.
  it('or a place, or a target, is not pressed by a finger that has rested on it, and the big one is by a slow press', async () => {
    server.match = page([step(0)], [HIT, move('burn', { source: 'bolt', placement: 'fire' }), END]);
    const rests = async (on: Element, ms: number) => {
      under(on);
      point('pointerdown', on, 20, 20, 'touch');
      await later(ms);
      point('pointerup', on, 20, 20, 'touch');
      fireEvent.click(on, { detail: 1 });
      await later(60);
    };
    await sit();
    press(el('bolt'), 'touch', 500, 300);
    await later();
    for (const on of [place('fire'), end()]) await rests(on, 900);
    expect([held('bolt'), made()]).toEqual(['tap', []]);
    escape();
    await later();
    await rests(end(), 900);
    expect(made()).toEqual([]);
    await rests(end(), 550);
    expect(made()).toEqual(['end']);
  });
});
