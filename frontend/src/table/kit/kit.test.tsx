/** The pieces every board is built of, where one of them once stood in a player's way. Every test names what went wrong, and when (December 2026). */
import { act, fireEvent, render, screen } from '@testing-library/react';
import { useLayoutEffect, useState } from 'react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { Here, type Play } from '../here';
import { meantOf } from '../reading';
import type { Beat, Board, Move, Step } from '../types';
import { AskedChoice, Choice } from './Choice';
import { goesDown, laidOut } from './carry';
import { covered, upFrom, type Box } from './clear';
import { Painting } from './face';
import { flies } from './flies';
import { useArrival } from './foreseen';
import { Hand } from './Hand';
import { Motion } from './motion';
import { goalOf, Held, Notes, standClear } from './Over';
import { Pile } from './Pile';
import { Sheet } from './Sheet';
import { makesWay, overRow, stepsAside } from './read';
import { comesFrom } from './shown';
import { tellOf, toldAt } from './signs';
import { Thing } from './things';
import { termsIn } from './Words';

const said: string[] = [];
vi.mock('../audio', async (real) => ({ ...(await real<object>()), say: (voice: string) => void said.push(voice) }));

const nowhere = { current: { x: 0, y: 0 } }, none = () => undefined;
const cards: Record<string, { name: string }> = { tip: { name: 'Hot Tip' }, pig: { name: 'Piggy Bank' }, goose: { name: 'Golden Goose' } };
/** A table as far as one piece asks for it. */
const seat = (more: object = {}) => ({
  game: { Face: ({ id }: { id: string }) => <b>{cards[id]?.name}</b> }, table: { steps: [], step: null, coming: null, beat: null }, board: { cards }, zone: () => [], card: (id: string) => cards[id], bind: () => none, el: () => null, keys: () => [],
  standing: () => null, gathered: new Set(), hold: null, carried: false, raised: null, preview: null, aim: null, ways: null, by: null, points: false, sent: false, notes: null, aimed: null,
  landed: { current: null }, readAt: { current: null }, pointer: nowhere, pressedAt: nowhere, rest: none, make: none, look: none, ...more,
}) as unknown as Play;
const at = (play: Play, piece: JSX.Element) => <Here.Provider value={play}>{piece}</Here.Provider>;
const lies = (el: Element, left: number, top: number, width: number, height: number) => { el.getBoundingClientRect = () => new DOMRect(left, top, width, height); };
const moves = (animate: (this: HTMLElement, frames: Keyframe[], how: KeyframeAnimationOptions) => object) => { HTMLElement.prototype.animate = animate as unknown as typeof HTMLElement.prototype.animate; };

beforeEach(() => {
  said.length = 0;
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance', 'requestAnimationFrame', 'cancelAnimationFrame'] });
});
afterEach(() => {
  vi.useRealTimers();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
  document.body.innerHTML = '';
  delete (HTMLElement.prototype as Partial<HTMLElement>).animate;
});

