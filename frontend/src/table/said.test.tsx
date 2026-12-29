/**
 * What the table says when it is asked, by a mouse that rests or a finger that is held: a card, a sign, why something cannot be done. Asking plays
 * nothing, and what is said stands in nobody's way. Every test names what went wrong, and when (December 2026).
 */
import { fireEvent, screen, within } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { newView } from './kit/signs';
import { button, can, cleared, el, END, escape, held, HIT, laid, later, made, move, note, page, place, plays, point, press, pull, server, sit, Small, step, table, under } from '../test/table';

const rung = vi.fn();
const read = () => document.querySelector<HTMLElement>('.t-read');
const says = () => read()?.getAttribute('aria-label') ?? read()?.textContent ?? null;
const lamp = () => document.querySelector('.lamp')!, bell = () => document.querySelector('.bell')!;
/** A finger is held on it. */
const hold = async (on: Element, x: number, y: number) => {
  under(on);
  point('pointerdown', on, x, y, 'touch');
  await later(500);
};
const lift = (on: Element, x: number, y: number) => {
  point('pointerup', on, x, y, 'touch');
  fireEvent.click(on);
};
/** The mouse goes there, and `rest`s. */
const go = (on: Element, x: number, y: number) => {
  under(on);
  point('pointerover', on, x, y);
  point('pointermove', on, x, y);
};
const rest = async (on: Element, x: number, y: number) => {
  go(on, x, y);
  await later();
};

beforeEach(() => {
  laid();
  rung.mockClear();
  const boxes = { '.t-hand-card': [10, 150, 100, 140], '[data-hand]': [0, 150, 800, 140], '.lamp, .lamp *': [300, 100, 40, 40], '.bell': [300, 200, 40, 40], '[data-thing]': [500, 100, 120, 160] };
  vi.spyOn(HTMLElement.prototype, 'getBoundingClientRect').mockImplementation(function rect(this: HTMLElement) {
    return new DOMRect(...(Object.entries(boxes).find(([of]) => this.matches(of))?.[1] ?? [0, 0, 0, 0]));
  });
  plays({
    terms: { Quick: 'Acts at once.', Sleeps: 'Skips a turn.' }, spoken: { Bed: 'You wake in it.', oil: 'What a lamp burns.' }, about: () => ({ text: 'It sleeps in their Bed.', terms: ['Quick'] }), refusal: (own: { why_not: string }[]) => own[0].why_not,
    Board: () => <>
      <span className="lamp" data-say="It goes out without oil." aria-label="Lamp 3"><b>3</b></span>
      <button type="button" className="bell" title="Ends your turn" onClick={rung}><svg /></button>
      <i className="cloud" />
      <Small />
    </>,
  });
});
afterEach(cleared);

