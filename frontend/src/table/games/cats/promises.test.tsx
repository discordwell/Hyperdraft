/** What the page of Cats promises. Above each test: what a player met, and when (December 2026). */
import { act, fireEvent, render, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { played } from '../../beats';
import matches from '../../recorded/cats-told.json';
import type { Step } from '../../types';
import { beatOf, whyWon } from './beats';
import { covered, worstOf, type Answered, type Bet, type Rival, type Span } from './bets';
import { sharesOf, uncounted, type Gains } from './count';
import { useCounting } from './Counting';
import { Painted } from './Drawn';
import cats from './index';
import { CROWD, layoutOf, type Area } from './layout';
import { comesTrue, type Fared } from './Marks';
import { tellOf, turningOf, type Round } from './rounds';
import { PlaceSign, Rivals, Score } from './Signs';
import { Stander, useSpots } from './Stage';
import { Story } from './Story';
import { PLACES, type CatCard, type CatsBoard, type House, type PlaceName, type Trick, type Who } from './types';

vi.mock('./bake', async (real) => ({ ...(await real<object>()), bake: () => Promise.resolve() }));
vi.mock('./Drawn', async (real) => ({ ...(await real<object>()), Cat: () => null, Drawing: () => null }));
let board: CatsBoard, holds: object | null = null;
vi.mock('../../kit', async (real) => ({
  ...(await real<object>()),
  Thing: ({ id, children }: { id: string; children: unknown }) => <div data-thing={id}>{children as never}</div>,
  useSeen: () => ({ then: null }),
  usePlay: () => ({
    board, hold: holds, raised: null, preview: null, bind: () => () => {}, el: () => null, card: (id: string) => board.cards[id],
    zone: (path: string) => { const [who, where] = path.split('.') as [Who, 'hand'], ids: unknown = board[who]?.[where]; return (Array.isArray(ids) ? ids : []).map((id) => ({ id, ghost: false })); },
    table: { lookingBack: false, over: null, page: null, beat: null, beatMs: 1000, pace: 1300 },
  }),
}));
afterEach(() => { holds = null; vi.useRealTimers(); });

const room = layoutOf(1728, 894), empty = { head: { key: 'karen' }, score: 0, couch: [], sunbeam: [], bowl: [], hand: [], hand_size: 0, counts: {}, points: {}, sick: false, holds: 4 };
const boardOf = (more: object, you: object = {}, foe: object = {}) => ({ phase: 'lead', turn: 3, rounds: 10, trick: null, marks: {}, cards: {}, ...more, you: { ...empty, ...you }, foe: { ...empty, ...foe } }) as unknown as CatsBoard;
const cardsOf = (...keys: string[]) => Object.fromEntries(keys.map((key) => [key, { key, name: key, number: 3, kind: 'cat' }]));

// --- The room ----------------------------------------------------------------------------------------------------------------------------

// 22: a cat was played for the bowl by a click on it, and the painted bowl took the click.
it('the painted bowl does not take the click that is meant for the place it stands in', () => {
  const { container } = render(<Painted job={{ what: 'bowl', fill: 1, sick: false, px: 1 }} />);
  expect(getComputedStyle(container.querySelector('canvas')!).pointerEvents).toBe('none');
});

// 22: The Alley Phantom, back in the hand, stood on the sill as well.
it('a cat that came back to the hand after its trick is in one place', () => {
  board = boardOf({ trick: { by: 'foe', lead: 'tabitha', answer: 'phantom', winner: 'foe' }, cards: cardsOf('phantom', 'kevin', 'tabitha') }, { hand: ['phantom', 'kevin'] }, { couch: ['tabitha'] });
  expect(renderHook(() => useSpots(room, null, false)).result.current.map((s) => [s.id, s.where])).toEqual([['kevin', 'hand'], ['phantom', 'hand'], ['tabitha', 'house']]);
});

// 24, critic-14: on the phone seven cats round a bowl lay over each other, and a finger held on The Brigadier opened Cinnamon Bun's card.
it('on a phone every cat of a crowd round a bowl has a place of its own to be touched at', () => {
  const all = ['kevin', 'tabitha', 'phantom', 'cinnamon', 'brigadier', 'knives', 'pomf', 'biscuit', 'toby', 'doctor'], over = (a: Area, b: Area) => Math.min(a.x + a.w, b.x + b.w) - Math.max(a.x, b.x) > 1 && Math.min(a.y + a.h, b.y + b.h) - Math.max(a.y, b.y) > 1;
  for (const who of ['you', 'foe'] as const) for (const [w, h] of [[430, 932], [390, 700], [360, 596]]) for (const n of [CROWD, all.length]) {
    board = boardOf({ cards: cardsOf(...all) }, who === 'you' ? { bowl: all.slice(0, n) } : {}, who === 'foe' ? { bowl: all.slice(0, n) } : {});
    const page = layoutOf(w, h), round = renderHook(() => useSpots(page, null, false)).result.current.filter((s) => s.place === 'bowl');
    expect(round).toHaveLength(n);
    round.forEach(({ box }, i) => {
      expect([box.x >= 0, box.x + box.w <= page.W]).toEqual([true, true]);
      expect(round.slice(i + 1).filter((other) => over(box, other.box)).map((other) => [w, who, round[i].id, other.id])).toEqual([]);
    });
  }
});

// 29, the film report, 5: an answer that was let go over the number of one's own house was played. What hangs on your wall is under `wall`, which gives a cat back (`data-hand`), and nothing one plays for is.
it('your wall, where an answer goes back to the hand, has the head, the number and the rule of your house on it and none of the places', () => {
  const on = ({ x, y, w, h }: Area, px: number, py: number) => px >= x && px <= x + w && py >= y && py <= y + h, mid = ({ x, y, w, h }: Area): [number, number] => [x + w / 2, y + h / 2];
  for (const [w, h, view = null] of [[1500, 771], [1728, 894], [844, 350], ...PLACES.map((p) => [844, 350, p] as const), [390, 800], [360, 596]] as const) {
    const { wall, you, stand, stake } = layoutOf(w, h, view);
    expect([[you.head.x, you.head.y - 20 * (w / 1728)], [you.score.x, you.score.y], mid(you.rule)].map(([x, y]) => on(wall, x, y)), `${w} by ${h}`).toEqual([true, true, true]);
    expect([...PLACES.map((p) => mid(you.touch[p])), [stand.you.x, stand.you.y - 20], mid(stake)].map(([x, y]) => on(wall, x, y)), `${w} by ${h}`).toEqual([false, false, false, false, false]);
  }
});

// --- What a move brings ------------------------------------------------------------------------------------------------------------------

// 24, critic-12a: Marshmallow said "3+" over the bowl, where he was 7.
it('what is carried has the number of each place in it where they differ, and one where they do not', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  const Hand = () => <>{useSpots(room, null, false).map((spot, i) => <Stander key={spot.id} spot={spot} at={room} bout={null} order={i} waits={false} stands veiled={false} />)}</>;
  const tags = async (couch: number, sunbeam: number, bowl: number) => {
    board = boardOf({ cards: cardsOf('bun'), marks: { bun: { couch, sunbeam, bowl } } }, { hand: ['bun'], hand_size: 1 });
    const { container, unmount } = render(<Hand />);
    await act(async () => vi.advanceTimersByTime(900));
    const all = Object.fromEntries([...container.querySelectorAll('.cats-dangle .cats-tag')].map((t) => [t.getAttribute('data-at') ?? '', t.querySelector('svg')?.getAttribute('aria-label')]));
    unmount();
    return all;
  };
  expect(await tags(3, 5, 7)).toMatchObject({ couch: '3', sunbeam: '5', bowl: '7' });
  expect(await tags(4, 4, 4)).toEqual({ '': '4' });
});