describe('a card held up to be read', () => {
  const up = (hand = '') => {
    document.body.innerHTML = `<div class="t-table"><div class="t-play">${hand}</div><div id="box"><div></div><p></p></div></div>`;
    vi.stubGlobal('innerWidth', 390);
    vi.stubGlobal('innerHeight', 844);
    return document.querySelector<HTMLElement>('#box')!;
  };

  // 22 and 23, on a phone: it lay over the creature it hit; Finance's Forced Sale over the very Whale it destroys, for its words are hidden there, and a hidden
  // box says it lies at 0, 0. Magic's No More Lies left the creature, and lay over the hand and the big button.
  it('lies neither over what it is about nor over the hand', () => {
    const box = up('<div data-hand></div>'), about = [new DOMRect(222, 553, 118, 110), new DOMRect(7, 396, 46, 163)];
    for (const el of [box, box.children[0]]) lies(el, 112, 382, 165, 231);
    lies(box.children[1], 0, 0, 0, 0);
    lies(document.querySelector('[data-hand]')!, 0, 667, 390, 130);
    standClear(box, about);
    const to = { left: parseFloat(box.style.left), top: parseFloat(box.style.top), width: 165, height: 231 };
    expect(covered(to, about)).toBe(0);
    expect(to.top + to.height).toBeLessThanOrEqual(667);
  });

  // 23, Kindling: a card thrown at somebody went up toward its used pile while one read it, and then came down.
  it('goes toward whom it is aimed at, and to its pile only when it is for nobody', () => {
    const els: Record<string, HTMLElement> = {};
    for (const [key, left] of [['thing:imp', 400], ['zone:foe.used', 900]] as const) {
      lies(els[key] = document.body.appendChild(document.createElement('i')), left, 0, 100, 100);
    }
    els['zone:foe.used'].className = 't-pile';
    const play = seat({ el: (key: string) => els[key] ?? null, board: { cards: { bolt: {} }, foe: { hand: ['bolt'], used: [] } } });
    const step = (targets: string[]) => ({ n: 1, by: 'foe', kind: 'play', source: 'bolt', targets, placement: null, beats: [], board: { cards: { bolt: {} }, foe: { hand: [], used: ['bolt'] } } }) as unknown as Step;
    expect([goalOf(play, step(['imp']), 'bolt', [])!.x, goalOf(play, step([]), 'bolt', [])!.x]).toEqual([450, 950]);
  });

  // 23: a card let go was held up over the board, and its place in the hand opened again until it had done its work. 25: the hand wrote `--step`, and so did
  // Minecraft's sheet: on a phone its hand of eight lay in strips and no longer slid.
  it('leaves its place in the hand closed, and the hand writes nothing on itself that a game could have a name for', () => {
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockReturnValue(100);
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(900);
    const hand = ['a', 'b', 'c', 'd'];
    const places = (more: object) => {
      const page = render(at(seat({ zone: () => hand.map((id) => ({ id, ghost: false, n: 1 })), ...more }), <Hand />)), all = page.container;
      const own = all.querySelector('.t-hand')!.getAttribute('style')!.match(/--[\w-]+(?=\s*:)/g)!.filter((name) => !name.startsWith('--t-'));
      const xs = ['a', 'c', 'd'].map((id) => all.querySelector<HTMLElement>(`[data-thing=${id}]`)!.style.getPropertyValue('--x'));
      page.unmount();
      return [...xs, ...own].join();
    };
    const closed = places({ hold: { source: 'b', picked: [] }, carried: true });
    expect(places({ table: { coming: { source: 'b', by: 'you', targets: [] }, beat: null } })).toBe(closed);
    expect(places({})).not.toBe(closed);
  });

  // 29, Yu-Gi-Oh!: a first hand held up to be read lies wider than the row, and a press on Stratos took up the Swords Woman beside him.
  it('where a board lays it otherwise, the card under the finger is the one that is meant', () => {
    vi.spyOn(HTMLElement.prototype, 'offsetWidth', 'get').mockImplementation(function (this: HTMLElement) { return this.matches('.t-hand-card') ? 206 : 130; });
    vi.spyOn(HTMLElement.prototype, 'clientWidth', 'get').mockReturnValue(990);
    const hand = ['a', 'b', 'c', 'd', 'e'], page = render(at(seat({ zone: () => hand.map((id) => ({ id, ghost: false, n: 1 })) }), <Hand placed />));
    lies(page.container.querySelector('.t-hand')!, 0, 400, 1080, 450);
    const all = hand.map((id, i) => { const el = page.container.querySelector<HTMLElement>(`[data-thing=${id}]`)!; lies(el, 216 * i, 400, 206, 450); return el; });
    expect(all.map((el, i) => meantOf(el, 216 * i + 103).dataset.thing)).toEqual(hand);
  });
});

// 23, on a phone: the first card of the hand lay over one's own life, over what it is paid with, or over the button that puts it back.
it.each<[string, [number, number, number, number][]]>([['your life', [[2, 600, 100, 72]]], ['what it is paid with', [[4, 657, 382, 42]]], ['your life and the buttons', [[2, 600, 60, 72], [140, 660, 240, 46]]]])('a card taken up on a phone stands clear of %s', (_, about) => {
  const box = (left: number, top: number, width: number, height: number): Box => ({ left, top, width, height }), all = about.map((b) => box(...b));
  const to = upFrom(box(4, 612, 132, 183), box(8, 720, 88, 122), all, box(4, 0, 382, 844));
  expect(covered(to, all)).toBe(0);
  expect([to.width >= 88, to.left >= 4]).toEqual([true, true]);
});

