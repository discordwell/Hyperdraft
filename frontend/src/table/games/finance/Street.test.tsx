import { act, render } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import { Here, type Play } from '../../here';
import type { Board } from '../../types';
import { layoutOf } from './layout';
import recorded from '../../recorded/finance-scenes.json';
import { Capital, Tape } from './Street';

const side = (capital: number, rate: number, debt = 1) => ({ capital, debt, rate, bill: rate * debt, capital_after_bill: capital - rate * debt, bill_takes: rate * debt ? [{ why: 'rate', n: rate * debt }] : [], fight_takes: [] as unknown[], face_down: [] as string[] });
/** What is told of a sign under a pointer or a held finger. */
const said = (sign: string) => document.querySelector<HTMLElement>(sign)?.dataset.say;
const day = (n: number, rate: number, debt = 1) => ({ day: n, rate, your_rate: rate, their_rate: null, your_bill: rate * debt, their_bill: null });

it('shows today’s bill while End turn is pointed at, not the bill of the day after', () => {
  const board = { you: side(24, 2), foe: side(35, 0), tape: [day(6, 2), day(7, 1)], cards: {} } as unknown as Board;
  const after = { ...board, you: side(22, 1), tape: [day(7, 1), day(8, 1)] };
  const play = (kind: string) => ({
    board, table: { moves: [], beats: [], beat: null, yours: true }, bind: () => () => {}, el: () => null, preview: { move: { id: kind, kind }, board: after, sure: true, change: () => null },
  }) as unknown as Play;
  const street = (kind: string) => <Here.Provider value={play(kind)}><Tape /><Capital who="you" lay={layoutOf(1728, 894)} /></Here.Provider>;
  const { rerender } = render(street('end'));
  expect(said('.fi-flag')).toBe('Today each Debt costs 2 Capital.');
  expect(said('.fi-red')).toBe('Your next bill takes 2: 1 Debt at Rate 2.');
  rerender(street('play'));
  expect(said('.fi-red')).toBe('Your next bill takes 1: 1 Debt at Rate 1.');
});

it('counts the bill of a fight as the fight leaves it, without the Debt of who dies in it', () => {
  const end = { you: side(24, 3, 2), foe: side(28, 0), tape: [day(6, 3, 2), day(7, 1, 2)], die: ['roach'] };
  const board = { you: side(28, 3, 3), foe: side(28, 0), tape: [day(6, 3, 3), day(7, 1, 3)], cards: {}, attack: { line: ['swan'], blocks: { roach: 'swan' }, as_it_stands: end } } as unknown as Board;
  const play = { board, table: { moves: [], beats: [], beat: null, yours: true }, bind: () => () => {}, el: () => null, preview: null } as unknown as Play;
  render(<Here.Provider value={play}><Tape /><Capital who="you" lay={layoutOf(1728, 894)} /></Here.Provider>);
  expect(document.querySelector('.fi-banner .fi-left')!.textContent).toBe('18');
  expect(document.querySelector('.fi-banner .fi-red')!.textContent).toBe('−6');
  expect([...document.querySelectorAll<HTMLElement>('.fi-pays')].map((slip) => slip.dataset.say)).toEqual(['You pay 2 tomorrow: 2 Debt at Rate 1.']); // today's hangs from the banner
});