// 29, H3: the last round took Jealous Delilah from their house, the couch went from 0 to +8, and the two cats left in the hand still said 9 and 2. 28, E2: The Shadow Loaf was woken
// by the last round, and sat with the 1 that is printed on her.
it('whatever has just happened, every cat of the hand has the number that the rules give', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout'] });
  const at = (n: number) => ({ couch: n, sunbeam: n, bowl: n }), trick = { by: 'you', lead: 'mop', answer: 'fig', place: 'bowl', winner: 'you' };
  const Hand = () => <>{useSpots(room, null, false).map((spot, i) => <Stander key={spot.id} spot={spot} at={room} bout={null} order={i} waits={false} stands veiled={false} />)}</>;
  const stands = (turn: number, phase: string, marks: Record<string, object>, more: object = {}) => { board = boardOf({ turn, phase, cards: cardsOf('bun', 'loaf', 'mop', 'fig'), marks, ...more }, { hand: Object.keys(marks), hand_size: Object.keys(marks).length }); };
  stands(1, 'lead', { bun: at(3) });
  const { container, rerender } = render(<Hand />), shown = () => [...container.querySelectorAll(':is([data-thing=bun], [data-thing=loaf]) .cats-upright > .cats-tag svg.cats-num')].map((svg) => svg.getAttribute('aria-label'));
  let n = 3;
  for (const turn of [1, 5, 10]) for (const [phase, more] of [['lead', {}], ['answer', { trick: { by: 'foe', lead: 'fig', place: 'bowl' } }], ['answer', { trick }], ['choose', { trick }], ['place', { trick }], [turn < 10 ? 'lead' : 'over', { trick }]] as const) {
    n += 1;
    stands(turn, phase, { bun: phase === 'answer' && !('answer' in more.trick) ? { number: n, wins: true, why: 'bigger', parts: [] } : at(n), ...(phase === 'over' ? { loaf: at(n + 8) } : {}) }, more);
    rerender(<Hand />);
    await act(async () => vi.advanceTimersByTime(3000));
    expect(shown(), `round ${turn}, ${phase}`).toEqual(phase === 'over' ? [`${n}`, `${n + 8}`] : [`${n}`]);
  }
});

// 24, critic-14c: Princess Mayhem was led in the last round over a "+2" and brought 24 points. 29, F2: over a cat that one of nine beats stood "+3 ... 6", and
// nothing of the 0 she then brings.
it('a ticket over a cat you lead goes from the worst to the best that may come', () => {
  const ends = (you: Span, foe: Span) => ({ you: { points: you, better: [0, 0, 0] }, foe: { points: foe, better: [0, 0, 0] } }) as NonNullable<Bet['won']>;
  const told = (won: Bet['won'], lost: Bet['lost'], you: number, foe: number) => {
    const answered: Answered = { you: { points: you, better: 0 }, foe: { points: foe, better: 0 } }, bet = { rivals: [], won, lost, asks: [], answered }, none = { ...bet, won: ends([0, 0, 0], [0, 0, 0]), lost: null, answered: { you: { points: 0, better: 0 }, foe: { points: 0, better: 0 } } };
    [holds, board] = [{ source: 'bun', picked: [] }, boardOf({ phase: 'answer', leader: 'foe', trick: { covered: false, place: 'bowl' }, bets: { bun: { couch: none, sunbeam: none, bowl: bet } } })];
    const { container, unmount } = render(<><PlaceSign who="you" house={{ sick: false, holds: 4, points: { bowl: 0 }, counts: { bowl: 0 } } as House} place="bowl" size={40} over={null} /><Score who="foe" house={{ score: 6, points: { more: 0 } } as House} size={40} over="bowl" /></>);
    const all = [...container.querySelectorAll<HTMLElement>('.cats-ticket')].map((t) => `${t.dataset.way} ${t.getAttribute('aria-label')}`);
    unmount();
    return all;
  };
  expect(told(ends([0, 2, 24], [0, 0, 0]), ends([0, 0, 0], [0, 6, 9]), 2, 5)).toEqual(['good 0 to +24', 'bad 0 to +9']);
  expect(told(ends([3, 3, 3], [5, 5, 5]), null, 3, 5)).toEqual(['good +3', 'bad +5']);
  // G1: a cat that beats all of them had "0 ... +4" in the sunbeam and "+3 ... 6" at the bowl, and nothing said why.
  const spoilt = (least: number, likely: number) => worstOf({ rivals: [], won: ends([least, 4, 4], [0, 0, 0]), lost: null, asks: [], answered: { you: { points: likely, better: 0, worst: { points: ['eclipse'], better: [] } }, foe: { points: 0, better: 0 } } }, 'points');
  expect([spoilt(0, 2), spoilt(0, 0), spoilt(4, 4)]).toEqual([['eclipse'], ['eclipse'], []]);
});