// 29, Minecraft on a sideways phone: a taken-up card stayed as small as in the hand, with free ground a card's width beside it.
it('a card taken up goes further aside, where the game says there is room, and comes up large', () => {
  const box = (left: number, top: number, width: number, height: number): Box => ({ left, top, width, height }), lane = [box(280, 260, 160, 45)];
  const up = (far: number) => upFrom(box(265, 230, 156, 156), box(303, 304, 82, 82), lane, box(4, 0, 836, 390), far);
  expect([covered(up(2.2), lane), up(2.2).width > 1.5 * up(0).width]).toEqual([0, true]);
});

it.each<[string, number, [number, number], [number, number, number, number], number]>([['at a desk', 5, [150, 210], [70, 50, 1590, 640], 1], ['on a phone held sideways', 5, [88, 88], [34, 48, 776, 240], 1], ['on an upright phone', 5, [86, 120], [16, 48, 358, 650], 2], ['seven of them', 7, [150, 210], [70, 50, 1590, 640], 1]])('a first hand is looked at in the middle, whole and larger: %s', (_, n, [width, height], [left, top, wide, high], rows) => {
  const all = laidOut(n, { width, height }, { left, top, width: wide, height: high }), half = { x: (width * all[0].grown) / 2, y: (height * all[0].grown) / 2 };
  expect([all.length, new Set(all.map(({ y }) => y)).size]).toEqual([n, rows]);
  expect(all[0].grown).toBeGreaterThan(1.2);
  for (const { x, y } of all) expect(x - half.x >= left && x + half.x <= left + wide && y - half.y >= top && y + half.y <= top + high).toBe(true);
  expect(all.every((a, i) => all.every((b, j) => i === j || Math.abs(a.x - b.x) >= 2 * half.x || Math.abs(a.y - b.y) >= 2 * half.y))).toBe(true);
});

// 29, Minecraft: a card that could not be paid was let go on the left, and why stood over the other player's face, as high as the card had been let go.
it.each([['let go elsewhere, over the place it goes back to', 330, 690], ['come up where it lies, over its head', 1130, 610]])('why a card cannot be played is said of one %s', (_, left, over) => {
  const hand = document.createElement('div'), card = document.createElement('div'), home = { currentTime: 0 };
  hand.dataset.hand = '';
  hand.append(card);
  card.getAnimations = () => [home] as unknown as Animation[];
  card.getBoundingClientRect = () => (home.currentTime ? new DOMRect(1130, 700, 160, 230) : new DOMRect(left, 620, 160, 230)); // on its way, or risen
  render(at(seat({ notes: { words: 'You need 1 redstone more', at: 'thing:crawler', n: 1 }, game: {}, table: { steps: [], step: null, moves: [] }, el: (key: string) => (key === 'thing:crawler' ? card : null) }), <Notes />));
  expect(parseFloat(document.querySelector<HTMLElement>('.t-note')!.style.top)).toBe(over);
});

// 23, Finance: Whale stood at its place at once instead of flying there, for the way home was laid over the way down.
it.each([['put back goes home from the pointer', null, 1], ['played does not', { n: 5, source: 'whale' }, 0]])('a card that is %s', (_, coming, ways) => {
  const card = document.createElement('div'), goes = vi.fn();
  Object.assign(card, { animate: goes });
  lies(card, 900, 300, 100, 140);
  Object.defineProperties(card, { offsetWidth: { value: 100 }, offsetHeight: { value: 140 } });
  const hand = (carried: boolean, next: object | null) => at(seat({ hold: carried ? { source: 'whale', picked: [] } : null, carried, by: 'drag', el: (key: string) => (key === 'thing:whale' ? card : null), table: { step: { n: 4 }, coming: next } }), <Held />);
  render(hand(true, null)).rerender(hand(false, coming));
  expect(goes).toHaveBeenCalledTimes(ways);
});

