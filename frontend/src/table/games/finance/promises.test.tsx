/** What the page of Finance promises: a number on it is what is paid, a press does what it says and no more, a move is told as it happened. Above each test:
 *  what a player met, and when (December 2026). */
import { act, fireEvent, render, renderHook } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { played } from '../../beats';
import { Here, type Play } from '../../here';
import { insideOf } from '../../Log';
import recorded from '../../recorded/finance-scenes.json';
import type { Beat, Move, Step } from '../../types';
import { beat, inOrder } from './beat';
import { landsIn, timing } from './blow';
import { Face } from './Face';
import { Hand, Kept, freshMs, useFirstHand, useKept } from './Hand';
import finance from './index';
import { lastBlow } from './last';
import { layoutOf, plate, seated, type Seats } from './layout';
import { Ending, useStruck } from './Life';
import { Capital, Tape } from './Street';
import { Taking } from './Stroke';
import { Till } from './Till';
import { Credit } from './Trader';
import type { Card, FinanceBoard } from './types';
import { bellMove, endWord } from './words';

declare const process: { getBuiltinModule(name: 'fs'): { readFileSync(path: string, coding: 'utf8'): string } };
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
    for (const { who, day, bill, out } of pays) {
      const i = board.tape.findIndex((d) => d.day === day), flag = flags[i], rate = number(flag.querySelector('.fi-flag-cloth b'))!, printed = board.tape[i].rate;
      const slip = flag.querySelector<HTMLElement>(`.fi-pays[data-who=${who}]`), own = number(slip?.querySelector('em') ?? null) ?? rate, owes = board[who as 'you' | 'foe'].debt;
      expect(number(flag.querySelector('.fi-flag-cloth s'))).toBe(printed === rate ? null : printed);
      if (!i && who !== board.active) continue; // what they pay later today hangs from their banner, with its Rate
      const debt = own ? bill / own : owes; // Compound Interest may have added to it by then
      expect([who, day, Number.isInteger(debt) && debt >= owes, own * debt]).toEqual([who, day, true, bill]);
      if (!i) expect(flag.dataset.say).toMatch(new RegExp(`^Today each Debt costs .*${rate}`));
      if (i) expect([who, day, Math.abs(number(slip?.querySelector('.fi-slip') ?? null) ?? 0), !!slip?.querySelector('.fi-doom')]).toEqual([who, day, bill, out && bill > 0]);
      if (i && bill) expect(slip!.dataset.say).toMatch(new RegExp(`^${who === 'you' ? 'You' : 'They'} pay ${bill} .*: ${debt} Debt${debt === owes ? '' : ' by then'} at Rate ${own}\\.`));
    }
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

const struck = (phase: string, may_block: Record<string, string[]>, took = 10, face_down: string[] = []) => {
  const out = took >= 38 ? { capital: 0, bill: 0, capital_after_bill: 38 - took, bill_takes: [] } : {}; // whoever is out pays no bill any more
  const foe = { ...side(38 - took, 2, 10), ...out, fight_takes: [{ why: 'attack', n: took }] };
  return render(street({ active: 'you', phase, you: side(35, 1), foe: { ...side(38, 2, 10), face_down }, tape: [], cards: {}, attack: { line: ['fox'], blocks: {}, may_block, as_it_stands: { you: side(35, 1), foe, tape: [], die: [] } } }));
};

// 23: "-8" stood on their banner, two were blocked, and nothing came. 24: "Cards take 10" named none of them: it was their Hyena.
it('a strip of a banner says that it is open until they have blocked, and names the cards that take', () => {
  const { unmount } = struck('main', { fox: ['owl'] });
  expect(['.fi-black', '.fi-left', '.fi-red'].map((of) => /if nobody blocks/.test(said(of, 'foe')!))).toEqual([true, true, false]);
  unmount();
  const blocked = struck('main', { fox: [] });
  expect(said('.fi-black', 'foe')).not.toMatch(/if nobody blocks/);
  blocked.unmount();
  const lies = struck('main', { fox: [] }, 10, ['wave']); // an order of theirs may still spring on it
  expect(said('.fi-black', 'foe')).toMatch(/if nobody blocks/);
  lies.unmount();
  const you = side(24, 1, 5), cards = [{ name: 'Hyena', n: 6 }, { name: 'Loan Shark', n: 3 }];
  render(street({ active: 'you', phase: 'main', you: { ...you, capital_after_bill: 10, bill_takes: [...you.bill_takes, { why: 'cards', n: 9, cards }] }, foe: side(35, 1), tape: [], cards: {} }));
  expect(said('.fi-red')).toMatch(/Hyena takes 6 and Loan Shark takes 3/);
});