// 29, R3: under the blanket lay Two Dinners or Jealous Delilah. Over my couch stood a green "~ +2", and it fell from +4 to 0. R1: Crumpet sits on her owner's
// couch whatever they choose after they have won, and nothing at that couch said so.
it('a couch says all that an answer may do to it, and in green only what is good; and what is certain though they still choose', () => {
  const ends = (better: Span) => ({ you: { points: [0, 0, 0], better }, foe: { points: [0, 0, 0], better: [0, 0, 0] } }) as NonNullable<Bet['won']>;
  const couch = (trick: object, lost: Bet['lost'], asks: Who[] = []) => {
    [holds, board] = [{ source: 'bun', picked: [] }, boardOf({ phase: 'answer', leader: 'foe', trick, bets: { bun: { rivals: [], won: null, lost, asks } } } as never)];
    const { container, unmount } = render(<PlaceSign who="you" house={{ couch_better: 4, points: { couch: 0 }, counts: { bowl: 0 } } as House} place="couch" size={40} over={null} />), all = [...container.querySelectorAll<HTMLElement>('.cats-ticket')].map((t) => [t.dataset.way ?? 'both', t.getAttribute('aria-label')]);
    unmount();
    return all;
  };
  expect(couch({ covered: true, place: 'couch' }, ends([-4, 2, 2]))).toEqual([['both', '−4 to +2']]);
  expect(couch({ covered: true, place: 'couch' }, ends([1, 1, 2]))).toEqual([['good', '+1 to 2']]);
  expect(couch({ covered: false, place: 'couch' }, ends([1, 1, 1]), ['foe'])).toEqual([['good', '+1']]);
});

// 29, R5: beside a blanket four and six faces had no number on a phone, and stood in a new order for every cat that was pulled.
it('every face beside a blanket has its number, and keeps its place whatever you hold', () => {
  const lies: [string, number][] = [['ash', 4], ['bat', 12], ['cow', 6], ['doe', 2], ['elk', 7], ['fox', 9]], against = (mine: number) => ({ rivals: lies.map(([key, n]): Rival => [key, n, n >= mine]).sort((a, b) => Number(b[2]) - Number(a[2])), won: null, lost: null, asks: [] });
  const bets = { five: against(5), nine: against(9) };
  [holds, board] = [null, boardOf({ phase: 'answer', leader: 'foe', trick: { covered: true, place: 'bowl' }, bets } as never)];
  const shown = (bet: Bet | null) => { const { container, unmount } = render(<Rivals rivals={covered(board, bet)!} box={{ x: 0, y: 0, w: 85, h: 62 }} blanket={{ x: 0, y: 0 }} held={!!bet} />), all = [...container.querySelectorAll<HTMLElement>('.cats-rival')].map((f) => f.querySelector('.cats-tag svg')?.getAttribute('aria-label')); unmount(); return all; };
  const all = ['12', '9', '7', '6', '4', '2']; // by their numbers one knows who is where
  expect([shown(null), shown(bets.five), shown(bets.nine)]).toEqual([all, all, all]);
});

// 28, E1: The Penumbra Twin was held over the bowl. She counts on the couch wherever she lies, and nothing stood there until she had won.
it('a cat led for another place says what it makes of the couch', () => {
  const ends = (better: Span, foe: Span) => ({ you: { points: [3, 3, 6], better }, foe: { points: [0, 0, 3], better: foe } }) as NonNullable<Bet['won']>;
  const bets = { bun: { couch: { rivals: [], won: ends([2, 2, 3], [0, 0, 0]), lost: null, asks: [], answered: { you: { points: 0, better: 2 }, foe: { points: 0, better: 0 } } }, bowl: { rivals: [], won: ends([1, 1, 2], [0, 0, 0]), lost: null, asks: [], answered: { you: { points: 3, better: 1 }, foe: { points: 3, better: 0 } } } } };
  [holds, board] = [{ source: 'bun', picked: [] }, boardOf({ phase: 'lead', leader: 'you', bets } as never)];
  const couch = (who: 'you' | 'foe') => { const { container, unmount } = render(<PlaceSign who={who} house={{ couch_better: 4, points: { couch: 0 }, counts: { bowl: 0 } } as House} place="couch" size={40} over="bowl" />), sign = container.querySelector<HTMLElement>('.cats-sign')!, all = sign.dataset.dim === undefined ? [...sign.querySelectorAll('.cats-ticket')].map((t) => t.getAttribute('aria-label')) : []; unmount(); return all; };
  expect([couch('you'), couch('foe')]).toEqual([['+1 to 2'], []]);
});