describe('a choice held out', () => {
  const take = ['pig', 'goose'].map((source) => ({ id: source, kind: 'pick', label: `Take ${cards[source].name}`, source, targets: [], placement: null, x: null, why_not: null })) as unknown as Move[];

  // 23, Finance on a phone: a tap on the pump opened "1, 2, Put back" under the finger, and the click of that same tap pressed "Put back".
  it('is not pressed by the tap that opened it, and by the next one is', () => {
    const make = vi.fn(), back = vi.fn();
    render(at(seat({ make }), <Choice moves={take} title="Take one" onClose={back} />));
    for (const word of ['Put back', 'Piggy Bank']) fireEvent.click(screen.getByText(word), { detail: 1 });
    expect([make, back].map((f) => f.mock.calls.length)).toEqual([0, 0]);
    fireEvent.pointerDown(screen.getByText('Put back'));
    fireEvent.click(screen.getByText('Put back'), { detail: 1 });
    expect(back).toHaveBeenCalledOnce();
  });

  // 24: "Choose two" of five cards: a click on one, a click on another, "End turn", and nothing had been taken. What the second click does came up only after the first.
  it('says under every card from the first look on what is done with it, and lights it on the one that was clicked', () => {
    render(at(seat({ aimed: take[0] }), <Choice moves={take} title="Take one" />));
    const words = () => [...document.querySelectorAll('.t-again')].map((el) => `${el.textContent}${el.hasAttribute('data-yet') ? '?' : ''}`);
    expect(words()).toEqual(['Take?', 'Take?']);
    fireEvent.pointerDown(screen.getByText('Piggy Bank'), { pointerType: 'mouse' });
    fireEvent.click(screen.getByText('Piggy Bank'), { detail: 1, clientX: 90 });
    expect(words()).toEqual(['Take', 'Take?']);
  });

  // 24, Magic: Nature's Rhythm was let go of over the table, and its X = 0 to 5 stood 450 px over it on their creatures: measured on the card's way back.
  // 25, Yu-Gi-Oh!: as the pointer came to "-800" the strip went up, and the press fell beside it, three times of three.
  it('of a card in the hand stands where that will lie, and stands still until it is answered', () => {
    const hand = document.createElement('div'), card = hand.appendChild(document.createElement('i')), flight = { currentTime: 0 }, el = () => card;
    let y = 700;
    hand.dataset.hand = '';
    Object.assign(card, { getAnimations: () => [flight], getBoundingClientRect: () => new DOMRect(400, flight.currentTime || y < 700 ? y : 300, 100, 100) });
    const drawn = () => at(seat({ el }), <Choice moves={[...take]} at="thing:tip" />), { rerender } = render(drawn()), top = () => parseFloat(screen.getByRole('dialog').style.top);
    const first = top();
    expect(first).toBeGreaterThan(500);
    y = 600; // it lies there by now, and the hand has moved up
    rerender(drawn());
    expect(top()).toBe(first);
  });

  // 28, the draft on a phone held sideways: a card of the graveyard, low at the side, asked whether it goes without a target, over the creature it was for.
  it('of a card that lies low stands beside it, where over it stands what that can be aimed at', () => {
    const card = document.createElement('i'), one = document.body.appendChild(document.createElement('div')), size = { offsetWidth: 440, offsetHeight: 80 };
    const spies = Object.entries(size).map(([side, n]) => vi.spyOn(HTMLElement.prototype, side as 'offsetWidth', 'get').mockReturnValue(n));
    Object.assign(one, { className: 't-thing', getBoundingClientRect: () => new DOMRect(300, innerHeight - 220, 100, 70) });
    card.getBoundingClientRect = () => new DOMRect(18, innerHeight - 130, 84, 116);
    const left = (can: string) => {
      one.dataset.can = can;
      const { unmount } = render(at(seat({ el: () => card }), <Choice moves={[...take]} at="thing:tip" />)), { style } = screen.getByRole('dialog'), of = [parseFloat(style.left), parseFloat(style.top)];
      unmount();
      return of;
    };
    expect(left('move')).toEqual([8, innerHeight - 220]);
    expect(left('spot')).toEqual([112, innerHeight - 130]);
    one.remove();
    spies.forEach((spy) => spy.mockRestore());
  });

  // 28, Yu-Gi-Oh!: Tribe-Infecting Virus was taken up, a face-down monster was clicked, and the strip with what the Virus can do itself had come up under the
  // pointer there: "Aqua" was chosen, and nothing attacked.
  it('of what is held can do stays with that, whatever the pointer comes to', () => {
    const stood: Record<string, DOMRect> = { 'thing:tip': new DOMRect(400, 300, 100, 100), 'thing:pig': new DOMRect(700, 60, 100, 100) };
    const el = (key: string) => Object.assign(document.createElement('i'), { getBoundingClientRect: () => stood[key] });
    const drawn = (aim: string | null) => at(seat({ el, aim, hold: { source: 'tip', picked: [] }, beside: [take[1]], table: { steps: [], step: null, moves: [], yours: true } }), <AskedChoice />);
    const { rerender } = render(drawn(null)), strip = screen.getByRole('dialog'), place = strip.style.cssText;
    rerender(drawn('thing:pig'));
    expect(screen.getByRole('dialog')).toBe(strip);
    expect(strip.style.cssText).toBe(place);
  });

  // 24, Magic: thirteen buttons "X = 0" to "X = 12" took half of a phone and lay on their creatures' numbers.
  it('how much of one and the same is a strip of numbers under one word', () => {
    const xs = [0, 1, 2].map((x) => ({ id: `x${x}`, kind: 'cast', label: `Rhythm, X = ${x}`, source: 'tip', targets: [], modes: [], placement: null, x, why_not: null }) as unknown as Move);
    render(at(seat({ game: { Face: () => null, modeGroup: () => 'X =' } }), <Choice moves={xs} title="How much" />));
    expect([...screen.getByRole('group', { name: 'X =' }).querySelectorAll('button')].map((b) => b.textContent)).toEqual(['0', '1', '2']);
  });
});