describe('a card', () => {
  // 24: of 60 cards that the mouse was sent to in Kindling's hand, 44 opened a neighbour, for the first one touched opened over the others.
  it('of the hand is read where the mouse rests, not on the way over it, and stays until it rests on another', async () => {
    await sit();
    go(el('bolt'), 40, 200);
    go(el('rock'), 140, 200);
    expect(read()).toBeNull();
    await later();
    expect(says()).toBe('Rock');
    go(el('bolt'), 60, 200);
    expect(says()).toBe('Rock');
    await later();
    expect(says()).toBe('Bolt');
    go(table(), 300, 20);
    expect(read()).toBeNull();
  });

  // 29, Minecraft: the mouse on a card of the first hand opened the note of the mine behind it, over that card.
  it('behind a first hand that is held up is not told of, also not once the hand is down, before the mouse goes on', async () => {
    HTMLElement.prototype.animate = (() => ({ currentTime: 0, finish() {}, cancel() {}, finished: Promise.resolve() })) as unknown as typeof HTMLElement.prototype.animate;
    try {
      plays({ looksAtHand: true });
      await sit();
      await rest(el('imp'), 520, 120);
      await later(2000);
      expect([read(), document.querySelector('[data-begin]')]).toEqual([null, expect.anything()]);
      fireEvent.keyDown(document.body, { key: 'Enter' });
      await later(2000);
      expect([read(), document.querySelector('[data-begin]')]).toEqual([null, null]);
      await rest(el('imp'), 530, 130);
      expect(says()).toBe('Imp');
    } finally {
      delete (HTMLElement.prototype as Partial<HTMLElement>).animate;
    }
  });

  // 24: it lay over the middle of the table through the whole of their turn.
  it('that is read closes when their turn begins, and opens again when the mouse goes on', async () => {
    await sit();
    await rest(el('imp'), 520, 120);
    expect(says()).toBe('Imp');
    server.moved = page([step(1)], [], { turn: 'foe', moving: 'foe' });
    fireEvent.click(button('End turn'));
    await later();
    expect(read()).toBeNull();
    await rest(el('imp'), 530, 130);
    expect(says()).toBe('Imp');
  });

  // Nothing opens under a mouse that nobody moves.
  it('that comes to lie under a mouse at rest is not read', async () => {
    await sit();
    point('pointermove', window, 520, 120);
    under(el('imp'));
    point('pointerover', el('imp'), 520, 120);
    await later(1000);
    expect(read()).toBeNull();
  });

  // 25: at a desk the whole page was gone as soon as a card that Sangan offers was read: Yu-Gi-Oh! says `data-beside` of its tray, with nothing in it.
  it('is read where a game says "beside" and not beside what', async () => {
    plays({ about: () => ({ text: 'Burns.' }), Board: () => <div data-beside=""><Small /></div> });
    await sit();
    await rest(el('imp'), 540, 160);
    expect(read()).toHaveTextContent('Burns.');
  });

  // 22, Kindling: Blaze "burns the first thing", and was said to have Burns: "Destroyed at daybreak", which it is not.
  it('is explained by the words it has and by those its text speaks of', async () => {
    await sit();
    fireEvent.contextMenu(el('bolt'));
    expect([...(await screen.findByRole('dialog')).querySelectorAll('dt')].map((t) => t.textContent)).toEqual(['Quick', 'Bed']);
  });

  // 27, SCP on a phone: a word was touched, what it means opened under the edge of the strip, and the touch seemed to do nothing.
  it('brings what a word means into sight when the word is pressed, and not while a mouse goes over it', async () => {
    const came: (string | null)[] = [];
    Element.prototype.scrollIntoView = function into() { came.push(this.textContent); };
    await sit();
    fireEvent.contextMenu(el('bolt'));
    const word = within(await screen.findByRole('dialog')).getByRole('button', { name: 'Bed' });
    fireEvent.pointerEnter(word);
    expect(came).toEqual([]);
    fireEvent.click(word);
    expect(came).toEqual(['BedYou wake in it.']);
    Reflect.deleteProperty(Element.prototype, 'scrollIntoView');
  });
});