// 23: where it hangs on who wins, your ticket said only what your win brings, and nothing of what comes if they win.
it('where it hangs on who wins, a ticket says what comes of either end', () => {
  const end = (you: Span, foe: Span) => ({ you: { points: you, better: [0, 0, 0] }, foe: { points: foe, better: [0, 0, 0] } });
  [holds, board] = [{ source: 'bun', picked: [] }, boardOf({ phase: 'answer', leader: 'foe', trick: { covered: false, place: 'bowl' }, bets: { bun: { rivals: [], won: end([3, 3, 3], [0, 0, 0]), lost: end([-3, 0, 0], [6, 9, 10]), asks: [] } } })];
  const { container } = render(<>{(['you', 'foe'] as const).map((who) => <Score key={who} who={who} house={{ score: 6, points: { more: 0 } } as House} size={40} over="bowl" />)}</>);
  expect([...container.querySelectorAll<HTMLElement>('.cats-ticket')].map((t) => [t.dataset.way, t.querySelector('b')!.querySelector('svg')!.getAttribute('aria-label')])).toEqual([['good', '+3'], ['bad', '-3'], ['bad', '+6']]);
});

// R, 24 (ADDENDUM-55): the sign by the window counted the cats that beat yours, and is read as those that yours beats.
it('the sign by the window counts the cats of theirs that yours beats', () => {
  board = boardOf({});
  const says = (...beaten: (boolean | null)[]) => { const { container, unmount } = render(<Rivals rivals={beaten.map((b, i) => [`cat${i}`, 3, b])} box={{ x: 0, y: 0, w: 200, h: 100 }} blanket={null} held />), said = container.querySelector('b')!.getAttribute('aria-label'); unmount(); return said; };
  expect([says(false, false, true), says(true, null, false), says(true, true, true)]).toEqual(['beats 2/3', 'beats 1-2/3', 'beats 0/3']); // `b`: it beats yours
});

// R, 23 (ADDENDUM-55): a sign must not say the wrong thing. Beside a fight the signs that come true are lit, and none before it is known; the couches of a cat
// of theirs are told the other way round.
it('the signs beside a fight are lit by what comes true in it', () => {
  const met: Fared = { won: true, leads: true, place: 'couch', counts: false, by: false, hushed: false }, all = (says: string, ...how: Partial<Fared>[]) => how.map((more) => comesTrue(says, { ...met, ...more }));
  expect(all('{rosette}When he wins, {arrow}you lead.', {}, { won: false }, { won: null }, { hushed: true })).toEqual([true, false, null, false]);
  expect(all('{rosette}When she wins where {head:2}2 or more of your cats lie, {swap}first trade every cat there with theirs.', { there: 1 }, { there: 2 }, { there: 1, won: null }, { there: 2, won: null })).toEqual([false, true, false, null]); // Princess Mayhem won with one there, and her signs were lit for a trade that never came
  expect(all('{torn}When he loses, {plate:+4}4 points.', {}, { won: false }, { won: null }, { won: false, hushed: true })).toEqual([false, true, null, false]);
  expect(all('{sofa}On the couch {brass:+3}3 better.', {}, { place: 'bowl' })).toEqual([true, false]);
  expect(all('{sofa:theirs}On their couch', { theirs: true }, { theirs: true, place: 'bowl' }, { place: 'bowl' })).toEqual([true, false, true]);
});

// The same in words: why somebody won, how a cat of the hand would do, and whose couch it is that counts.
it('the log and the card of a cat give the reason that the rules gave', () => {
  const trick = { by: 'foe', lead: 'carnage', answer: 'mayhem', winner: 'foe', number: 6, parts: [['number', 4], ['couch', 2]], answer_number: 5, answer_parts: [['number', 7], ['couch', -2]] } as unknown as Trick;
  const said = (id: string, mark: object = {}, more: object = { trick }) => { const now = boardOf({ cards: { ...cardsOf('carnage', 'mayhem', 'bun') }, marks: { bun: mark }, ...more }); return cats.about!(now.cards[id], id, now).now; };
  for (const why of ['tie', 'smaller', 'bigger'] as const) expect(whyWon({ ...trick, why }, boardOf({}))).toMatch(new RegExp(`\\b${why}\\b`, 'i'));
  for (const winner of ['you', 'foe'] as const) expect(whyWon({ ...trick, why: 'power', winner }, boardOf({ cards: { carnage: { text: 'foe' }, mayhem: { text: 'you' } } }))).toBe(winner); // the winner's own words
  expect([said('carnage'), said('mayhem')]).toEqual(['Now 6: 4, +2 their couch.', 'Now 5: 7, −2 your couch.']);
  for (const wins of [true, false]) for (const [why, words] of [['tie', /on a tie/], ['smaller', /smaller number wins/], ['bigger', /4 to 6\.$/], ['power', wins ? /by its power/ : /by their power/]] as const) {
    expect(said('bun', { wins, why, number: 4, against: 6 })).toMatch(words);
    expect(said('bun', { wins, why, number: 4, against: 6 })).toMatch(wins ? /^It wins/ : /^It loses/);
  }
});

// --- How a round is told -----------------------------------------------------------------------------------------------------------------

// 24, critic-12a: the number went from -8 up to 21 and down to 13 while ten cats walked. It is counted cat by cat, from what the house had to what it has.
it('counts cat by cat from what a house had to what it has', () => {
  const stood = (now: object, gains: Gains) => { const shares = sharesOf(gains), house = now as House; return shares.map((_, i) => uncounted(house, shares.slice(i))).concat(house).map((h) => [h.score, h.points.sunbeam]); };
  expect(stood({ score: 13, points: { couch: 0, sunbeam: 13, bowl: 0, more: 0 } }, { foe: [['a', { score: 10 }], ['b', { score: 11 }]] })).toEqual([[-8, 13], [2, 13], [13, 13]]);
  expect(stood({ score: 6, points: { couch: 0, sunbeam: 6, bowl: 0, more: 0 } }, { you: [['a', { sunbeam: 2 }], ['b', { sunbeam: 2 }]] })).toEqual([[2, 2], [4, 4], [6, 6]]);
});