// 29 (2026-12-29): 29 on their banner, an attack of 9, and 21 under it, which "does not add up": their Landlord brings them 3 and their own bill takes 2. The 1 was told
// nowhere, and the sentence of the 30 that stood there without the attack ended in "after .".
it('what stands on a banner adds up, also where cards give more than the bill takes', () => {
  const parts = { bill_takes: [{ why: 'rate', n: 2 }, { why: 'cards', n: -3, cards: [{ name: 'Landlord', n: -3 }] }] }, rich = (capital: number) => ({ ...side(capital, 2), ...parts, capital_after_bill: capital + 1 });
  const adds = () => { const at = (of: string) => Number(document.querySelectorAll('.fi-banner')[1].querySelector(of)?.textContent?.replace('−', '-') ?? 0); return [at('.fi-capital') + at('.fi-black') + at('.fi-red') + at('.fi-more'), at('.fi-left'), at('.fi-more')]; };
  const still = render(street({ active: 'you', phase: 'main', you: side(35, 1), foe: rich(29), tape: [], cards: {} }));
  expect([adds(), said('.fi-left', 'foe')]).toEqual([[30, 30, 1], 'They have 30 once they have gained 1.']);
  expect(said('.fi-more', 'foe')).toBe('They gain 1 more than they pay. Their next bill takes 2: 1 Debt at Rate 2. Landlord gives 3.');
  still.unmount();
  render(street({ active: 'you', phase: 'main', you: side(35, 1), foe: rich(29), tape: [], cards: {}, attack: { line: ['wolf'], blocks: {}, may_block: { wolf: ['snail'] }, as_it_stands: { you: side(35, 1), foe: { ...rich(20), fight_takes: [{ why: 'attack', n: 9 }] }, tape: [], die: [] } } }));
  expect([adds(), said('.fi-left', 'foe')]).toEqual([[21, 21, 1], 'They have 21 left after the attack and what they gain, if nobody blocks.']);
});

// 29 (2026-12-29): "Look back" at a move before the end, and their banner was gone: it had fallen, and lay where it fell. Whoever looks back sees the street as it stood then.
it('who looks back after the end finds the banner and the Traders where they were', () => {
  const lie = new Set<string>(), animate = vi.fn(function fall(this: HTMLElement, _: Keyframe[], timing: KeyframeAnimationOptions) {
    const name = this.className;
    if (timing.fill === 'forwards' || timing.fill === 'both') lie.add(name);
    return { cancel: () => lie.delete(name) } as unknown as Animation;
  });
  Object.assign(HTMLElement.prototype, { animate });
  try {
    const street = (over: boolean) => <div className="fi"><div className="fi-banner" data-who="foe" /><div className="fi-trader" data-who="foe"><i className="fi-row" /></div>{over && <Ending won was={false} outAt={0} fell={() => {}} />}</div>;
    const { rerender } = render(street(true));
    expect([...lie].sort()).toEqual(['fi-banner', 'fi-row', 'fi-trader']);
    rerender(street(false));
    expect([...lie]).toEqual([]);
  } finally { delete (HTMLElement.prototype as Partial<HTMLElement>).animate; }
});

// 29 (2026-12-29, two who saw it for the first time): five attackers took 18, and while my Capital fell 34, 29, 25, 21 the foot of my banner said +5, +9, +13: what was foreseen of the
// whole attack stayed, and was held against what I had left. While blows fall a banner says what is.
it('while the blows of an attack fall no banner says what was foreseen of it', () => {
  const attack = { line: ['a', 'b'], blocks: {}, may_block: {}, as_it_stands: { you: { ...side(16, 0), fight_takes: [{ why: 'attack', n: 18 }] }, foe: side(35, 1), tape: [], die: ['a'] } };
  const seen = (capital: number, beat: Beat | null) => {
    const { unmount } = render(street({ active: 'foe', phase: 'block', you: side(capital, 0), foe: side(35, 1), tape: [], cards: {}, attack }, { table: { moves: [], beats: [], beat, yours: !beat } }));
    const all = [...document.querySelectorAll('.fi-banner')[0].querySelectorAll('.fi-capital, .fi-left, .fi-black, .fi-red, .fi-more, .fi-ruin')].map((e) => e.textContent);
    unmount();
    return all;
  };
  expect(seen(34, null)).toEqual(['34', '16', '\u221218']);
  for (const left of [29, 25, 21]) expect(seen(left, { kind: 'blow', struck: 'you', striker: 'a', dealt: 5 } as unknown as Beat)).toEqual([String(left)]);
});

// 29 (2026-12-29): after "Swap 2" the two new cards lay large in the middle of the row, over two that had been kept, and once more at its end.
it('a card that comes for one given back lies in its gap, each card once, and the hand is held out before it goes down', () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
  const at = (phase: string, hand: string[]) => ({ phase, you: { hand } }) as unknown as FinanceBoard;
  const { result, rerender } = renderHook(({ board }) => useFirstHand(board, false), { initialProps: { board: at('deal', ['a', 'b', 'c', 'd']) } });
  expect(result.current).toEqual(['a', 'b', 'c', 'd']);
  rerender({ board: at('main', ['b', 'd', 'x', 'y', 'drawn']) });
  expect(result.current).toEqual(['x', 'b', 'y', 'd']);
  act(() => { vi.advanceTimersByTime(1000); });
  expect(result.current).toEqual(['x', 'b', 'y', 'd']);
  act(() => { vi.advanceTimersByTime(freshMs(2)); });
  expect(result.current).toBeNull();
});