// Their Rate Hike held through my turn: the flag showed a sun and 0, "Today each Debt costs 0 Capital.", and I paid 1 for each (a critic, 2026-12-24).
// So every Rate and every slip on the page, in positions out of played matches, against what the rules then take (`prices` in tests/table/finance_scenes.py).
it.each(recorded.prices.map((p, i) => [i, p] as const))('no flag and no slip says another number than what is paid: %i', (_, { board, pays }) => {
  const play = { board, table: { moves: [], beats: [], beat: null, yours: true }, bind: () => () => {}, el: () => null, preview: null } as unknown as Play;
  render(<Here.Provider value={play}><Tape /><Capital who="you" lay={layoutOf(1728, 894)} /><Capital who="foe" lay={layoutOf(1728, 894)} /></Here.Provider>);
  const flags = [...document.querySelectorAll<HTMLElement>('.fi-flag')], number = (e: Element | null) => (e ? Number(e.textContent!.replace('−', '-')) : null);
  for (const { who, day, bill, out } of pays) {
    const i = board.tape.findIndex((d) => d.day === day), flag = flags[i], rate = number(flag.querySelector('.fi-flag-cloth b'))!, printed = board.tape[i].rate;
    const slip = flag.querySelector<HTMLElement>(`.fi-pays[data-who=${who}]`), own = number(slip?.querySelector('em') ?? null) ?? rate, owes = board[who as 'you' | 'foe'].debt;
    expect(number(flag.querySelector('.fi-flag-cloth s'))).toBe(printed === rate ? null : printed);
    if (!i && who !== board.active) continue; // what they pay later today hangs from their banner, with its Rate
    const debt = own ? bill / own : owes; // Compound Interest may have added to it by then
    expect([who, day, Number.isInteger(debt) && debt >= owes, own * debt]).toEqual([who, day, true, bill]);
    if (!i) expect(flag.dataset.say).toMatch(new RegExp(`^Today each Debt costs .*${rate}`));
    if (i) expect([who, day, Math.abs(number(slip?.querySelector('.fi-slip') ?? null) ?? 0), !!slip?.querySelector('.fi-star')]).toEqual([who, day, bill, out && bill > 0]);
    if (i && bill) expect(slip!.dataset.say).toMatch(new RegExp(`^${who === 'you' ? 'You' : 'They'} pay ${bill} .*: ${debt} Debt${debt === owes ? '' : ' by then'} at Rate ${own}\\.`));
  }
});

const struck = (phase: string, may_block: Record<string, string[]>, took = 10) => {
  const out = took >= 38 ? { capital: 0, bill: 0, capital_after_bill: 38 - took, bill_takes: [] } : {}; // whoever is out pays no bill any more
  const foe = { ...side(38 - took, 2, 10), ...out, fight_takes: [{ why: 'attack', n: took }] };
  const board = { active: 'you', phase, you: side(35, 1), foe: side(38, 2, 10), tape: [], cards: {}, attack: { line: ['fox'], blocks: {}, may_block, as_it_stands: { you: side(35, 1), foe, tape: [], die: [] } } } as unknown as Board;
  const play = { board, table: { moves: [], beats: [], beat: null, yours: true }, bind: () => () => {}, el: () => null, preview: null } as unknown as Play;
  return render(<Here.Provider value={play}><Capital who="foe" lay={layoutOf(1728, 894)} /></Here.Provider>);
};

it('tells each strip of a banner by itself, and your attack as open until they have blocked', () => {
  const { unmount } = struck('main', { fox: ['owl'] });
  expect(said('.fi-black')).toBe('Your attack takes 10, if nobody blocks.');
  expect(document.querySelector('.fi-black')!.hasAttribute('data-open')).toBe(true);
  expect(said('.fi-red')).toBe('Their next bill takes 20: 10 Debt at Rate 2.');
  expect(said('.fi-left')).toBe('They have 8 left after the attack and the bill, if nobody blocks.');
  unmount();
  struck('main', { fox: [] });
  expect(said('.fi-black')).toBe('Your attack takes 10.');
  expect(document.querySelector('.fi-black')!.hasAttribute('data-open')).toBe(false);
});