describe('a number', () => {
  // 24, SCP: 3 of 4 paid, and the purse stood at 3. Between the picture and what React does after it lay more than the whole count.
  it.each([0, 30, 150, 400])('that counts ends at what it is, however long a picture takes: %i ms', (slow) => {
    let takes = 0;
    const Slow = ({ life }: { life: number }) => {
      const { now } = useArrival(life, null, 0);
      useLayoutEffect(() => void vi.advanceTimersByTime(takes));
      return <>{now}</>;
    };
    const page = render(<Slow life={4} />);
    for (const [left, ms] of [[1, 300], [9, 60], [5, 500]]) { // the third breaks off the second
      takes = slow;
      page.rerender(<Slow life={left} />);
      takes = 0;
      act(() => void vi.advanceTimersByTime(ms));
    }
    expect(page.container.textContent).toBe('5');
  });

  // 23: an 8 and then a 4 struck, and "-13" stood there; it had added up all that hit in the turn (Nine Fires, Clankers, the draft).
  it('that flies off is of its own blow alone', () => {
    const over = document.body.appendChild(document.createElement('div')), hangs = () => [...over.children].filter((f) => (f as HTMLElement).dataset.pushed === undefined).map((f) => f.textContent);
    moves(() => ({}));
    for (const [by, step] of [[-8, 1], [-4, 1], [-1, 2]]) {
      flies(over, { of: 'stat:you.life', by, late: 0, step }, 100, () => 200);
      expect(hangs()).toEqual([`−${-by}`]);
      vi.advanceTimersByTime(300);
    }
  });

  // 23: a pile whose number is asked about answered with its topmost card, in every game.
  it('of a pile says what lies there and how many, and its picture tells of the card on top', () => {
    const board = { you: { graveyard: ['a', 'b'] }, cards: { a: { name: 'Imp' }, b: { name: 'Bolt' } } };
    render(at(seat({ board, zone: () => ['a', 'b'].map((id) => ({ id, ghost: false })) }), <Pile of="you.graveyard" label="Your graveyard" says="Your used spells lie here." />));
    const told = (el: Element) => { document.elementsFromPoint = () => [el, screen.getByRole('button')]; return toldAt(document.body, 1, 1, false, (id) => id in board.cards); };
    const number = told(screen.getByText('2'));
    expect(number && 'sign' in number && tellOf(number.sign).text).toBe('Your graveyard: 2. Your used spells lie here.');
    expect(told(screen.getByRole('button').firstElementChild!)).toMatchObject({ id: 'b' });
    Reflect.deleteProperty(document, 'elementsFromPoint');
  });

  // 27, Minecraft: a player pointed at their own figure, framed in gold, and was told of the square of ground it stands before.
  it('of a figure larger than a number tells before the smaller place it stands on', () => {
    render(at(seat(), <><i data-testid="ground" data-say="Lit: no monster can come here." /><Thing id="me" data-say="You strike for 1."><i data-testid="body" /></Thing></>));
    const [ground, body] = ['ground', 'body'].map((id) => screen.getByTestId(id)), me = body.parentElement!;
    const box = (el: Element, width: number, height: number) => { el.getBoundingClientRect = () => ({ left: 0, top: 0, right: width, bottom: height, width, height }) as DOMRect; };
    box(ground, 120, 130); box(body, 120, 170); box(me, 120, 170);
    document.elementsFromPoint = () => [body, me, ground];
    expect(toldAt(document.body, 60, 60, false, () => false)).toEqual({ sign: me });
    Reflect.deleteProperty(document, 'elementsFromPoint');
  });

  // 29, Minecraft: their figure stood before a rock no larger than a sign, was outlined, and the rock was explained.
  it('of a figure tells before the small sign that is drawn behind it', () => {
    render(at(seat(), <><i data-testid="rock" data-say="Mined this turn." /><Thing id="foe" data-say="They strike for 1."><i data-testid="hood" /></Thing></>));
    const [rock, hood] = ['rock', 'hood'].map((id) => screen.getByTestId(id)), foe = hood.parentElement!;
    const box = (el: Element, width: number, height: number) => { el.getBoundingClientRect = () => ({ left: 0, top: 0, right: width, bottom: height, width, height }) as DOMRect; };
    box(rock, 60, 40); box(hood, 120, 170); box(foe, 120, 170);
    document.elementsFromPoint = () => [hood, foe, rock];
    expect(toldAt(document.body, 30, 20, false, () => false)).toEqual({ sign: foe });
    document.elementsFromPoint = () => [rock];
    expect(toldAt(document.body, 30, 20, false, () => false)).toEqual({ sign: rock });
    Reflect.deleteProperty(document, 'elementsFromPoint');
  });

  // 28, Nine Fires: on the last page a player rested the mouse on the sign of a match, and the words of a card behind the page covered "You won".
  it('tells nothing of a card that lies behind the last page', () => {
    render(at(seat(), <><Thing id="imp"><i data-testid="body" /></Thing><div className="t-ending"><i data-testid="mark" /></div></>));
    const drawn = [screen.getByTestId('mark'), screen.getByTestId('body')], told = () => toldAt(document.body, 1, 1, false, (id) => id === 'imp');
    document.elementsFromPoint = () => drawn;
    expect(told()).toBeNull();
    drawn.shift();
    expect(told()).toMatchObject({ id: 'imp' });
    Reflect.deleteProperty(document, 'elementsFromPoint');
  });
});