describe('a sign that is no card', () => {
  // 23: most of a full table said nothing under a held finger.
  it('says what it is under a held finger, a word of it at a time, and is not pressed by that; a tap still presses it', async () => {
    await sit();
    await hold(screen.getByText('3'), 320, 120);
    expect(read()).toHaveTextContent('3 lamp. It goes out without oil.');
    lift(lamp(), 320, 120);
    const oil = within(read()!).getByRole('button', { name: 'oil' });
    press(oil, 'touch', 330, 60);
    expect(read()).toHaveTextContent('What a lamp burns.');
    await hold(bell(), 320, 220);
    expect(read()).toHaveTextContent('Ends your turn');
    lift(bell(), 320, 220);
    expect(rung).not.toHaveBeenCalled();
    await later();
    press(bell(), 'touch', 320, 220);
    expect(rung).toHaveBeenCalledOnce();
  });

  it('says the same to a mouse that rests, in place of the slip of the browser, and is gone with it', async () => {
    await sit();
    go(bell(), 320, 220);
    expect([read(), bell().hasAttribute('title')]).toEqual([null, false]);
    await later();
    expect(read()).toHaveTextContent('Ends your turn');
    go(table(), 20, 20);
    expect([read(), bell().hasAttribute('title')]).toEqual([null, true]);
  });

  // 23: with a cat taken up, a finger resting on a sign of the table played it. 24, Depths: shields that stand only while a boat is taken up could not be asked.
  it('and a card it may go for are asked with one taken up, which stays taken up, and nothing is played', async () => {
    await sit();
    for (const by of ['touch', 'mouse'] as const) {
      press(el('bolt'), by, 510, 120);
      await later();
      if (by === 'touch') {
        await hold(lamp(), 320, 120);
        expect(read()).toHaveTextContent('It goes out without oil.');
        lift(lamp(), 320, 120);
        await hold(el('imp'), 510, 120);
        expect(says()).toBe('Imp');
        lift(el('imp'), 510, 120);
      } else {
        await rest(lamp(), 320, 120);
        expect(read()).toHaveTextContent('It goes out without oil.');
      }
      expect([held('bolt'), made()]).toEqual([by === 'touch' ? 'tap' : 'click', []]);
      escape();
      escape();
      await later(1000);
    }
  });

  // 23, the lead: "whatever lies under it, and whether or not it had something to explain".
  it('or anything else that a finger has rested on does nothing when it is lifted', async () => {
    server.match = page([step(0)], [move('burn', { source: 'bolt', placement: 'fire' }), END]);
    await sit();
    press(el('bolt'), 'touch', 510, 120);
    await later();
    for (const on of [place('fire'), document.querySelector('.cloud')!, document.querySelector('.t-end')!]) {
      await hold(on, 20, 20);
      await later(); // a slow press is a press on the big button
      lift(on, 20, 20);
      expect([held('bolt'), made()]).toEqual(['tap', []]);
    }
  });

  // 23: "Day next" told of the table that lies under it, and a mob's number of the one beside it.
  it.each(['touch', 'mouse'])('is told before what lies under it, though it lets the pointer through: %s', async (by) => {
    await sit();
    document.elementsFromPoint = () => [lamp(), el('imp')];
    if (by === 'touch') await hold(el('imp'), 320, 120);
    else await rest(el('imp'), 321, 121);
    expect(read()).toHaveTextContent('It goes out without oil.');
    if (by === 'touch') return;
    document.elementsFromPoint = () => [el('imp')];
    await rest(el('imp'), 520, 121);
    expect(says()).toBe('Imp');
  });

  // 24, SCP: pressed on a cell, the mouse lay on the door that came there, and what the door's sign said covered "Turn back"; and "Up to 3 doors can stand
  // here" lay over the last page and did not go.
  it('says nothing of a view that has come under a mouse lying still, nor over the last page', async () => {
    await sit();
    await rest(lamp(), 320, 120);
    expect(read()).toHaveTextContent('It goes out without oil.');
    newView(table());
    await rest(lamp(), 326, 124); // the hand that pressed is not quite still
    expect(read()).toBeNull();
    await rest(lamp(), 336, 131);
    expect(read()).not.toBeNull();
    server.moved = page([step(1, undefined, { by: null, kind: 'over', label: 'conceded' })], [], { turn: null, over: { won: false, cause: 'conceded', turns: 3 } });
    fireEvent.click(button('End turn'));
    await screen.findByText('You lost', undefined, { timeout: 5000 });
    await rest(lamp(), 338, 132);
    expect(read()).toBeNull();
  });
});

describe('why something cannot be done', () => {
  // 24: it stood in the window's upper left corner, over the game's name, whenever the mouse had lain on the card before.
  it.each(['touch', 'mouse'] as const)('is one short line at the card, and goes with the next touch: %s', async (by) => {
    await sit();
    if (by === 'mouse') await rest(el('rock'), 40, 200);
    press(el('rock'), by, 40, 200);
    go(place('field'), 200, 300);
    expect(note()).toBe('Needs 3 mana');
    expect(document.querySelector<HTMLElement>('.t-note')!.style.top).not.toBe('');
    press(place('field'), 'touch', 300, 5);
    expect(note()).not.toBe('Needs 3 mana');
  });

  it('is said of what a held card cannot be aimed at, to who stays over it or lets go there; and of a card that cannot be used, pulled onto one of yours, which stays where it is', async () => {
    server.match = page([step(0, undefined)], [HIT, move('no', { source: 'bolt', targets: ['rock'], why_not: 'Not one of yours' }), move('dear', { source: 'rock', why_not: 'Needs 3 mana' }), END]);
    await sit();
    pull(el('bolt'), el('rock'));
    await later(50);
    expect(note()).toBeUndefined(); // on the way to something else
    await later(300);
    expect(note()).toBe('Not one of yours');
    escape();
    await later();
    pull(el('rock'), el('bolt'));
    await later(50);
    expect([note(), held('bolt'), can('imp')]).toEqual(['Needs 3 mana', undefined, undefined]);
    expect(made()).toEqual([]);
  });
});