// 29 (2026-12-29, the third look): after "Keep all" the large cards were gone in one picture, the small ones came up in a heap, and then jumped into the street and fell in a second time:
// two things brought them in, the frame and the game. And "Your turn" and the first card of the turn came through them.
it('the hand that is kept goes down once, brought in by the game alone, and the turn waits for it', () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance', 'requestAnimationFrame', 'cancelAnimationFrame'] });
  const { result, rerender } = renderHook(({ cards }: { cards: string[] | null }) => useKept(cards, false), { initialProps: { cards: ['a', 'b'] as string[] | null } });
  expect(result.current).toBeNull();
  rerender({ cards: null });
  expect(result.current).toEqual(['a', 'b']);
  act(() => { vi.advanceTimersByTime(3000); });
  expect(result.current).toBeNull();
  const at = (phase: string) => ({ phase, you: { hand: ['a', 'b'], floor: [], capital: 40 }, foe: { floor: [], capital: 40 }, cards: {} }) as unknown as FinanceBoard;
  expect(finance.leaves!({ by: 'foe', kind: 'keep', board: at('main'), source: null } as unknown as Step<FinanceBoard>, at('deal'))).toBeGreaterThan(0.3);
  const toy = Object.assign(document.createElement('div'), { animate: vi.fn(() => ({ cancel: () => {} })) });
  render(<Here.Provider value={{ board: { you: { hand: ['a'] }, cards: { a: { name: 'Stag', draw: 'stag' } } }, table: { moves: [] }, el: (key: string) => (key === 'thing:a' ? toy : undefined), bind: () => () => {} } as unknown as Play}><Kept cards={['a']} /></Here.Provider>);
  expect(toy.dataset.ownWay).toBe('');
});