// 24, SCP: Broken Auction sells a card of the hand, and a large arrow that says "back" stood on it.
it.each([['you.table', 'you.hand', true], ['you.hand', 'you.graveyard', false], ['you.hand', null, false]])('what goes from %s to %s wears the arrow that says "it comes back": %s', (from, to, back) => {
  render(at(seat({ standing: () => 'spot', preview: { move: { source: 'gear' }, fate: () => ({ kind: to === null ? 'leaves' : 'moves', from, to }) } }), <Thing id="card" />));
  expect(document.querySelector('.t-fate[data-kind=moves]') !== null).toBe(back);
});

describe('what comes to the table', () => {
  // 23, seven games: the cards of the first hand lay there in the first picture, and were heard being dealt half a second later.
  it('the first hand waits until the board is seen, comes a card at a time, each heard once, and is in nobody\'s way', () => {
    const hand = ['a', 'b', 'c'], els = new Map<string, HTMLElement>(), ways: { id: string; ends: number; finish: () => void }[] = [], deals: boolean[] = [];
    moves(() => ({}));
    const board = { turn: 0, you: { hand, deck: 9 }, foe: {}, cards: Object.fromEntries(hand.map((id) => [id, { name: id }])) } as unknown as Board;
    const step = { n: 0, kind: 'deal', by: null, source: null, targets: [], placement: null, beats: [], board } as unknown as Step;
    const place = (key: string, left: number) => (el: HTMLElement | null) => {
      if (!el) return void els.delete(key);
      els.set(key, el);
      lies(el, left, 0, 100, 140);
      el.animate = ((_: Keyframe[], { delay = 0, duration }: { delay?: number; duration: number }) => {
        const way = { id: key, ends: delay + duration, finish: vi.fn() };
        ways.push(way);
        return way;
      }) as unknown as typeof el.animate;
    };
    const page = (covered: boolean, hold: string | null = null) => at(
      seat({ table: { step, steps: [step], beat: null }, board, hold: hold && { source: hold }, keys: () => els.keys(), el: (key: string) => els.get(key) ?? null }),
      <><div className="t-play"><i ref={place('zone:board', 0)} /><i ref={place('zone:you.deck', 900)} />{hand.map((id, i) => <i key={id} ref={place(`thing:${id}`, 100 * i)} />)}</div><Motion covered={covered} onDeals={(on) => void deals.push(on)} /></>,
    );
    const { rerender } = render(page(true));
    expect([ways.length, deals]).toEqual([0, [true]]);
    rerender(page(false));
    vi.advanceTimersByTime(20);
    expect(ways.map((way) => way.id)).toEqual(hand.map((id) => `thing:${id}`));
    expect(new Set(ways.map((way) => way.ends)).size).toBe(3);
    expect(said).toEqual(['dealt', 'dealt', 'dealt']);
    rerender(page(false, 'b')); // whoever takes a card up has it, and the match goes on
    expect(ways[1].finish).toHaveBeenCalled();
    expect(deals).toEqual([true, false]);
  });

  // 29 (decided by the coordinator, 29 December 2026: a first hand can be read in peace): they began a second after the coin.
  it('and while a first hand is held up to be read they do not begin, however long that is, and at once with a press', () => {
    const board = { turn: 1, you: { hand: ['a'], deck: 9 }, foe: {}, cards: { a: { name: 'A' } } } as unknown as Board, deals: boolean[] = [];
    moves(() => ({}));
    const step = { n: 0, kind: 'deal', by: null, source: null, targets: [], placement: null, beats: [], board } as unknown as Step;
    const page = (reads: boolean) => at(
      seat({ game: { Face: () => null, dealsItself: true, opening: 500 }, table: { step, steps: [step], beat: null }, board, keys: () => [], el: () => null }),
      <><div className="t-play">{reads && <i data-reads-first="" />}</div><Motion onDeals={(on) => void deals.push(on)} /></>,
    );
    const { unmount } = render(page(false));
    vi.advanceTimersByTime(600);
    expect(deals).toEqual([true, false]);
    unmount();
    deals.length = 0;
    render(page(true));
    vi.advanceTimersByTime(60_000);
    expect(deals).toEqual([true]);
    fireEvent.pointerDown(document.body);
    expect(deals).toEqual([true, false]);
  });

  // 23, Yu-Gi-Oh!: a monster its beat had laid down was thrown out of the card held up once more when the move ended.
  it('a card is laid down once: out of the card held up when it comes, and not again when its move ends', () => {
    const board = (row: string[]) => ({ you: { row }, foe: {}, cards: { a: { name: 'A' } } }) as unknown as Board, [before, there, after] = [board([]), board(['a']), board(['a'])];
    const step = (n: number, of: Board) => ({ n, kind: 'summon', by: 'foe', source: 'a', targets: [], placement: null, beats: [], board: of }) as unknown as Step;
    const thing = document.createElement('div'), from: unknown[] = [];
    lies(thing, 0, 0, 100, 100);
    thing.animate = ((frames: Keyframe[]) => { from.push(frames[0].translate); return {}; }) as unknown as typeof thing.animate;
    document.body.innerHTML = '<div class="t-announce-card" data-card="a"><div class="t-announce-face"></div></div>';
    lies(document.querySelector('.t-announce-face')!, 600, 0, 100, 100);
    const page = (s: Step, now: Board, beat: Beat | null) => at(seat({ table: { step: s, beat }, board: now, keys: () => (now === before ? [] : ['thing:a']), el: (key: string) => (now !== before && key === 'thing:a' ? thing : null) }), <Motion />);
    const first = step(1, before), { rerender } = render(page(first, before, null));
    rerender(page(first, there, { kind: 'land' } as Beat));
    rerender(page(step(2, after), after, null));
    expect(from).toEqual(['600px 0px']);
  });
});