// 24: three cats ran, and nothing said that Loud Kevin had driven them.
it('names in the record who sent a cat away, and says of one that goes by itself that it goes', () => {
  board = boardOf({ cards: { kevin: { name: 'Loud Kevin' }, crumpet: { name: 'Crumpet' } } });
  const says = (kind: string, more: object) => beatOf({ kind, cat: 'crumpet', side: 'you', place: 'couch', to_side: 'you', to_place: 'sunbeam', ...more }, board, { by: 'you', board, beats: [] } as unknown as Step<CatsBoard>)?.says;
  for (const kind of ['moves', 'leaves']) expect(says(kind, { sent_by: 'kevin', does: 'drives' })).toMatch(/^Loud Kevin drives Crumpet/);
  expect(says('moves', { sent_by: 'crumpet', does: 'sends' })).toMatch(/^Crumpet goes/);
});

// Two players in two matches found the list and the score at odds (2026-12-29): "It costs your house 18 points", and the score had gone from 7 to -2, for two cats had brought 9 on their way in, and
// the list was silent about them; "5 points for their house", and it had gone up by 8. Over whole matches: what the list says of a step is what the score did in it.
it('names in the list every point a score gains or loses', () => {
  const said = (lines: string[], house: string) => lines.reduce((n, l) => n + [...l.matchAll(new RegExp(`(\\d+) points? for ${house} house`, 'g'))].reduce((m, [, p]) => m + +p, 0) - [...l.matchAll(new RegExp(`costs ${house} house (\\d+)`, 'g'))].reduce((m, [, p]) => m + +p, 0), 0);
  for (const { id, steps } of matches as unknown as { id: string; steps: Step<CatsBoard>[] }[]) {
    steps.slice(1).forEach((step, i) => {
      const { board: was } = steps[i], lines = played(step, was, beatOf).flatMap(({ beat }) => beat.says ?? []);
      expect([id, step.n, said(lines, 'your'), said(lines, 'their'), lines]).toEqual([id, step.n, step.board.you.score - was.you.score, step.board.foe.score - was.foe.score, lines]);
    });
  }
});

// --- The last page -----------------------------------------------------------------------------------------------------------------------

// 23: it named the round with the most points, and the match had been decided before it; and one that the loser had made good again.
it('names the round that decided the match', () => {
  const named = (...stood: number[]) => turningOf(stood.map((n, i) => ({ round: i + 1, swing: n - (stood[i - 1] ?? 0) })), stood[stood.length - 1], stood.length);
  expect([named(0, 2, 0, -3, -11, -17, -17, -17, -20, -29), named(2, 0, 4, 3, 1, 5, 7, 9, -1, -2), named(-8, -6, 1, 3, 0, 2, -4, -6, -7, -9), named(4, 0, 2, 0, 1, 0, 2, 3, 1, 0)]).toEqual([5, 9, 7, null]);
});

const NAMES = { carnage: 'Maximum Carnage', landlord: 'The Landlord', mayhem: 'Princess Mayhem', mittens: 'Mittens', doctor: 'Doctor Naptime', kevin: 'Loud Kevin', hairball: 'Hairball', cinnamon: 'Cinnamon Bun', inkblot: 'Madam Inkblot', whiskers: 'Mister Whiskers', bartholomew: 'Bartholomew', snuggles: 'Sergeant Snuggles', dinners: 'Two Dinners', toby: 'Toby the Tubster' } as Record<string, string>;
const card = (id: string) => (NAMES[id] ? ({ key: id, name: NAMES[id] } as CatCard) : undefined);
const at = (more: object): House => ({ ...empty, counts: { couch: 0, sunbeam: 0, bowl: 0 }, points: { couch: 0, sunbeam: 0, bowl: 0, more: 0 }, sun_each: 2, bowl_each: 3, ...more }) as unknown as House;

// 24, critic-12a: it named the Landlord, who brought one point of seven, and not Maximum Carnage, who had beaten him.
it('names who won where without that the points would have gone the other way', () => {
  const [before, after] = [at({}), at({ score: 7, bowl: ['carnage', 'landlord'], counts: { couch: 0, sunbeam: 0, bowl: 2 }, points: { couch: 0, sunbeam: 0, bowl: 6, more: 1 } })].map((foe) => ({ you: at({}), foe }) as unknown as CatsBoard);
  const line = (cats: object, won: number) => tellOf({ round: 1, n: 1, place: 'bowl', winner: 'foe', best: 'carnage', other: 'landlord', swing: -7, before, after, beats: [], without: { cats, sick: {}, won } } as unknown as Round, card).line;
  expect(line({ landlord: -6 }, 7)).toMatch(/^Maximum Carnage beat The Landlord/);
  expect(line({ landlord: -6 }, 7)).not.toMatch(/gets them/);
});

/** A match of so many rounds, `foe` with so many points after each, and what each was told as. */
const story = (rounds: { foe: number; lead: string; answer: string; beats?: object[]; without?: object }[]) => [{ foe: 0 }, ...rounds].map((r, n) => ({
  n, undoes: null, board: { turn: n + 1, rounds: rounds.length, you: at({}), foe: at({ score: r.foe, points: { couch: 0, sunbeam: 0, bowl: 0, more: r.foe } }), trick: { by: 'foe' }, cards: Object.fromEntries(Object.keys(NAMES).map((id) => [id, card(id)])) },
  beats: 'lead' in r ? [{ kind: 'fight', winner: 'foe', lead: r.lead, answer: r.answer, place: 'couch', without: r.without ?? { cats: {}, sick: {}, won: 0 } }, ...(r.beats ?? [])] : [],
})) as unknown as Step<CatsBoard>[];
/** Whose head stands before the line of each round, when that round is told. */
const heads = (root: Element) => [...root.querySelectorAll<HTMLElement>('.cats-story-rounds button')].map((b) => { fireEvent(b, Object.assign(new MouseEvent('pointerover', { bubbles: true }), { pointerType: 'mouse' })); return root.querySelector('.cats-story-line .cats-story-cat')!.getAttribute('data-look'); });