// 24: the page broke as a match ended: whoever is out has 0, and the rules tell what was wanting.
it('who would be out is said with how much is wanting, and who is out has an empty banner', () => {
  const bill = struck('main', { fox: [] }, 20);
  expect([document.querySelectorAll('.fi-banner')[1].querySelector('.fi-left')!.textContent, said('.fi-left', 'foe'), said('.fi-ruin', 'foe')]).toEqual(['0', expect.stringMatching(/ 2 more than /), expect.stringMatching(/^They /)]);
  bill.unmount();
  const blow = struck('main', { fox: [] }, 41);
  expect([document.querySelectorAll('.fi-banner')[1].querySelector('.fi-left')!.textContent, said('.fi-left', 'foe'), said('.fi-red', 'foe')]).toEqual(['0', expect.stringMatching(/ 3 more than /), undefined]); // no bill comes any more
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
// 29 (2026-12-29, the third look): lost to a card or a bill, the banner read 0 in the dark before anything had struck it, and the slam fell on an empty place.
it('the last Capital goes as the last loss falls, also where nobody strikes', () => {
  const wait = (more: object) => landsIn({ kind: 'capital', lost: 7, ...more } as unknown as Beat, 700);
  expect([wait({ ends: true }), wait({ ends: true, kind: 'bill' })].every((ms) => ms !== null && ms > 400 && ms < 700)).toBe(true);
  expect(wait({ ends: false })).toBeNull();
});

it('names what took the last Capital', () => {
  const ends = recorded.ends as unknown as Record<string, { won: boolean; before: FinanceBoard; after: FinanceBoard; beats: unknown[] }>;
  const told = ({ won, before, after, beats }: (typeof ends)[string]) => lastBlow([{ n: 0, by: 'you', undoes: null, board: before, beats: [] }, { n: 1, by: 'foe', undoes: null, board: after, beats }, { n: 2, by: null, undoes: null, board: after, beats: [] }] as unknown as Step<FinanceBoard>[], won)?.says;
  const names = { Hyena: /^Hyena takes your/, 'won by Hyena': /^Hyena takes their/, Stag: /^Stag (hits (you|them) for \d+ and )?takes (your|their) last \d+ Capital\.$/, bill: /^Your bill takes/, debt: /^\w+ destroys 2 Traders, and their Debt takes (\d+: )?your last/, Default: /^Default takes/, 'Grizzly and Debt': /^Grizzly and the Debt of Fox take/, 'attack and Debt': /^Stag and the Debt of Unicorn take/, dry: /empty library/ };
  expect(Object.keys(names).sort()).toEqual(Object.keys(ends).sort());
  for (const [name, says] of Object.entries(names)) expect(told(ends[name])).toMatch(says);
});

// --- What a press does -------------------------------------------------------------------------------------------------------------------

// 24: it said "Let it come" over two blocks, and one looked twice whether they counted.
it('the button says what pressing it does', () => {
  const says = (scene: 'struck' | 'one' | 'two' | 'lined' | 'ready') => endWord(finance.endMove!(recorded.turns[scene].moves as never)!, recorded.turns[scene].board as unknown as FinanceBoard);
  expect([says('struck'), says('one'), says('two'), says('lined'), says('ready')]).toEqual(['Let it come', 'Block', 'Block with 2', 'Attack', 'End turn']);
});

// 22: it shrank for as long as a card one had played was shown, and a press where it had stood fell beside it.
it('the button stays to be pressed while your own move is shown, and not while theirs is', () => {
  const end = { id: 'end', kind: 'end', why_not: null };
  const at = (by: 'you' | 'foe', lookingBack = false) => bellMove({ yours: false, moves: [], page: { turn: 'you', moves: [end] }, steps: [{ n: 0, by: null }, { n: 1, by }], step: { n: 0 }, lookingBack } as unknown as Parameters<typeof bellMove>[0]);
  expect([at('you'), at('foe'), at('you', true)]).toEqual([end, undefined, undefined]);
});

// 24: "Take one" wanted a second click on the card, as often as it was asked.
it('one click takes a card that lies there to choose from; a finger sees first what cannot be taken back', () => {
  const pick = { kind: 'pick', chance: false } as never, turnsUp = { kind: 'pick', chance: true } as never, at = {} as never;
  expect([finance.atOnce!(pick, at, false), finance.atOnce!(pick, at, true), finance.atOnce!(turnsUp, at, false), finance.atOnce!(turnsUp, at, true)]).toEqual([true, true, true, false]);
});

const borrow = (x: number) => ({ id: `borrow${x}`, kind: 'borrow', label: `Borrow ${x}`, source: 'calf', targets: [], placement: 'pump', x, why_not: null }) as unknown as Move;
const MOVES = [1, 2, 3].map(borrow);
const rest = vi.fn(), make = vi.fn();
/** A Trader in the hand over the pump. The pump is 40 px wide and stands at 100 to 150. */
const at = (more: Partial<Play>) => {
  const els = new Map<string, HTMLElement>();
  const board = { you: { cash: 0, library: 9, empty_draw_costs: 1, discard: [] }, cards: {} };
  const play = {
    game: { Face: () => null }, board, table: { moves: MOVES, yours: true, look: () => Promise.resolve({ ok: false }) }, hold: { source: 'calf', picked: [] }, by: 'drag', aim: 'place:pump', ways: null, sent: false, pointer: { current: { x: 20, y: 120, touch: true } },
    bind: (key: string) => (e: HTMLElement | null) => { if (e) { els.set(key, e); e.getBoundingClientRect = () => new DOMRect(0, 100, 40, 50); } }, el: (key: string) => els.get(key) ?? null,
    open: () => true, standing: () => null, zone: () => [], card: () => undefined, preview: null, lands: null, rest, make, note: () => {}, ...more,
  } as unknown as Play;
  return <Here.Provider value={play}><Till pumping={false} /></Here.Provider>;
};
const goes = (...ys: number[]) => act(() => ys.forEach((clientY) => window.dispatchEvent(new MouseEvent('pointermove', { clientX: 20, clientY }))));
const waits = (ms: number) => act(() => { vi.advanceTimersByTime(ms); });
const shows = () => rest.mock.calls.filter(([m]) => m).pop()?.[0].x;


// 23, on a phone: one Debt came after another by the clock, and whoever held a Trader there to read what it costs had borrowed twice.
it('a Trader that lies on the pump borrows one Debt however long it lies there, and one more for each pull', () => {
  vi.useFakeTimers();
  const { rerender } = render(at({}));
  waits(8000);
  expect(shows()).toBe(1);
  goes(121, 119, 122);
  waits(3000);
  expect(shows()).toBe(1);
  goes(130, 140);
  expect(shows()).toBe(2);
  goes(120, 140);
  expect(shows()).toBe(3);
  goes(120, 140);
  rerender(at({ ways: MOVES, by: 'click' }));
  expect(make.mock.calls).toEqual([[MOVES[2]]]);
});

// 23: carried past the pump on its way to the coin, it borrowed on the way.
it('carried past the pump a Trader borrows nothing', () => {
  vi.useFakeTimers();
  render(at({}));
  for (let y = 122; y < 150; y += 4) { goes(y); waits(30); }
  expect(rest).not.toHaveBeenCalled();
  goes(135); // it turns, and pumps
  expect(shows()).toBe(1);
});

// 29 (2026-12-29, the last look, five of five touches): a Trader whose Credit is used up was brought to the pump by two touches, put back, and the pump said "Bring a Trader to the pump".
it('the pump says why it does not take the Trader that was brought to it', () => {
  const note = vi.fn(), board = { phase: 'main', you: { cash: 0, library: 9, empty_draw_costs: 1, discard: [], floor: ['stag'] }, foe: { floor: [] }, cards: { stag: { side: 'you', credit: 5, debt: 5 } } };
  const held = { board, note, by: 'tap', aim: null, open: () => false, table: { moves: MOVES, yours: true } } as unknown as Partial<Play>;
  const { container, rerender } = render(at({ ...held, hold: { source: 'stag', picked: [] } as unknown as Play['hold'] }));
  fireEvent.pointerDown(container.querySelector('.fi-pump')!);
  rerender(at({ ...held, hold: null })); // the frame has put him back
  fireEvent.click(container.querySelector('.fi-pump')!);
  expect(note.mock.calls).toEqual([['Its Credit is used up', 'place:pump']]);
});

// 29 (2026-12-29): 1, 2 and 3 at the pump borrowed at the first touch, and nothing had shown what they give and what they cost.
it('a finger is shown first what so much Debt does', () => {
  expect(MOVES.every((move) => finance.showsWay!(move))).toBe(true);
});

// 24: a newcomer took up the pump, and then the coin, and brought them to his calf, on the desk and with a finger: nothing moved and nothing was said.
it.each(['mouse', 'touch'])('the pump and the coin taken up and brought to a Trader do what they do for one that is brought to them, or say why not: %s', (pointerType) => {
  vi.useFakeTimers();
  const note = vi.fn(), calf = new DOMRect(300, 0, 100, 60), dove = new DOMRect(500, 0, 100, 60), owl = new DOMRect(700, 0, 100, 60);
  const pay = { ...borrow(1), id: 'repay1', kind: 'repay', placement: 'cash' } as Move, short = { ...pay, id: 'short', source: 'dove', why_not: '1 Cash short' } as Move;
  const board = { phase: 'main', you: { cash: 0, library: 9, empty_draw_costs: 1, discard: [], floor: ['calf', 'dove'] }, foe: { floor: ['owl'] }, cards: { calf: { side: 'you', credit: 3 }, dove: { side: 'you', credit: 2 }, owl: { side: 'foe' } } };
  const stand = new Map<string, HTMLElement>(Object.entries({ calf, dove, owl }).map(([id, r]) => { const e = document.createElement('i'); e.getBoundingClientRect = () => r; return [`thing:${id}`, e] as const; }));
  const play = at({ board, table: { moves: [MOVES[1], MOVES[0], pay, short], yours: true, look: () => Promise.resolve({ ok: false }) }, hold: null, by: null, aim: null, note, look: () => {}, el: (key: string) => stand.get(key) ?? null, open: () => false } as unknown as Partial<Play>);
  const { container } = render(play), up = pointerType === 'mouse' ? 0 : 34; // a finger holds it from below
  const bring = (tool: string, r: DOMRect) => {
    const it = container.querySelector(tool)!, goes = (type: string, x: number, y: number) => fireEvent(it, new PointerEvent(type, { bubbles: true, clientX: x, clientY: y, button: 0, pointerType, pointerId: 1 }));
    goes('pointerdown', 20, 120);
    goes('pointermove', 60, 100);
    goes('pointermove', r.x + 50, r.y + 30 + up);
    const lit = [...stand].filter(([, e]) => e.dataset.takes !== undefined).map(([id, e]) => id.slice(6) + (e.dataset.takes && '!'));
    goes('pointerup', r.x + 50, r.y + 30 + up);
    fireEvent.click(it);
    return lit;
  };
  expect(bring('.fi-pump', calf)).toEqual(['calf!']);
  expect(rest).toHaveBeenCalledWith(MOVES[0]); // what comes of it is seen before it is let go
  expect(bring('.fi-cash', calf)).toEqual(['calf!']);
  expect(make.mock.calls).toEqual([[MOVES[0]], [pay]]); // one Debt, however many it could take
  expect(note).not.toHaveBeenCalled();
  expect(bring('.fi-pump', dove)).toEqual(['calf']);
  bring('.fi-cash', dove);
  bring('.fi-pump', owl);
  expect(note.mock.calls).toEqual([['Its Credit is used up', 'thing:dove'], ['1 Cash short', 'thing:dove'], ['Only your own Traders borrow for you', 'thing:owl']]);
  expect(make).toHaveBeenCalledTimes(2);
  fireEvent.pointerDown(container.querySelector('.fi-pump')!);
  fireEvent.click(container.querySelector('.fi-pump')!);
  expect(note).toHaveBeenLastCalledWith('Bring a Trader to the pump', 'place:pump');
  expect(stand.get('thing:calf')!.dataset.takes).toBeUndefined();
});

// 24: the pump took one Debt however often it was pulled: eight journeys for a Unicorn.
it.each([['mouse', '.fi-pump', 'borrow'], ['touch', '.fi-cash', 'repay']] as const)('laid on a Trader it takes, or pays, one Debt for each pull: %s %s', (pointerType, tool, kind) => {
  vi.useFakeTimers();
  const calf = new DOMRect(300, 200, 100, 120), stood = document.createElement('i'), moves = [1, 2, 3].map((x) => ({ ...borrow(x), id: `${kind}${x}`, kind }) as Move);
  stood.getBoundingClientRect = () => calf;
  const board = { phase: 'main', you: { cash: 3, library: 9, empty_draw_costs: 1, discard: [], floor: ['calf'] }, foe: { floor: [] }, cards: { calf: { side: 'you', credit: 3 } } };
  const { container } = render(at({ board, table: { moves, yours: true, look: () => Promise.resolve({ ok: false }) }, hold: null, by: null, aim: null, look: () => {}, el: (key: string) => (key === 'thing:calf' ? stood : null), open: () => false } as unknown as Partial<Play>));
  const it = container.querySelector<HTMLElement>(tool)!, up = pointerType === 'mouse' ? 0 : 34, says = () => it.querySelector('small')!.textContent;
  const send = (type: string, x: number, y: number) => act(() => { fireEvent(it, new PointerEvent(type, { bubbles: true, clientX: x, clientY: y + up, button: 0, pointerType, pointerId: 1 })); });
  const takeUp = () => { send('pointerdown', 20, 520); send('pointermove', 60, 500); };
  const pulls = (...ys: number[]) => ys.forEach((y) => send('pointermove', 350, y));
  takeUp();
  pulls(400, 320, 290, 270); // on its way up to him nothing is pumped, but what one Debt does is seen
  expect([shows(), says()]).toEqual([1, kind === 'borrow' ? 'Borrow' : 'Pay back']);
  waits(200);
  const lies = it.style.translate;
  expect(says()).toMatch(/ 1$/);
  waits(3000); // time alone makes no stroke
  expect(says()).toMatch(/ 1$/);
  expect(it.querySelector('em')).not.toBeNull(); // which way to pull
  pulls(290);
  expect([shows(), says()!.endsWith(' 2'), it.querySelector('em'), it.style.translate]).toEqual([2, true, null, lies]); // it stands there, and the handle goes with the hand
  pulls(275, 295, 280, 300);
  expect(shows()).toBe(3); // there are no more than three
  send('pointerup', 350, 300);
  expect(make.mock.calls).toEqual([[moves[2]]]);
  takeUp();
  pulls(300, 270);
  waits(200);
  pulls(290);
  send('pointermove', 700, 500); // carried away from him it is none
  send('pointerup', 700, 500);
  expect(make).toHaveBeenCalledTimes(1);
});

/** A Trader with 4 Credit: which moves its places stand for, and what a click on each comes to. */
function slips(card: Partial<Card>, moves: Partial<Move>[], steps: Partial<Step>[] = []) {
  const make = vi.fn(), note = vi.fn();
  const board = { turn: 7, cards: {}, you: { floor: ['s1'] } };
  const table = { yours: true, moves: moves.map((m) => ({ id: `${m.kind}${m.x}`, label: '', source: 's1', why_not: null, ...m })), steps: steps.map((s, n) => ({ n, undoes: null, by: 'you', source: 's1', board, ...s })), step: { board } };
  const play = { board, table, preview: null, bind: () => () => {}, el: () => null, rest: () => {}, make, note, pointer: { current: { x: 0, y: 0 } }, pressedAt: { current: { x: -999, y: -999 } } } as unknown as Play;
  const { container } = render(<Here.Provider value={play}><Credit id="s1" card={{ credit: 4, ...card } as Card} debt={card.debt!} lay={layoutOf(1728, 894)} room={292} /></Here.Provider>);
  return [...container.querySelectorAll('.fi-credit > *')].map((place) => {
    make.mockClear();
    note.mockClear();
    fireEvent.click(place);
    return make.mock.calls[0]?.[0].id ?? note.mock.calls[0]?.[0] ?? null;
  });
}

// 23, a player's second evening: the first of two slips paid back both, a second click on the spot borrowed again, and that Debt could not be paid back.
it('a slip pays back one Debt, and one taken this turn says why it cannot be', () => {
  const moves = [{ kind: 'borrow', x: 1 }, { kind: 'repay', x: 1 }, { kind: 'repay', x: 2 }, { kind: 'repay', x: 3, why_not: 'From the next turn' }];
  expect(slips({ debt: 3, debt_taken_this_turn: 1 }, moves)).toEqual(['repay1', 'repay1', 'From the next turn', 'borrow1']);
});

it('where a Debt has been paid back this turn no click borrows it again', () => {
  const moves = [1, 2, 3, 4].map((x) => ({ kind: 'borrow', x }));
  expect(slips({ debt: 0 }, moves)).toEqual(['borrow1', 'borrow2', 'borrow3', 'borrow4']);
  expect(slips({ debt: 0 }, moves, [{ kind: 'deal' }, { kind: 'repay' }])).toEqual([null, null, null, null]);
  for (const since of [[{ kind: 'repay' }, { kind: 'undo', undoes: 1 }], [{ kind: 'repay', board: { turn: 6 } }]]) // taken back, or a turn ago
    expect(slips({ debt: 0 }, moves, [{ kind: 'deal' }, ...since] as Partial<Step>[])).toEqual(['borrow1', 'borrow2', 'borrow3', 'borrow4']);
});

it('under a finger a slip first shows what it pays back, and pays at the second touch; a click pays at once', () => {
  const make = vi.fn(), rest = vi.fn(), pay = { id: 'repay1', label: '', kind: 'repay', x: 1, source: 's1', why_not: null } as Move, board = { turn: 7, cards: {}, you: { floor: ['s1'] } };
  const table = { yours: true, moves: [pay], steps: [], step: { board } };
  const play = { board, table, preview: null, aimed: pay, bind: () => () => {}, el: () => null, rest, make, note: vi.fn(), pointer: { current: { x: 0, y: 0 } }, pressedAt: { current: { x: -999, y: -999 } } } as unknown as Play;
  const { container } = render(<Here.Provider value={play}><Credit id="s1" card={{ credit: 1, debt: 1 } as Card} debt={1} lay={layoutOf(1728, 894)} room={292} /></Here.Provider>);
  const press = (pointerType: string) => { const slip = container.querySelector('.fi-slip-button')!; fireEvent(slip, new PointerEvent('pointerdown', { bubbles: true, pointerType })); fireEvent.click(slip, { detail: 1, clientX: 400 }); };
  press('touch');
  expect([make.mock.calls.length, rest.mock.lastCall]).toEqual([0, [pay]]);
  press('touch');
  expect(make).toHaveBeenCalledTimes(1);
  press('mouse');
  expect(make).toHaveBeenCalledTimes(2);
});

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
/** Turn after turn some come, some die and some block. */
const evening = (w: number, h: number, seed: number, seen: (at: { lay: ReturnType<typeof layoutOf>; floors: Record<'you' | 'foe', { id: string; card: Card }[]>; seats: Seats; was: Seats | null; active: 'you' | 'foe' }) => void) => {
  let at = seed;
  const random = () => (at = (at * 1103515245 + 12345) % 2147483648) / 2147483648, lay = layoutOf(w, h), floors = { you: [] as { id: string; card: Card }[], foe: [] as { id: string; card: Card }[] };
  let seats: Seats | null = null, n = 0;
  for (let turn = 0; turn < 24; turn++) for (let move = 0; move < 4; move++) {
    const active = turn % 2 ? 'foe' : 'you', other = active === 'you' ? 'foe' : 'you';
    if (move && random() < 0.55 && floors[active].length < 8) floors[active].push({ id: `${active[0]}${n++}`, card: { draw: ['whale', 'hare', 'dove', 'stag'][n % 4], cost: 1 + n % 6 } as Card });
    else if (move) for (const who of [other, active] as const) if (random() < 0.4) floors[who].splice(Math.floor(random() * floors[who].length), 1);
    const was: Seats | null = move ? seats : null;
    seats = seated(lay, floors, seats, !move);
    seen({ lay, floors, seats, was, active });
  }
};
const SIZES = [['desk', 1728, 894], ['phone', 390, 800]] as const;

// 23, on a phone: "3 | 3 8 | 5 | 4 2 | 3", and nobody could say whose the 8 was. 24: he tapped where his Day Trader had just stood; it had gone 50 px to the left,
// for the one who came. And the sixth of theirs hid their Cash.
it.each(SIZES)('on a %s whoever stands keeps his place while the turn lasts, and nobody comes upon another', (_, w, h) => {
  const wrong: string[] = [];
  for (let seed = 1; seed <= 8; seed++) evening(w, h, seed, ({ lay, floors, seats, was, active }) => {
    const { u, phone } = lay, low = (phone ? 30 : 48) * u;
    const all = [...floors.you, ...floors.foe].map(({ id }) => ({ id, ...seats.spots.get(id)!, wide: widest(lay, seats.spots.get(id)!.room) }));
    for (const [i, p] of all.entries()) {
      if (p.x - p.wide / 2 < 0 || p.x + p.wide / 2 > w || !(p.scale > 0) || (p.id[0] === 'f' && p.y - p.most - 25 * u < lay.counts - 30 * u)) wrong.push(`${p.id} at ${p.x} ${p.y}`);
      for (const q of all.slice(i + 1)) if (Math.abs(p.y - q.y) < low && Math.abs(p.x - q.x) < (p.wide + q.wide) / 2) wrong.push(`${p.id} ${q.id}`);
    }
    if (was) {
      const goes = [...floors.you, ...floors.foe].filter(({ id }) => was.spots.has(id) && Math.hypot(was.spots.get(id)!.x - seats.spots.get(id)!.x, was.spots.get(id)!.y - seats.spots.get(id)!.y) > 1);
      if (goes.length && floors[active].length <= (phone ? 3 : 4)) wrong.push(`${goes.map((c) => c.id).join()} went, with ${floors[active].length} there`); // where more come there may be no place left
    }
  });
  expect(wrong).toEqual([]);
});

// 24: Undertow took their Unicorn, and she stood on in their row until the turn was over; Buyout took a Loan Shark, and he stood on among mine.
const row = (who: string, n: number) => Array.from({ length: n }, (_, i) => ({ id: `${who}${i}`, card: { draw: 'zombie-company', cost: 4 } as Card }));
it.each(SIZES)('on a %s whoever is taken stands with the one who took him at once, and nobody else moves', (_, w, h) => {
  const lay = layoutOf(w, h), before = { you: row('y', 2), foe: row('f', 3) }, was = seated(lay, before, null, true);
  for (const [from, to, who] of [['foe', 'you', 'f1'], ['you', 'foe', 'y0']] as const) {
    const after = { ...before, [from]: before[from].filter((t) => t.id !== who), [to]: [...before[to], ...before[from].filter((t) => t.id === who)] }, now = seated(lay, after, was, false);
    const { y } = now.spots.get(who)!, box = now.half[to];
    expect(y > box.y && y <= box.y + box.h, `${who} at ${y}, ${to} from ${box.y} to ${box.y + box.h}`).toBe(true);
    expect([...after.you, ...after.foe].filter((t) => t.id !== who && now.spots.get(t.id)!.x !== was.spots.get(t.id)!.x).map((t) => t.id)).toEqual([]);
  }
});

// 28, two of three players: let go at one end of the row, a Trader stood at the other.
it.each(SIZES)('on a %s a Trader stands at the end of the row where it was let go', (_, w, h) => {
  const lay = layoutOf(w, h), you = row('y', 1), was = seated(lay, { you, foe: [] }, null, true), { x: stands } = was.spots.get('y0')!;
  const at = (x: number) => seated(lay, { you: [...you, { id: 'new', card: you[0].card }], foe: [] }, was, false, { id: 'new', x }).spots.get('new')!.x;
  expect([at(stands - 60) < stands, at(stands + 60) > stands]).toEqual([true, true]);
});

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

// 28: a Phoenix said "When it dies it goes back to your hand." and not that it is Fast, a Bull Calf not that it Tramples: a card with words of its own left out what its signs say on the street.
it.each([['', ['Fast', 'Slips past']], ['When it dies it goes back to your hand.', ['Fast', 'Slips past']]])('a card says all it can do, whether or not it has other words: "%s"', (text, words) => {
  const { container } = render(<Face id="phoenix" size="large" card={{ kind: 'trader', name: 'Phoenix', draw: 'phoenix', house: null, keywords: ['fast', 'slips'], text, attack: 3, health: 2, credit: 1, cost: 3 }} />);
  for (const word of [...words, text]) expect(container.textContent).toContain(word);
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
const shown = (by: 'you' | 'foe', beats: object[], board = before, was = before, source: string | null = null) => played({ n: 1, by, kind: 'play', source, undoes: null, beats, board } as unknown as Step<FinanceBoard>, was, beat);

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
  expect(told.filter(({ beat: b }) => b.kind === 'capital' || b.kind === 'blow').map(({ beat: b }) => [b.lost ?? b.dealt, b.striker ?? null]).sort()).toEqual([[1, null], [3, null], [6, 'grizzly']]);
  expect(told.filter(({ beat: b }) => b.kind === 'grow').map(({ beat: b }) => b.says)).toEqual(['Their Vulture gets +3/+3']);
});

// 23: the Whale stood there only after he had sent everybody home, and the purse said what it had been until all of it was over.
it('who is played stands there before what he does, and is paid for as he comes; an order as it is let go', () => {
  const cards = { ...before.cards, whale: { name: 'Whale', kind: 'trader', cost: 6, attack: 5, health: 7 }, saw: { name: 'Buyout', kind: 'order', draw: 'buyout', cost: 3 } };
  const was = { ...before, cards, you: { ...before.you, hand: ['whale', 'saw'], discard: [], cash: 9 }, foe: { ...before.foe, discard: [] } } as unknown as FinanceBoard;
  const plays = (id: string, cost: number, floor: string[], ...does: object[]) => shown('you', [{ what: 'cash', seat: 'you', n: -cost }, { what: 'play', id, seat: 'you', aims: ['fox'] }, ...does], { ...was, you: { ...was.you, hand: [], cash: 9 - cost, floor } } as unknown as FinanceBoard, was, id);
  const [comes, home] = plays('whale', 6, ['stag', 'calf', 'whale'], { what: 'come', id: 'whale', seat: 'you' }, { what: 'leave', id: 'fox', to: 'hand', debt: 0 });
  expect([comes.beat.kind, comes.board.you.floor, comes.board.you.cash, comes.board.foe.floor, home.beat.kind]).toEqual(['come', ['stag', 'calf', 'whale'], 3, ['fox'], 'home']);
  const [goes, dies] = plays('saw', 3, ['stag', 'calf'], { what: 'leave', id: 'fox', to: 'discard', debt: 0 });
  expect([goes.beat.kind, goes.board.you.cash, goes.board.you.hand.includes('saw'), dies.beat.kind]).toEqual(['throw', 6, false, 'burst']);
});

// 29 (2026-12-29, the last look): a figure that turned round was drawn thinner and thinner until only its numbers hung in the air, and widened the other way. It is mirrored in one moment.
it('who turns round is mirrored at once, and never drawn flat', () => {
  const sheet = process.getBuiltinModule('fs').readFileSync('src/table/games/finance/finance.css', 'utf8'), body = sheet.match(/^\.fi-body \{ transition: ([^;]*);/m)![1];
  expect(body.split(',').find((part: string) => part.trim().startsWith('scale'))).toMatch(/^\s*scale 0s\b/);
});

// 29 (2026-12-29, the third look): Bear Market made a Squirrel's Attack of 1 into -1, and the next one made 0 into -2, which half a second later came back with a green +2.
it('no Attack is told to be less than 0, and one that stays as it is says nothing', () => {
  const cards = { ...before.cards, fox: { ...before.cards.fox, attack: 1 }, bear: { name: 'Bear Market', kind: 'fixture', cost: 2 } }, was = { ...before, cards, you: { ...before.you, fixtures: ['bear'] } } as unknown as FinanceBoard;
  const after = (attack: number) => ({ ...was, cards: { ...cards, fox: { ...cards.fox, attack } } }) as unknown as FinanceBoard;
  const lent = (n: number) => ({ what: 'lends', id: 'fox', attack: n, health: 0, by: 'bear' });
  const attacks = (n: number, from: FinanceBoard, to: FinanceBoard) => shown('you', [lent(n)], to, from).map(({ board }) => board.cards.fox.attack);
  expect(attacks(-2, was, after(0))).toEqual([0]);
  expect(attacks(-2, after(0), after(0))).toEqual([0]);
  expect(attacks(2, after(0), after(1))).toEqual([1]);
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