// 29 December, Pokémon: a Supporter let go in the middle of the table jumped back into the hand and set out from there. The box it hangs in is put away as the answer comes.
it('a card that was pulled is held up from where it was let go, and not out of the hand', () => {
  document.body.innerHTML = '<i></i><div class="t-held" hidden><b data-copy-of="a"></b></div>';
  const [inHand, box, hangs] = ['i', '.t-held', 'b'].map((of) => document.querySelector<HTMLElement>(of)!);
  lies(inHand, 0, 700, 100, 140);
  hangs.getBoundingClientRect = () => (box.hidden ? new DOMRect() : new DOMRect(500, 300, 100, 140));
  const from = comesFrom({ el: (key) => (key === 'thing:a' ? inHand : null), landed: { current: null }, board: { you: {}, foe: {}, cards: {} } as unknown as Board }, 'a', 'you', 230);
  expect([from.x, from.y, from.hidden, box.hidden]).toEqual([550, 370, false, true]);
});

// Whoever opens a pile is in the match again at once: by the key, the cross or a click beside it, whatever still moves.
it.each<[string, () => void]>([
  ['Escape', () => fireEvent.keyDown(window, { key: 'Escape' })],
  ['the cross', () => fireEvent.click(screen.getByLabelText('Close'))],
  ['a click beside it', () => fireEvent.pointerDown(document.querySelector('.t-shade')!)],
])('%s closes an open pile, and it can be opened again', async (_, close) => {
  moves(() => ({ onfinish: null, cancel() {} }));
  const Table = () => {
    const [open, setOpen] = useState(true);
    return <div className="t-table"><button type="button" onClick={() => setOpen(true)}>Pile</button>{open && <Sheet title="Your graveyard" onClose={() => setOpen(false)}><p>Two cards</p></Sheet>}</div>;
  };
  render(<Table />);
  await act(async () => close());
  expect(screen.queryByRole('dialog')).toBeNull();
  fireEvent.click(screen.getByText('Pile'));
  expect(screen.getByRole('dialog', { name: 'Your graveyard' })).toBeInTheDocument();
});