type Home = Partial<Record<PlaceName, string[]>> & { score?: number; sick?: boolean };
/** What the last page says of a match of one round: `lead` won it or did not, in one step or more; `without` as the server says it. */
const told = (place: PlaceName, winner: Who, [best, other]: [string, string], was: [you: Home, foe: Home], ...steps: { is: [you: Home, foe: Home]; without?: object; beats?: object[] }[]) => {
  const house = (h: Home) => ({ ...at({ ...h, counts: Object.fromEntries((['couch', 'sunbeam', 'bowl'] as const).map((p) => [p, h[p]?.length ?? 0])) }), ...h });
  const stood = [was, ...steps.map((s) => s.is)].map(([you, foe], n) => ({ turn: n === steps.length ? 2 : 1, rounds: 1, you: house(you), foe: house(foe), trick: { by: 'foe' }, cards: Object.fromEntries(Object.keys(NAMES).map((id) => [id, card(id)])) }));
  const fight = { kind: 'fight', winner, place, ...(winner === 'foe' ? { lead: best, answer: other } : { lead: other, answer: best }) };
  const { container, unmount } = render(<Story onRound={() => {}} steps={stood.map((b, n) => ({ n, undoes: null, board: b, beats: n ? [{ ...(n === 1 ? fight : { kind: 'more' }), without: { cats: {}, sick: {}, ...steps[n - 1].without } }, ...(steps[n - 1].beats ?? [])] : [] })) as unknown as Step<CatsBoard>[]} />);
  const line = container.querySelector('.cats-story-line')!.textContent;
  unmount();
  return line;
};
const goes = (sent_by: string, side: Who, place: PlaceName, to_side: Who, to_place: PlaceName) => ['a', 'b', 'c'].map((cat) => ({ kind: 'moves', cat, sent_by, does: 'sends', side, place, to_side, to_place }));

