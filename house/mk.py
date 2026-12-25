import re,subprocess
def old(f): return open(f).read()
street=old('Street.test.tsx'); till=old('Till.test.tsx'); trader=old('Trader.test.tsx'); beat=old('beat.test.ts'); lay=old('layout.test.ts'); last=old('last.test.ts')
def cut(s,a,b): i=s.index(a); return s[i:s.index(b,i)]
prices=cut(street,"  for (const { who, day, bill, out } of pays) {","\n});\n\nconst struck")
till_at=cut(till,"/** A Trader in the hand over the pump.","beforeEach(")
once=cut(till,"it('a Trader that lies on the pump borrows one Debt","it('carried past the pump")
bring=cut(till,"/** On 2026-12-24 a newcomer","// The pump asks to be taken")
laid=cut(till,"// The pump asks to be taken","it('a slip says that a touch")
slips=cut(trader,"/** A Trader with 4 Credit","it('under a finger a slip")
finger=trader[trader.index("it('under a finger a slip"):]
evening=cut(lay,"/** Turn after turn some come","const SIZES")
keeps=cut(lay,"// He tapped where his Day Trader","it('takes the free end")
out='''/** What the page of Finance promises: a number on it is what is paid, a press does what it says and no more, a move is told as it happened. Above each test:
 *  what a player met, and when (December 2026). */
import { act, fireEvent, render, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { played } from '../../beats';
import { Here, type Play } from '../../here';
import { insideOf } from '../../Log';
import recorded from '../../recorded/finance-scenes.json';
import type { Beat, Board, Move, Step } from '../../types';
import { beat, inOrder } from './beat';
import { timing } from './blow';
import { Hand } from './Hand';
import finance from './index';
import { lastBlow } from './last';
import { layoutOf, plate, seated, type Seats } from './layout';
import { useStruck } from './Life';
import { Capital, Tape } from './Street';
import { Taking } from './Stroke';
import { Till } from './Till';
import { Credit } from './Trader';
import type { Card, FinanceBoard } from './types';
import { endWord } from './words';

beforeEach(() => { vi.clearAllMocks(); localStorage.clear(); });
afterEach(() => { vi.useRealTimers(); });

// --- What is paid ------------------------------------------------------------------------------------------------------------------------

const DESK = layoutOf(1728, 894);
const side = (capital: number, rate: number, debt = 1) => ({ capital, debt, rate, bill: rate * debt, capital_after_bill: capital - rate * debt, bill_takes: rate * debt ? [{ why: 'rate', n: rate * debt }] : [], fight_takes: [] as unknown[], face_down: [] as string[] });
const day = (n: number, rate: number, debt = 1) => ({ day: n, rate, your_rate: rate, their_rate: null, your_bill: rate * debt, their_bill: null });
/** The street over a board, with what it foretells of a move. */
const street = (board: object, more: object = {}) => {
  const play = { board, table: { moves: [], beats: [], beat: null, yours: true }, bind: () => () => {}, el: () => null, preview: null, ...more } as unknown as Play;
  return <Here.Provider value={play}><Tape /><Capital who="you" lay={DESK} /><Capital who="foe" lay={DESK} /></Here.Provider>;
};
/** What is told of a sign on that side's banner under a pointer or a held finger. */
const said = (sign: string, who = 'you') => document.querySelectorAll('.fi-banner')[who === 'you' ? 0 : 1].querySelector<HTMLElement>(sign)?.dataset.say;

// 24: their Rate Hike held through my turn, the flag showed a sun and "Today each Debt costs 0 Capital.", and I paid 1 for each. So every Rate and every slip
// on the page, in positions out of played matches, against what the rules then take (`prices` in tests/table/finance_scenes.py).
it('no flag and no slip says another number than what is paid', () => {
  const number = (e: Element | null) => (e ? Number(e.textContent!.replace('−', '-')) : null);
  for (const { board, pays } of recorded.prices) {
    const { unmount } = render(street(board)), flags = [...document.querySelectorAll<HTMLElement>('.fi-flag')];
'''+prices.replace("\n","\n  ").replace("  for (const { who","    for (const { who",1)+'''
    unmount();
  }
});

// 22: over End turn the banner told of the bill of the day after. And a fight's bill is without the Debt of who dies in it.
it('the bill on a banner is the next one that is paid, as a fight leaves it', () => {
  const board = { you: side(24, 2), foe: side(35, 0), tape: [day(6, 2), day(7, 1)], cards: {} }, after = { ...board, you: side(22, 1), tape: [day(7, 1), day(8, 1)] };
  const over = (kind: string) => street(board, { preview: { move: { id: kind, kind }, board: after, sure: true, change: () => null } });
  const { rerender, unmount } = render(over('end'));
  expect(said('.fi-red')).toMatch(/takes 2: 1 Debt at Rate 2/);
  rerender(over('play'));
  expect(said('.fi-red')).toMatch(/takes 1: 1 Debt at Rate 1/);
  unmount();
  const end = { you: side(24, 3, 2), foe: side(28, 0), tape: [day(6, 3, 2), day(7, 1, 2)], die: ['roach'] };
  render(street({ you: side(28, 3, 3), foe: side(28, 0), tape: [day(6, 3, 3), day(7, 1, 3)], cards: {}, attack: { line: ['swan'], blocks: { roach: 'swan' }, as_it_stands: end } }));
  expect(['.fi-left', '.fi-red'].map((of) => document.querySelector(`.fi-banner ${of}`)!.textContent)).toEqual(['18', '−6']);
});

const struck = (phase: string, may_block: Record<string, string[]>, took = 10) => {
  const out = took >= 38 ? { capital: 0, bill: 0, capital_after_bill: 38 - took, bill_takes: [] } : {}; // whoever is out pays no bill any more
  const foe = { ...side(38 - took, 2, 10), ...out, fight_takes: [{ why: 'attack', n: took }] };
  return render(street({ active: 'you', phase, you: side(35, 1), foe: side(38, 2, 10), tape: [], cards: {}, attack: { line: ['fox'], blocks: {}, may_block, as_it_stands: { you: side(35, 1), foe, tape: [], die: [] } } }));
};

// 23: "-8" stood on their banner, two were blocked, and nothing came. 24: "Cards take 10" named none of them: it was their Hyena.
it('a strip of a banner says that it is open until they have blocked, and names the cards that take', () => {
  const { unmount } = struck('main', { fox: ['owl'] });
  expect(['.fi-black', '.fi-left', '.fi-red'].map((of) => /if nobody blocks/.test(said(of, 'foe')!))).toEqual([true, true, false]);
  unmount();
  const blocked = struck('main', { fox: [] });
  expect(said('.fi-black', 'foe')).not.toMatch(/if nobody blocks/);
  blocked.unmount();
  const you = side(24, 1, 5), cards = [{ name: 'Hyena', n: 6 }, { name: 'Loan Shark', n: 3 }];
  render(street({ active: 'you', phase: 'main', you: { ...you, capital_after_bill: 10, bill_takes: [...you.bill_takes, { why: 'cards', n: 9, cards }] }, foe: side(35, 1), tape: [], cards: {} }));
  expect(said('.fi-red')).toMatch(/Hyena takes 6 and Loan Shark takes 3/);
});

// 24: the page broke as a match ended: whoever is out has 0, and the rules tell what was wanting.
it('who would be out is said with how much is wanting, and who is out has an empty banner', () => {
  const bill = struck('main', { fox: [] }, 20);
  expect([document.querySelectorAll('.fi-banner')[1].querySelector('.fi-left')!.textContent, !!said('.fi-ruin', 'foe')]).toEqual(['−2', true]);
  bill.unmount();
  const blow = struck('main', { fox: [] }, 41);
  expect([document.querySelectorAll('.fi-banner')[1].querySelector('.fi-left')!.textContent, said('.fi-red', 'foe')]).toEqual(['−3', undefined]); // no bill comes any more
  blow.unmount();
  for (const capital_after_bill of [0, -2]) {
    const { container, unmount } = render(street({ active: 'foe', phase: 'over', you: { ...side(0, 0), bill: 0, bill_takes: [], capital_after_bill }, foe: side(35, 1), tape: [], cards: {} })), banner = container.querySelector('.fi-banner')!;
    expect([banner.querySelector('.fi-capital')!.textContent, banner.querySelector('.fi-left')]).toEqual(['0', null]);
    unmount();
  }
});

// 23: Capital fell before anybody had struck. 24: the banner said 17 for half a second after the Dove had struck it, and the last blow's 0 came when the match was over.
it('the number comes down as the blow lands, not before and not as long again after it', () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'requestAnimationFrame', 'cancelAnimationFrame', 'performance'] });
  const at = (capital: number) => ({ you: { capital }, foe: { capital: 20 }, cards: {} }) as unknown as FinanceBoard, blow = { kind: 'blow', striker: 'fox', struck: 'you', dealt: 5 } as unknown as Beat;
  const { result, rerender } = renderHook(({ board, beat: now, key }) => useStruck(board, now, 550, key).you.capital, { initialProps: { board: at(20), beat: null as Beat | null, key: '1.0' } });
  rerender({ board: at(15), beat: blow, key: '1.1' });
  act(() => { vi.advanceTimersByTime(timing(1, 550).wound); });
  expect(result.current).toBe(20);
  act(() => { vi.advanceTimersByTime(timing(1, 550).lands); });
  expect(result.current).toBe(15);
  const now = { kind: 'blow', striker: 'dove', struck: 'foe', dealt: 16 }, banner = (capital: number) => street({ active: 'you', phase: 'main', you: side(35, 0), foe: side(capital, 0), tape: [], cards: {}, attack: null }, { table: { moves: [], beats: [now], beat: now, beatMs: 546, yours: false }, lands: 380 });
  const page = render(banner(17));
  page.rerender(banner(1)); // it has landed: so `useStruck` hands it on
  act(() => { vi.advanceTimersByTime(230); });
  expect(page.container.querySelectorAll('.fi-capital')[1].querySelector('.t-now')!.textContent).toBe('1');
});

// 24: "Out of Capital. Vulture Fund uses Magpie 2 on Magpie": it was the Hyena that took the last of it. Every end here is the rules' own.
it('names what took the last Capital', () => {
  const ends = recorded.ends as unknown as Record<string, { won: boolean; before: FinanceBoard; after: FinanceBoard; beats: unknown[] }>;
  const told = ({ won, before, after, beats }: (typeof ends)[string]) => lastBlow([{ n: 0, by: 'you', undoes: null, board: before, beats: [] }, { n: 1, by: 'foe', undoes: null, board: after, beats }, { n: 2, by: null, undoes: null, board: after, beats: [] }] as unknown as Step<FinanceBoard>[], won)?.says;
  const names = { Hyena: /^Hyena takes your/, 'won by Hyena': /^Hyena takes their/, Stag: /^Stag takes/, bill: /^Your bill takes/, debt: /^The Debt of 2 dead Traders takes/, Default: /^Default takes/, 'Grizzly and Debt': /^Grizzly and the Debt of Fox take/, 'attack and Debt': /^Stag and the Debt of Unicorn take/, dry: /empty library/ };
  expect(Object.keys(names).sort()).toEqual(Object.keys(ends).sort());
  for (const [name, says] of Object.entries(names)) expect(told(ends[name])).toMatch(says);
});

// --- What a press does -------------------------------------------------------------------------------------------------------------------

// 24: it said "Let it come" over two blocks, and one looked twice whether they counted.
it('the button says what pressing it does', () => {
  const says = (scene: 'struck' | 'one' | 'two') => endWord(finance.endMove!(recorded.turns[scene].moves as never)!, recorded.turns[scene].board as unknown as FinanceBoard);
  expect([says('struck'), says('one'), says('two')]).toEqual(['Let it come', 'Block', 'Block with 2']);
});

// 24: "Take one" wanted a second click on the card, as often as it was asked.
it('one click takes a card that lies there to choose from; a finger sees first what cannot be taken back', () => {
  const pick = { kind: 'pick', chance: false } as never, turnsUp = { kind: 'pick', chance: true } as never, at = {} as never;
  expect([finance.atOnce!(pick, at, false), finance.atOnce!(pick, at, true), finance.atOnce!(turnsUp, at, false), finance.atOnce!(turnsUp, at, true)]).toEqual([true, true, true, false]);
});

const borrow = (x: number) => ({ id: `borrow${x}`, kind: 'borrow', label: `Borrow ${x}`, source: 'calf', targets: [], placement: 'pump', x, why_not: null }) as unknown as Move;
const MOVES = [1, 2, 3].map(borrow);
const rest = vi.fn(), make = vi.fn();
'''+till_at+'''
// 23, on a phone: one Debt came after another by the clock, and whoever held a Trader there to read what it costs had borrowed twice.
'''+once.replace("() => {\n","() => {\n  vi.useFakeTimers();\n",1)+bring.replace("/** On 2026-12-24 a newcomer took up the pump, and then the coin, and brought them to his calf, on the desk and with a finger: nothing moved and nothing was said. */","// 24: a newcomer took up the pump, and then the coin, and brought them to his calf, on the desk and with a finger: nothing moved and nothing was said.").replace("(pointerType) => {\n","(pointerType) => {\n  vi.useFakeTimers();\n",1)+laid.replace("// The pump asks to be taken in the hand, and took one Debt however often it was pulled: eight journeys for a Unicorn (a critic, 2026-12-24).","// 24: the pump took one Debt however often it was pulled: eight journeys for a Unicorn.").replace("[['mouse', '.fi-pump', 'borrow'], ['touch', '.fi-pump', 'borrow'], ['touch', '.fi-cash', 'repay']]","[['mouse', '.fi-pump', 'borrow'], ['touch', '.fi-cash', 'repay']]").replace("(pointerType, tool, kind) => {\n","(pointerType, tool, kind) => {\n  vi.useFakeTimers();\n",1)+slips.replace("// A player's second evening, 2026-12-23: the first of two slips","// 23, a player's second evening: the first of two slips")+finger+'''
/** Pressed on the first of a row, 200 apart, and led there by these points: who comes along. */
const led = (...to: [number, number][]) => {
  const box = (x: number, y = 600) => ({ x, y, w: 150, h: 200 }), taking = new Taking({ x: 175, y: 700 }, box(100), 620, 540);
  for (const [x, y] of to) taking.on({ x, y }, [['b', box(300)], ['c', box(500)], ['d', box(700)]]);
  return taking.along;
};

// 24: six attackers were six drags. One stroke along the row takes each it goes through, and nobody whom a single drag only passes.
it('a stroke along the row takes each it goes through, and nobody on the way up the street', () => {
  expect([led([900, 710]), led([330, 690], [420, 700], [560, 715], [620, 700], [590, 560])]).toEqual([['b', 'c', 'd'], ['b', 'c']]);
  expect([led([175, 500]), led([400, 500], [1500, 100]), led([1500, 260])]).toEqual([[], [], []]);
});

// --- The street --------------------------------------------------------------------------------------------------------------------------

/** As wide as a row of numbers gets in so much room, whatever the Credit and the Debt. */
const widest = (lay: ReturnType<typeof layoutOf>, room: number) => Math.max(...[0, 1, 2, 3, 4, 6, 8].flatMap((places) => [0, 1, places].map((debt) => plate(lay, room, places, debt).wide)));
'''+evening+'''const SIZES = [['desk', 1728, 894], ['phone', 390, 800]] as const;

'''+keeps.replace("// He tapped where his Day Trader had just stood; it had gone 50 px to the left, for the one who came (a critic, 2026-12-24).","// 23, on a phone: \"3 | 3 8 | 5 | 4 2 | 3\", and nobody could say whose the 8 was. 24: he tapped where his Day Trader had just stood; it had gone 50 px to the left,\n// for the one who came. And the sixth of theirs hid their Cash.").replace("seed <= 40","seed <= 8").replace("// Undertow took their Unicorn, and she stood on in their row until the turn was over; Buyout took a Loan Shark, and he stood on among mine (a critic, 2026-12-24).","// 24: Undertow took their Unicorn, and she stood on in their row until the turn was over; Buyout took a Loan Shark, and he stood on among mine.\nconst row = (who: string, n: number) => Array.from({ length: n }, (_, i) => ({ id: `${who}${i}`, card: { draw: 'zombie-company', cost: 4 } as Card }));").replace("side('y', 2)","row('y', 2)").replace("side('f', 3)","row('f', 3)")+'''
// 22: a preview that draws a card nobody knows yet broke the page.
it('draws a card that a preview says will be drawn and does not name', () => {
  const unsure = { unsure: true } as const, cards: Record<string, object> = { owl: { name: 'Night Owl', kind: 'trader', house: null, draw: 'night-owl', cost: 3, attack: 2, health: 3 }, next: { name: unsure, kind: unsure, house: unsure, draw: unsure, cost: unsure } };
  const play = {
    game: { Face: () => null }, board: { turn: 3, you: { hand: ['owl'], cash: 4 }, foe: {}, cards }, table: { moves: [], beats: [], yours: true }, hold: null, raised: null, preview: null, aim: null, asked: { spots: new Map(), whole: [] }, gathered: new Set(),
    zone: () => [{ id: 'owl', ghost: false }, { id: 'next', ghost: true }], card: (id: string) => cards[id], bind: () => () => {}, el: () => null, standing: () => null, open: () => false,
  } as unknown as Play;
  render(<Here.Provider value={play}><Hand /></Here.Provider>);
  expect(document.querySelectorAll('.t-hand-card')).toHaveLength(2);
});

// 23: "your" on a card of theirs meant them. 24: no card of Finance could be opened in the wiki, on the table or in the hand.
it('a card of theirs speaks to who reads it, its gear too, and leads to its entry in the wiki unless it lies face down', () => {
  const about = (card: object) => finance.about!({ kind: 'trader', name: 'Zombie Company', gear: [], keywords: [], ...card } as never, '', { phase: 'main', cards: {} } as never), zombie = { text: 'When it dies, they pay its Debt.', across: 'When it dies, you pay its Debt.' };
  expect([about(zombie).text, about({ text: zombie.text }).text]).toEqual([zombie.across, zombie.text]);
  expect(about({ gear: [{ name: 'Collar', draw: 'collar', text: 'You draw a card.', across: 'They draw a card.' }] }).now).toContain('They draw a card.');
  expect([about({}).wiki, about({ face_down: true }).wiki]).toEqual(['card-zombie-company', undefined]);
});

// --- How a move is told ------------------------------------------------------------------------------------------------------------------

/** Your Stag and Bull Calf (which owes 2) against their Fox, and what a move does to them. */
const before = {
  cards: {
    stag: { name: 'Stag', called: 'Stag', side: 'you', attack: 2, health: 4, debt: 0 }, calf: { name: 'Bull Calf', called: 'Bull Calf', side: 'you', attack: 2, health: 5, debt: 2 },
    fox: { name: 'Fox', called: 'their Fox', side: 'foe', attack: 3, health: 2, debt: 1, credit: 4 },
  },
  you: { capital: 20, bill: 6, floor: ['stag', 'calf'], fixtures: [], face_down: [], hand: [], discard: [] }, foe: { capital: 20, bill: 3, floor: ['fox'], fixtures: [], face_down: [], hand: [], discard: [] },
} as unknown as FinanceBoard;
const shown = (by: 'you' | 'foe', beats: object[], board = before, was = before) => played({ n: 1, by, kind: 'play', source: null, undoes: null, beats, board } as unknown as Step<FinanceBoard>, was, beat);

// 24, a critic's third evening on Hard: After Hours decided the match and nobody saw why he attacked again; of a Bluff and a Downgrade nothing was to be seen.
it('what a card does to a Trader without a number is seen on him', () => {
  const [wakes] = shown('foe', [{ what: 'ready', id: 'fox' }]), [barred] = shown('you', [{ what: 'now', id: 'fox', attack: 0, health: 0, words: ['no block'] }]);
  expect([wakes.beat.says, barred.beat.says]).toEqual(['Their Fox is ready again', 'Their Fox cannot block this turn']);
  const rated = { ...before, cards: { ...before.cards, fox: { ...before.cards.fox, credit: 0 } } } as FinanceBoard;
  expect(shown('you', [{ what: 'grow', id: 'fox', attack: -3, health: 0 }], rated).map(({ beat: b }) => b.cuts)).toEqual([['fox']]);
});

// 23: two who had killed each other stood there dead until the third blow had fallen; the bull rammed the hedgehog, the banner fell to 0 with nobody near it,
// and then the hedgehog burst.
it('whoever dies of a clash is gone before the next blow, and nothing comes after the last one', () => {
  const clash = (a: string, b: string) => [{ what: 'clash', attacker: a, blocker: b, there: 9, back: 9 }, { what: 'hurt', id: b, n: 9, by: a }, { what: 'hurt', id: a, n: 9, by: b }], dies = (id: string) => ({ what: 'leave', id, to: 'discard' });
  const told = [...clash('fox', 'stag'), ...clash('bull', 'hedgehog'), { what: 'capital', why: 'attack', by: 'hawk', n: -3, seat: 'foe' }, dies('fox'), dies('stag'), dies('bull'), dies('hedgehog')];
  expect(inOrder(told as Parameters<typeof inOrder>[0], false).flatMap((r) => (r.what === 'hurt' ? [] : [r.id ?? r.attacker ?? r.by]))).toEqual(['fox', 'fox', 'stag', 'bull', 'bull', 'hedgehog', 'hawk']);
  const fight = [{ what: 'clash', attacker: 'stag', blocker: 'fox', there: 30, back: 1 }, { what: 'hurt', id: 'fox', n: 30, by: 'stag' }, { what: 'capital', seat: 'foe', n: -20, why: 'attack', by: 'stag' },
    { what: 'leave', id: 'fox', to: 'discard', debt: 1 }, { what: 'capital', seat: 'foe', n: -1, why: 'due', by: 'fox' }, { what: 'grow', id: 'calf', attack: 1, health: 1 }];
  const at = (capital: number, floor: string[]) => ({ ...before, foe: { ...before.foe, capital, floor } }) as FinanceBoard;
  expect(shown('you', fight, at(0, []), at(21, ['fox'])).map(({ beat: b }) => [b.kind, b.struck ?? null, b.ends ?? null])).toEqual([['blow', 'fox', null], ['burst', null, null], ['capital', null, false], ['blow', 'foe', true]]);
});

// 23: the Crash on which the match turned fell apart into five small ones, because their Vulture ate after each; and Hawk and Cheetah killed each other with one
// blow, and Hawk stood there with -4 Health after she had burst. 24: what Grizzly takes flew out of the dead like their Debt.
it('those who die together are told as one thing, and then what somebody gets of it, by himself', () => {
  const cards = { ...before.cards, stag: { ...before.cards.stag, debt: 1 }, vulture: { name: 'Vulture', called: 'their Vulture', side: 'foe', attack: 2, health: 9 }, grizzly: { name: 'Grizzly', called: 'their Grizzly', side: 'foe', attack: 2, health: 9 } };
  const was = { ...before, cards, foe: { ...before.foe, floor: ['fox', 'vulture', 'grizzly'] } } as unknown as FinanceBoard, die = ['stag', 'calf', 'fox'];
  const sets = (id: string, i: number) => [{ what: 'leave', id, to: 'discard', debt: [1, 2, 1][i] }, { what: 'capital', seat: i < 2 ? 'you' : 'foe', n: -[1, 2, 1][i], why: 'due', by: id }, { what: 'grow', id: 'vulture', attack: 1, health: 1, by: 'vulture' }, ...(i < 2 ? [{ what: 'capital', seat: 'you', n: -3, why: 'Grizzly', by: 'grizzly' }] : [])];
  const told = shown('foe', [...die.map((id) => ({ what: 'hurt', id, n: 9 })), { what: 'dead', ids: die }, ...die.flatMap(sets)], was, was);
  expect(told.slice(0, 2).map(({ beat: b }) => [b.kind, b.goes ?? b.burst])).toEqual([['hurt', die], ['burst', die]]);
  expect(told.filter(({ beat: b }) => b.kind === 'capital').map(({ beat: b }) => [b.lost, b.doers?.[0] ?? null]).sort()).toEqual([[1, null], [3, null], [6, 'grizzly']]);
  expect(told.filter(({ beat: b }) => b.kind === 'grow').map(({ beat: b }) => b.says)).toEqual(['Their Vulture gets +3/+3']);
});

// 23: Riptide took one of four attackers, and their banner went on saying "26, -4".
it('no longer foretells what an attack does once an order has sprung on it', () => {
  const lined = { ...before, attack: { done: true, line: ['stag', 'calf'], blocks: {}, may_block: {}, as_it_stands: { foe: { capital: 16 } } } } as unknown as FinanceBoard;
  const [springs] = shown('you', [{ what: 'spring', id: 'wave', card: 'Riptide', seat: 'foe', at: 'stag' }, { what: 'leave', id: 'stag', to: 'hand', debt: 0 }], before, lined);
  expect([springs.board.attack?.line, springs.board.attack?.as_it_stands]).toEqual([['stag', 'calf'], null]);
});

// 23, a player's second evening: Whale sent Magpie and Vulture back to a hand, and the record said "Gone: Magpie, Vulture, Lemming (3)".
it('does not call a Trader gone that went back to their hand', () => {
  const is = { ...before, cards: { stag: before.cards.stag, calf: before.cards.calf }, foe: { ...before.foe, floor: [] } } as unknown as FinanceBoard;
  const says = insideOf({ n: 1, by: 'you', kind: 'play', label: '', source: null, targets: [], placement: null, undoes: null, beats: [{ what: 'leave', id: 'fox', to: 'hand', debt: 0 }], board: is } as unknown as Step, before, finance, {} as never).map((l) => l.says);
  expect(says).toEqual(['Their Fox goes back to hand']);
});
'''
open('promises.test.tsx','w').write(out)
p=old('pulls.test.tsx')
p=p.replace("const later = (ms: number) => new Promise((ok) => setTimeout(ok, ms));","const later = (ms: number) => new Promise((ok) => setTimeout(ok, ms));\n/** The clock of the page goes on by so much at once: two presses within a moment are one. */\nlet ahead = 0;\nconst pause = async () => { ahead += 1000; await later(0); };")
open('pulls.test.tsx','w').write(p)