// A player, 2026-12-28: the plate of Conclave Mentor said what Mentor does, which the card does not have.
it('a word of the game in the name of a card is no word of the game', () => {
  const terms = { Mentor: 'When it attacks', Flying: 'Only fliers can block it' };
  expect(termsIn('When Conclave Mentor dies, a creature gains flying.', terms, 'Conclave Mentor')).toEqual(['Flying']);
  expect(termsIn('Conclave Mentor gains mentor.', terms, 'Conclave Mentor')).toEqual(['Mentor']);
});

// 27 December, the draft and every game: the server was started anew while a page was open. What was asked for in that second stayed a grey tile until the page was loaded anew.
it('a picture the server refused is asked for again, and is there once the server gives it', async () => {
  let refuses = true;
  Object.defineProperty(Image.prototype, 'decode', { configurable: true, value: () => (refuses ? Promise.reject(new Error('refused')) : Promise.resolve()) });
  try {
    render(<Painting art="card/draft/refused.png" width={190} alt="Mulldrifter" />);
    fireEvent.error(screen.getByAltText('Mulldrifter'));
    await act(() => vi.advanceTimersByTimeAsync(3000));
    expect(screen.queryByAltText('Mulldrifter')).toBeNull();
    refuses = false;
    await act(() => vi.advanceTimersByTimeAsync(20_000));
    expect(screen.queryByAltText('Mulldrifter')).not.toBeNull();
  } finally {
    delete (Image.prototype as Partial<HTMLImageElement>).decode;
  }
});

// 29 December 2026: a monster that came to the furthest row hung over it half behind the strip, without its head.
it('what comes down on the table hangs over its place whole, also right under the upper edge', () => {
  const top = (room: number) => { // of the thing, below the board's upper edge, where it hangs
    const hangs = goesDown(40, -300, 1.5, 0.6, undefined, { room, tall: 200 }).frames[1], [, y] = String(hangs.translate).split(' ').map(parseFloat);
    return room + y - ((Number(hangs.scale) - 1) * 200) / 2;
  };
  expect(top(10)).toBeGreaterThanOrEqual(0);
  expect(top(600)).toBeLessThan(600 - 50); // where there is room it is lifted as before
});

// 24 December: the others made way for the one that is read, and whoever went to one of them had another come up under the mouse. 29 December: the large one lay on its left neighbour's number.
it('beside the card that is read the one before it shows its number, and what one sees of a card is that card for the pointer', () => {
  const lies = [-200, -100, 0, 100, 200], card = 130, wide = 260, box = 700;
  for (const up of [1, 2, 3, 4]) {
    const { middle } = makesWay({ n: 5, up, wide, card, box, lies }), by = stepsAside({ up, wide, card, middle, lies, box }), edge = (i: number) => lies[i] - by[i] - card / 2, large = middle - wide / 2;
    const seen = (by: number) => large - (lies[up - 1] - by - card / 2);
    expect(seen(by[up - 1])).toBeGreaterThan(seen(0) + 20);
    by.forEach((far, i) => expect(far).toBeLessThanOrEqual(i ? 50 : card / 2)); // half the way to the next: the row does not slide off under the mouse
    for (let i = 0; i < up; i++) for (const x of [edge(i) + 2, (i + 1 < up ? edge(i + 1) : large) - 2]) expect(overRow(lies.map((at, k) => at - by[k]), card, x)).toBe(i);
  }
});