// 24, critic-12a: the line of a round names the cat that made it go so, in whose house and at which place, and whose way it went.
it('the line of a round says who did it, in whose house, and whose way it went', () => {
  const three = ['a', 'b', 'c'];
  // who had others go: from where to where
  expect(told('bowl', 'foe', ['carnage', 'doctor'], [{}, { bowl: three }], { is: [{}, { score: 9, sunbeam: three }], without: { cats: { doctor: 0 } }, beats: goes('doctor', 'foe', 'bowl', 'foe', 'sunbeam') })).toMatch(/Doctor Naptime .*their bowl .*their sunbeam.* 9 points their way/);
  // who does it by lying there, the loser too, and for whom
  expect(told('couch', 'you', ['carnage', 'mittens'], [{}, { sunbeam: ['landlord'] }], { is: [{ couch: three }, { sunbeam: ['landlord'], score: 3 }], without: { cats: { landlord: 0 } } })).toMatch(/Maximum Carnage beat Mittens.*The Landlord .*them .*your couch.* their way/);
  expect(told('bowl', 'you', ['carnage', 'cinnamon'], [{}, {}], { is: [{ bowl: ['carnage'], score: 3 }, { bowl: ['cinnamon'], score: 5 }], without: { cats: { cinnamon: 2 } } })).toMatch(/Cinnamon Bun lost to Maximum Carnage, and .*their bowl.* their way/);
  expect(told('couch', 'foe', ['mayhem', 'mittens'], [{}, {}], { is: [{}, { score: 3 }], without: { cats: { mayhem: 0 } }, beats: [{ kind: 'points', cat: 'mayhem', side: 'foe', points: 3 }] })).toMatch(/Princess Mayhem .*them 3 points/);
  // whom he brought, and the place that was picked
  expect(told('couch', 'foe', ['bartholomew', 'mittens'], [{}, {}], { is: [{}, { score: 4 }], without: { cats: { bartholomew: 0 } }, beats: [{ kind: 'visits', cat: 'kevin', side: 'foe' }] })).toMatch(/Bartholomew .*Loud Kevin/);
  expect(told('couch', 'foe', ['whiskers', 'mittens'], [{}, {}], { is: [{}, { score: 4 }], without: { cats: { whiskers: 0 } }, beats: [{ kind: 'picks', place: 'sunbeam' }] })).toMatch(/they .*sunbeam/);
  // half of it or more: beside who won, for the winner and against him
  expect(told('bowl', 'foe', ['carnage', 'landlord'], [{}, {}], { is: [{}, { bowl: ['carnage', 'landlord'], score: 13 }], without: { cats: { landlord: -6 } } })).toMatch(/The Landlord lost to Maximum Carnage, and .*them/);
  expect(told('couch', 'you', ['carnage', 'mittens'], [{}, { sunbeam: ['landlord'] }], { is: [{ couch: three }, { sunbeam: ['landlord'], score: 3 }], without: { cats: { landlord: -1 } } })).toMatch(/The Landlord/);
  // nobody but who won: where they lie; and who went home though he lost
  expect(told('bowl', 'foe', ['carnage', 'mittens'], [{}, {}], { is: [{}, { bowl: ['carnage', 'mittens'], score: 6 }] })).toMatch(/Maximum Carnage beat Mittens.*their bowl.* their way/);
  expect(told('sunbeam', 'you', ['carnage', 'mittens'], [{}, {}], { is: [{ sunbeam: ['carnage'] }, { sunbeam: ['mittens'], score: 2 }] })).toMatch(/but Mittens .*their sunbeam/);
  // a bowl that has not enough: whose, who made it so, or that it was so before; and one that is well again
  const full = { bowl: [...three, 'x'] }, ill = { bowl: [...three, 'x', 'hairball'], score: -5, sick: true };
  expect(told('bowl', 'foe', ['carnage', 'hairball'], [full, {}], { is: [ill, {}], without: { sick: { you: 3 } }, beats: [{ kind: 'fills', cat: 'hairball', side: 'you' }] })).toMatch(/Hairball,? .*your bowl.* sick.* 5 points their way/);
  expect(told('couch', 'foe', ['carnage', 'mittens'], [{ ...ill, score: 0 }, {}], { is: [ill, {}], without: { sick: { you: 3 } } })).toMatch(/: everybody .*your bowl is sick/);
  expect(told('couch', 'foe', ['carnage', 'mittens'], [{ ...ill, score: 0 }, {}], { is: [{ score: 12 }, {}], without: { sick: { you: -1 } } })).toMatch(/nobody .*your bowl.* sick.* your way/);
  // 28: "Sergeant Snuggles makes room for two more at your bowl. 22 points their way": what a cat did for your house until then is no reason why the round went theirs
  expect(told('bowl', 'you', ['doctor', 'dinners'], [{ bowl: [...three, 'snuggles'], score: 22 }, {}], { is: [{ sunbeam: [...three, 'snuggles'] }, { score: 2 }], without: { cats: { snuggles: 4 } }, beats: goes('doctor', 'you', 'bowl', 'you', 'sunbeam') })).toMatch(/Doctor Naptime .*your bowl .*your sunbeam.* 24 points their way/);
  // 28, X3: "Toby the Tubster counts as two cats in your sunbeam. 7 points your way": he had made the bowl sick until then, and the Doctor sent them all out of it
  expect(told('couch', 'foe', ['carnage', 'doctor'], [{ bowl: [...three, 'toby'], score: -5, sick: true }, {}], { is: [{ sunbeam: [...three, 'toby'], score: 5 }, { score: 3 }], without: { cats: { toby: -11, doctor: 1 }, sick: { you: -13 } }, beats: goes('doctor', 'you', 'bowl', 'you', 'sunbeam') })).toMatch(/Doctor Naptime .*your bowl .*your sunbeam.* 7 points your way/);
  // 29, G9: "Princess Mayhem beat The Cat Burglar for the bowl. 18 points their way": she had traded two bowls, and without that the full one had cost as much
  expect(told('bowl', 'you', ['mayhem', 'carnage'], [{ bowl: [...three, 'x'], score: 12 }, {}], { is: [{ bowl: ['mayhem', 'carnage'], score: 6 }, { bowl: [...three, 'x'], score: 12 }], beats: goes('mayhem', 'you', 'bowl', 'foe', 'bowl') })).toMatch(/Princess Mayhem won against Maximum Carnage, and traded .*both bowls.* 18 points their way/);
  // 29, H7: "Mister Whiskers beat Cinnamon Bun for the couch": he was led for the bowl, and the winner picked
  // 29, T9: "Eclipse makes each cat in their sunbeam worth less. 1 point your way": of the two that had met neither was named
  expect(told('sunbeam', 'you', ['doctor', 'mittens'], [{}, { couch: ['landlord'] }], { is: [{ sunbeam: ['doctor'], score: 1 }, { couch: ['landlord'] }], without: { cats: { landlord: 0 } } })).toMatch(/Doctor Naptime beat Mittens/);
  const none = boardOf({}), picked: Round = { round: 4, n: 1, led: 'bowl', place: 'couch', winner: 'foe', best: 'whiskers', other: 'cinnamon', swing: 0, before: none, after: none, beats: [{ kind: 'picks', place: 'couch' } as never], without: { cats: {}, sick: {} } };
  expect(tellOf(picked, (id) => card(id) as unknown as CatCard).line).toBe('Mister Whiskers beat Cinnamon Bun for the bowl, and they picked the couch');
  // 29, H4: Kevin's four cats were told, and not the one that the winner took, who turned the match
  const took: Round = { ...picked, place: 'bowl', winner: 'you', best: 'inkblot', other: 'kevin', swing: -2, beats: [...goes('kevin', 'you', 'bowl', 'you', 'couch'), { kind: 'moves', cat: 'toby', sent_by: 'inkblot', does: 'takes', side: 'foe', place: 'bowl', to_side: 'you', to_place: 'bowl' }] as never, without: { cats: { kevin: 4 }, sick: {} } };
  expect(tellOf(took, (id) => card(id) as unknown as CatCard).line).toBe('Loud Kevin lost to Madam Inkblot, and sent 3 cats from your bowl to your couch. Madam Inkblot took Toby the Tubster from their bowl to your bowl');
  // the winner had something more to choose: both together
  expect(told('couch', 'you', ['inkblot', 'landlord'], [{}, {}], { is: [{ score: 2, bowl: ['landlord'] }, {}], without: { cats: { landlord: -9 } } }, { is: [{ score: 6, bowl: ['landlord'] }, {}] })).toMatch(/The Landlord lost to .*, and .* 6 points your way/);
});

// 24: the Doctor sent ten cats away, and another cat looked down on it; and Princess Mayhem traded a couch of three away in round 2 and Mittens ran off in round
// 6, and the page that said who had won showed neither.
it('before the line of a round is the head of the cat it tells of, also where cats changed houses and nobody got points', () => {
  const sends = (sent_by: string, to_side: Who) => ['a', 'b', 'c'].map((cat) => ({ kind: 'moves', cat, sent_by, does: 'sends', side: 'foe', place: 'bowl', to_side, to_place: 'sunbeam' }));
  const { container } = render(<Story onRound={() => {}} steps={story([
    { foe: 5, lead: 'carnage', answer: 'doctor', beats: sends('doctor', 'foe'), without: { cats: { doctor: 0 }, sick: {}, won: 5 } }, { foe: 5, lead: 'mayhem', answer: 'mittens', beats: sends('mayhem', 'you') },
    { foe: 5, lead: 'mayhem', answer: 'mittens', beats: [{ kind: 'leaves', cat: 'mittens', side: 'you' }] }, { foe: 5, lead: 'mayhem', answer: 'mittens' }])} />);
  expect(heads(container)).toEqual(['doctor', 'mayhem', 'mittens', 'mayhem']);
  container.querySelectorAll('.cats-story-rounds button').forEach((round, i) => {
    fireEvent(round, Object.assign(new MouseEvent('pointerover', { bubbles: true }), { pointerType: 'mouse' }));
    expect(container.querySelector('.cats-story-line')!.textContent).toMatch(new RegExp(`^Round ${i + 1}: .*${NAMES[heads(container)[i]!]}`));
  });
});