// "Cards take 10": it was their Hyena (a critic, 2026-12-24).
it.each([
  [[['Hyena', 10]], 'Hyena takes 10.'], [[['Hyena', 6], ['Loan Shark', 3]], 'Hyena takes 6 and Loan Shark takes 3.'],
  [[['Hyena', 6], ['Loan Shark', 3], ['Monopoly', 1]], '3 cards take 10: Hyena 6, Loan Shark 3 and Monopoly 1.'], [[['Fat Cat', -3]], 'Fat Cat gives 3 back.'],
])('names the cards that take part of a bill: %j', (named, says) => {
  const cards = (named as [string, number][]).map(([name, n]) => ({ name, n })), n = cards.reduce((all, c) => all + c.n, 0), you = side(24, 1, 5);
  const board = { active: 'you', phase: 'main', you: { ...you, capital_after_bill: 19 - n, bill_takes: [...you.bill_takes, { why: 'cards', n, cards }] }, foe: side(35, 1), tape: [], cards: {} } as unknown as Board;
  render(<Here.Provider value={{ board, table: { moves: [], beats: [], beat: null, yours: true }, bind: () => () => {}, el: () => null, preview: null } as unknown as Play}><Capital who="you" lay={layoutOf(1728, 894)} /></Here.Provider>);
  expect(said('.fi-red')).toBe(`Your next bill takes 5: 5 Debt at Rate 1. ${says}`);
});

it('says that somebody would be out, and by how much, where the number is below 0', () => {
  struck('main', { fox: [] }, 20);
  expect(document.querySelector('.fi-left')!.textContent).toBe('−2');
  expect(said('.fi-left')).toBe('The attack and the bill take 2 more than they have.');
  expect(said('.fi-ruin')).toBe('They would be out.');
});

it('shows no bill to a side the attack leaves with nothing: it will not pay one', () => {
  struck('main', { fox: [] }, 41);
  expect(document.querySelector('.fi-red')).toBeNull();
  expect(document.querySelector('.fi-black')!.textContent).toBe('−41');
  expect(document.querySelector('.fi-left')!.textContent).toBe('−3');
  expect(said('.fi-left')).toBe('The attack takes 3 more than they have.');
});

// The page broke as a match ended: whoever is out has 0, the rules tell what was wanting, and no blow was left to be named (2026-12-24).
it.each([0, -2])('whoever is out has an empty banner and nothing left over it (%s after the bill)', (capital_after_bill) => {
  const board = { active: 'foe', phase: 'over', you: { ...side(0, 0), bill: 0, bill_takes: [], capital_after_bill }, foe: side(35, 1), tape: [], cards: {} } as unknown as Board;
  const play = { board, table: { moves: [], beats: [], beat: null, yours: false }, bind: () => () => {}, el: () => null, preview: null } as unknown as Play;
  render(<Here.Provider value={play}><Capital who="you" lay={layoutOf(1728, 894)} /></Here.Provider>);
  expect(document.querySelector('.fi-capital')!.textContent).toBe('0');
  expect(document.querySelector('.fi-left')).toBeNull();
});

// The board held the Capital back until the blow landed, and then the number waited as long again: the banner said 17 for half a second after the Dove had struck it, and the last blow's 0 came when the match was over (2026-12-24).
it('takes the number down as the blow lands, not as long again after it', () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
  try {
    const beat = { kind: 'blow', striker: 'dove', struck: 'foe', dealt: 16 };
    const street = (capital: number) => {
      const board = { active: 'you', phase: 'main', you: side(35, 0), foe: side(capital, 0), tape: [], cards: {}, attack: null } as unknown as Board;
      return <Here.Provider value={{ board, table: { moves: [], beats: [beat], beat, beatMs: 546, yours: false }, bind: () => () => {}, el: () => null, preview: null, lands: 380 } as unknown as Play}><Capital who="foe" lay={layoutOf(1728, 894)} /></Here.Provider>;
    };
    const { rerender } = render(street(17));
    rerender(street(1)); // it has landed: so `useStruck` hands it on
    act(() => { vi.advanceTimersByTime(230); });
    expect(document.querySelector('.fi-capital .t-now')!.textContent).toBe('1');
  } finally {
    vi.useRealTimers();
  }
});