// "Round 6 cost you the most" hung beside a ring round 8 (a player, 2026-12-29): one page names one round.
it('rings the round that the line beside it names, and tells of it', () => {
  const steps = story([2, 3, 9, 1].map((foe) => ({ foe, lead: 'carnage', answer: 'landlord' }))), { container, rerender } = render(<Story steps={steps} onRound={() => {}} />);
  const named = () => [container.querySelector('[data-turned]')?.getAttribute('aria-label')?.match(/\d+/)?.[0], container.querySelector('.cats-story-line b')?.textContent];
  expect(named()).toEqual(['3', 'Round 3']);
  rerender(<Story steps={steps} onRound={() => {}} dearest={2} />);
  expect(named()).toEqual(['2', 'Round 2']);
});

// A finger reads a round first, and goes back to the one it has read.
it('a finger reads the rounds, and goes back to the one it has read', () => {
  const back = vi.fn(), { container } = render(<Story steps={story([2, 3, 9].map((foe) => ({ foe, lead: 'carnage', answer: 'landlord' })))} onRound={back} />), line = () => container.querySelector('.cats-story-line')!;
  container.querySelector('.cats-story-rounds')!.getBoundingClientRect = () => ({ left: 0, width: 300 }) as DOMRect;
  const first = line().textContent, x = first?.startsWith('Round 1') ? 150 : 50, on = container.querySelectorAll('.cats-story-rounds button')[Math.floor(x / 100)];
  fireEvent(on, Object.assign(new MouseEvent('pointerdown', { bubbles: true, clientX: x }), { pointerType: 'touch' }));
  fireEvent.click(on);
  expect(line().textContent).not.toBe(first);
  expect(back).not.toHaveBeenCalled();
  fireEvent.click(line());
  expect(back).toHaveBeenCalledTimes(1);
});

// 29, S4: their number stood at 13 for two rounds, and the bowl beside it said 11 and the paw +3. Five points were counted up to 13 while one more came; both were due in one
// moment, the clock dropped the fraction of a millisecond between them, and the 13 came last.
it('a point that comes close behind others is not taken back by them', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
  const cards = cardsOf('bun', 'lord'), of = (foe: number) => boardOf({ cards }, { score: 9 }, { score: foe }), table = { over: null, lookingBack: false, beatMs: 700, coming: null } as never;
  const lies = (cat: string, side: Who, more: object) => ({ kind: 'lies', cat, side, place: 'bowl', set: {}, ...more }) as never;
  const { result, rerender } = renderHook(({ board, beat, late }: { board: CatsBoard; beat: never | null; late: number }) => useCounting(room, board, table, beat, late, { current: null }), { initialProps: { board: of(8), beat: null, late: 0 } as never });
  const goes = async (ms: number) => act(async () => void vi.advanceTimersByTime(ms));
  rerender({ board: of(13), beat: lies('bun', 'foe', { gains: { foe: [['bun', { bowl: 5 }]] } }), late: 200 } as never);
  await goes(400.4);
  rerender({ board: of(14), beat: lies('lord', 'you', { gains: { you: [] } }), late: 200 } as never);
  await goes(3000);
  expect(result.current.scores.foe).toBe(14);
});

// 29: the points of a round fly to the number of the house, which goes up as they arrive. However one hurries, and whether one looks back, it ends as the score is.
it('the number of a house is its score once all has come, hurried on or not', async () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
  const fx = { current: null }, at = room, lies = (cat: string, takes: string, set: object, both: object) => ({ kind: 'lies', cat, side: 'you', place: 'bowl', takes, set, both }) as never;
  const board0 = boardOf({ cards: cardsOf('a', 'b', 'c') }, { score: 3 }, { score: 9 }), board1 = boardOf({ cards: cardsOf('a', 'b', 'c') }, { score: 9 }, { score: 6 }), board2 = boardOf({ cards: cardsOf('a', 'b', 'c') }, { score: 11 }, { score: 6 });
  const table = { over: null, lookingBack: false, beatMs: 700, coming: null } as never, one = lies('a', 'b', { 'you.score': 9 }, [{ cat: 'b', set: { 'you.score': 6 }, gains: { you: [['b', { bowl: 3 }]] } }, { cat: 'a', set: { 'you.score': 9 }, gains: { you: [['a', { bowl: 3 }]] } }]);
  const { result, rerender } = renderHook(({ board, beat, late, back }: { board: CatsBoard; beat: never | null; late: number; back?: boolean }) => useCounting(at, board, { ...(table as object), lookingBack: !!back } as never, beat, late, fx), { initialProps: { board: board0, beat: null, late: 0 } as never });
  const goes = async (ms: number) => act(async () => void vi.advanceTimersByTime(ms)), numbers = () => [result.current.scores.you, result.current.scores.foe];
  expect(numbers()).toEqual([3, 9]);
  rerender({ board: board1, beat: one, late: 500 } as never);
  await goes(400);
  expect(numbers()).toEqual([3, 9]);
  await goes(300);
  expect(numbers()[1]).toBe(6);
  rerender({ board: board2, beat: null, late: 0 } as never); // the next is there while the last points still fly
  await goes(2000);
  expect(numbers()).toEqual([11, 6]);
  rerender({ board: board0, beat: null, late: 0, back: true } as never);
  expect(numbers()).toEqual([3, 9]);
});
