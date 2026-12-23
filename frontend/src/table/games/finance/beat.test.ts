import { describe, expect, it } from 'vitest';
import { played } from '../../beats';
import { insideOf } from '../../Log';
import type { Step } from '../../types';
import { beat, inOrder } from './beat';
import finance from './index';
import sound from './sound';
import type { FinanceBoard } from './types';

/** Your Stag and Bull Calf (which owes 2) against their Fox, and what a move does to them. */
const before = {
  cards: {
    stag: { name: 'Stag', called: 'Stag', side: 'you', attack: 2, health: 4, debt: 0 }, calf: { name: 'Bull Calf', called: 'Bull Calf', side: 'you', attack: 2, health: 5, debt: 2 },
    fox: { name: 'Fox', called: 'their Fox', side: 'foe', attack: 3, health: 2, debt: 1 },
  },
  you: { capital: 20, bill: 6, floor: ['stag', 'calf'], fixtures: [], face_down: [], hand: [], discard: [] }, foe: { capital: 20, bill: 3, floor: ['fox'], fixtures: [], face_down: [], hand: [], discard: [] },
} as unknown as FinanceBoard;
const shown = (by: 'you' | 'foe', ...beats: object[]) => played({ n: 1, by, kind: 'play', source: null, undoes: null, beats, board: before } as unknown as Step<FinanceBoard>, before, beat);

describe('what happened inside a move', () => {
  it('names a Trader from your side, whoever did it', () => {
    const says = (by: 'you' | 'foe') => shown(by, { what: 'clash', attacker: 'fox', blocker: 'stag', there: 3, back: 2 })[0].beat.says;
    expect(says('foe')).toBe('Their Fox hits your Stag for 3 and takes 2');
    expect(says('you')).toBe(says('foe'));
  });
  it('sends the slips of the Debt that is paid, and of no Debt that is not', () => {
    const [dies, pays] = shown('foe', { what: 'leave', id: 'calf', to: 'discard', debt: 2 }, { what: 'capital', seat: 'you', n: -2, why: 'due', by: 'calf' });
    expect(dies.beat.owes).toEqual([{ id: 'calf', n: 2 }]);
    expect(pays.board.you.capital).toBe(18);
    expect(shown('foe', { what: 'leave', id: 'calf', to: 'excused', debt: 2 })[0].beat.owes).toEqual([]);
    expect(shown('you', { what: 'bill', seat: 'you', rate: 3 }, { what: 'capital', seat: 'you', n: -6, why: 'rate' })[0].beat.owes).toEqual([{ id: 'calf', n: 6 }]);
  });
  // A builder's film, 2026-12-23: two who had killed each other stood there dead until the third blow had fallen.
  it('whoever dies of a clash bursts before the next blow; not one who does something first', () => {
    const clash = (a: string, b: string) => [{ what: 'clash', attacker: a, blocker: b, there: 9, back: 9 }, { what: 'hurt', id: b, n: 9, by: a }, { what: 'hurt', id: a, n: 9, by: b }];
    const goes = (id: string) => [{ what: 'leave', id, to: 'discard' }, { what: 'capital', why: 'due', by: id, n: -1, seat: 'you' }], stings = { what: 'capital', why: 'Hedgehog', by: 'hedgehog', n: -2, seat: 'foe' };
    const told = [...clash('fox', 'stag'), ...clash('bull', 'hedgehog'), { what: 'capital', why: 'attack', by: 'hawk', n: -3, seat: 'foe' }, ...goes('fox'), ...goes('stag'), ...goes('bull'), stings, ...goes('hedgehog')];
    const short = inOrder(told as Parameters<typeof inOrder>[0], false).map((r) => (r.what === 'clash' ? `${String(r.attacker)}>${String(r.blocker)}` : r.what === 'leave' ? `${r.id} dies` : r.why === 'due' ? null : r.what === 'capital' ? `${r.by} strikes` : null)).filter(Boolean);
    expect(short).toEqual(['fox>stag', 'fox dies', 'stag dies', 'bull>hedgehog', 'bull dies', 'hawk strikes', 'hedgehog strikes', 'hedgehog dies']);
  });
  // A player's second evening, 2026-12-23: Whale sent Magpie and Vulture back to a hand, and the record said "Gone: Magpie, Vulture, Lemming (3)".
  it('does not call a Trader gone that went back to their hand; a token is', () => {
    const cards = { ...before.cards, lem: { name: 'Lemming', called: 'their Lemming', side: 'foe', attack: 1, health: 1, debt: 0, token: true } };
    const was = { ...before, cards, foe: { ...before.foe, floor: ['fox', 'lem'], discard: [] }, you: { ...before.you, discard: [] } } as unknown as FinanceBoard;
    const is = { ...was, cards: Object.fromEntries(Object.entries(cards).filter(([id]) => id !== 'fox' && id !== 'lem')), foe: { ...was.foe, floor: [] } } as unknown as FinanceBoard;
    const says = (...beats: object[]) => insideOf({ n: 1, by: 'you', kind: 'play', label: '', source: null, targets: [], placement: null, undoes: null, beats, board: is } as unknown as Step, was, finance, {} as never).map((l) => l.says);
    expect(says({ what: 'leave', id: 'fox', to: 'hand', debt: 0 }, { what: 'leave', id: 'lem', to: 'hand', debt: 0 })).toEqual(['Their Fox goes back to hand; their Lemming is gone']);
    expect(says()).toEqual(['Gone: Lemming']);
  });
  it('tells what happens to several at once in one beat, and to one twice in two', () => {
    const crash = shown('you', { what: 'hurt', id: 'stag', n: 3 }, { what: 'hurt', id: 'calf', n: 3 }, { what: 'hurt', id: 'fox', n: 3 });
    expect(crash.map(({ beat: b }) => [b.targets, b.says])).toEqual([[['stag', 'calf', 'fox'], 'Your Stag, your Bull Calf and their Fox take 3 damage']]);
    expect(['stag', 'calf', 'fox'].map((c) => crash[0].board.cards[c].health)).toEqual([1, 2, -1]);
    expect(shown('you', { what: 'hurt', id: 'stag', n: 1 }, { what: 'hurt', id: 'calf', n: 2 })[0].beat.says).toBe('Your Stag takes 1 damage; your Bull Calf takes 2 damage');
    const grows = (...ids: string[]) => shown('you', ...ids.map((id) => ({ what: 'grow', id, attack: 1, health: 1 }))).map(({ beat: b }) => b.targets);
    expect(grows('stag', 'calf')).toEqual([['stag', 'calf']]);
    expect(grows('stag', 'calf', 'stag', 'calf')).toEqual([['stag', 'calf'], ['stag', 'calf']]);
    expect(shown('foe', { what: 'clash', attacker: 'fox', blocker: 'stag', there: 3, back: 2 }, { what: 'hurt', id: 'stag', n: 3 }, { what: 'hurt', id: 'fox', n: 2 }).length).toBe(1);
  });
  // Hawk and Cheetah killed each other with one blow, and Hawk stood there with -4 Health for 1.2 s after she had burst, 2026-12-23.
  it('bursts all who die together at once, on both sides, and takes what each side owed at once', () => {
    const cards = { ...before.cards, stag: { ...before.cards.stag, debt: 1 } }, was = { ...before, cards } as unknown as FinanceBoard;
    const leave = (id: string, debt: number, seat: string) => [{ what: 'leave', id, to: 'discard', debt }, ...(debt ? [{ what: 'capital', seat, n: -debt, why: 'due', by: id }] : [])];
    const told = played({ n: 1, by: 'foe', kind: 'play', source: null, undoes: null, beats: [...leave('stag', 1, 'you'), ...leave('calf', 2, 'you'), ...leave('fox', 1, 'foe')], board: was } as unknown as Step<FinanceBoard>, was, beat);
    expect(told.map(({ beat: b }) => b.says)).toEqual(['Your Stag, your Bull Calf and their Fox die', 'loses 3 Capital for the Debt of your Stag and your Bull Calf', 'loses 1 Capital for the Debt of their Fox']);
    expect(told[0].beat.owes).toEqual([{ id: 'stag', n: 1 }, { id: 'calf', n: 2 }, { id: 'fox', n: 1 }]);
    expect([told[0].board.you.floor, told[0].board.foe.floor, told[1].board.you.capital]).toEqual([[], [], 17]);
  });
  // Whale was let go over the street and was not there until it had sent the others home, 2026-12-23.
  it('has a Trader that is played stand there before what it does, as it came', () => {
    const cards = { ...before.cards, whale: { name: 'Whale', kind: 'trader', cost: 6, attack: 5, health: 7 } }, was = { ...before, cards, you: { ...before.you, hand: ['whale'], discard: [], cash: 9 }, foe: { ...before.foe, discard: [] } } as unknown as FinanceBoard;
    const tell = (floor: string[], ...beats: object[]) => played({ n: 1, by: 'you', kind: 'play', source: 'whale', undoes: null, beats: [{ what: 'cash', seat: 'you', n: -6 }, { what: 'play', id: 'whale', seat: 'you' }, { what: 'come', id: 'whale', seat: 'you' }, ...beats],
      board: { ...was, cards: { ...cards, whale: { ...cards.whale, attack: 7, health: 7, debt: 2 } }, you: { ...was.you, hand: [], floor } } } as unknown as Step<FinanceBoard>, was, beat);
    const [comes, home, owes] = tell(['stag', 'calf', 'whale'], { what: 'leave', id: 'fox', to: 'hand', debt: 0 }, { what: 'debt', id: 'whale', n: 2 });
    expect([comes.beat.kind, comes.board.you.floor, comes.board.you.hand, comes.board.you.cash, comes.board.foe.floor]).toEqual(['come', ['stag', 'calf', 'whale'], [], 3, ['fox']]);
    expect([comes.board.cards.whale.attack, comes.board.cards.whale.debt, home.beat.kind]).toEqual([5, 0, 'home']);
    expect([owes.board.cards.whale.attack, owes.board.cards.whale.debt]).toEqual([7, 2]);
    expect(tell(['stag', 'calf'], { what: 'leave', id: 'whale', to: 'discard', debt: 0 }).map(({ beat: b }) => b.kind)).toEqual(['come', 'burst']); // it dies as it comes, and is seen to
    expect(tell(['stag', 'calf', 'whale'])).toEqual([]);
  });
  // Their Pike was pumped and struck while it was still coming down, 2026-12-23.
  it('has a Trader of theirs that is played stand there, and be paid for, before they do anything else', () => {
    const pike = { name: 'Pike', called: 'their Pike', side: 'foe', kind: 'trader', cost: 5, attack: 4, health: 4, debt: 0 }, was = { ...before, foe: { ...before.foe, cash: 6 } } as unknown as FinanceBoard;
    const [comes, ...more] = played({ n: 1, by: 'foe', kind: 'play', source: 'pike', undoes: null, beats: [{ what: 'cash', seat: 'foe', n: -5 }, { what: 'play', id: 'pike', seat: 'foe' }, { what: 'come', id: 'pike', seat: 'foe' }],
      board: { ...was, cards: { ...was.cards, pike }, foe: { ...was.foe, cash: 1, floor: ['fox', 'pike'] } } } as unknown as Step<FinanceBoard>, was, beat);
    expect([more.length, comes.beat.kind, comes.board.foe.floor, comes.board.foe.cash]).toEqual([0, 'come', ['fox', 'pike'], 1]);
    expect(comes.beat.lasts! * 390).toBeGreaterThan(700); // ms at the usual pace: down on its weight, and full of air
  });
  // The purse said 3 until the order had done all it does, 2026-12-23.
  it('pays for an order as it is let go', () => {
    const saw = { name: 'Buyout', kind: 'order', draw: 'buyout', cost: 3 }, was = { ...before, cards: { ...before.cards, saw }, you: { ...before.you, hand: ['saw'], cash: 4 } } as unknown as FinanceBoard;
    const [goes, dies] = played({ n: 1, by: 'you', kind: 'play', source: 'saw', undoes: null, beats: [{ what: 'cash', seat: 'you', n: -3 }, { what: 'play', id: 'saw', seat: 'you', aims: ['fox'] }, { what: 'leave', id: 'fox', to: 'discard', debt: 0 }], board: { ...was, you: { ...was.you, hand: [], cash: 1 } } } as unknown as Step<FinanceBoard>, was, beat);
    expect([goes.beat.kind, goes.beat.at, goes.board.you.cash, goes.board.you.hand, dies.beat.kind]).toEqual(['throw', ['fox'], 1, [], 'burst']);
  });
  // Poison Pill was told attacker by attacker, each "+3" and then "-3" Attack, 2026-12-23.
  it('has an order that lay face down go at all it is for, and tells what it does to them at once', () => {
    const pill = { name: 'Poison Pill', kind: 'order', draw: 'poison-pill' };
    const told = played({ n: 1, by: 'you', kind: 'attack', source: null, undoes: null, beats: [{ what: 'spring', id: 'pill', card: 'Poison Pill', seat: 'foe', at: 'stag' }, ...['stag', 'calf'].flatMap((id) => [{ what: 'debt', id, n: 3 }, { what: 'now', id, attack: -3, health: 0 }])],
      board: { ...before, cards: { ...before.cards, pill } } } as unknown as Step<FinanceBoard>, { ...before, foe: { ...before.foe, face_down: ['pill'] } } as unknown as FinanceBoard, beat);
    expect(told.map(({ beat: b }) => [b.kind, b.at ?? b.targets])).toEqual([['spring', ['stag', 'calf']], ['air', ['stag', 'calf']]]);
    expect(told[1].beat.says).toBe('Your Stag and your Bull Calf have 3 more Debt, and no Attack from it this turn');
    expect(['stag', 'calf'].map((c) => [told[1].board.cards[c].attack, told[1].board.cards[c].debt])).toEqual([[2, 3], [2, 5]]);
  });
  // Riptide took one of four attackers and their banner went on saying "26, -4", 2026-12-23.
  it('no longer foretells what an attack does once an order has sprung on it', () => {
    const lined = { ...before, attack: { done: true, line: ['stag', 'calf'], blocks: {}, may_block: {}, as_it_stands: { foe: { capital: 16 } } } } as unknown as FinanceBoard;
    const [springs] = played({ n: 1, by: 'you', kind: 'attack', source: null, undoes: null, beats: [{ what: 'spring', id: 'wave', card: 'Riptide', seat: 'foe', at: 'stag' }, { what: 'leave', id: 'stag', to: 'hand', debt: 0 }], board: before } as unknown as Step<FinanceBoard>, lined, beat);
    expect([springs.board.attack?.line, springs.board.attack?.as_it_stands]).toEqual([['stag', 'calf'], null]);
  });
  it('has a Trader of yours that goes back to your hand wait there from that moment on', () => {
    const [home] = shown('foe', { what: 'leave', id: 'stag', to: 'hand', debt: 0 });
    expect([home.board.you.floor, home.board.you.hand]).toEqual([['calf'], ['stag']]);
  });
  // The critic's evening, 2026-12-23: the bull rammed the hedgehog and the banner fell to 0 with nobody near it; then the hedgehog burst, and the loser got a +1.
  it('has who tramples go on through its blocker into the banner, and nothing come after the last blow', () => {
    const fight = [{ what: 'clash', attacker: 'stag', blocker: 'fox', there: 30, back: 1 }, { what: 'hurt', id: 'fox', n: 30, by: 'stag' }, { what: 'hurt', id: 'stag', n: 1, by: 'fox' }, { what: 'capital', seat: 'foe', n: -20, why: 'attack', by: 'stag' },
      { what: 'leave', id: 'fox', to: 'discard', debt: 1 }, { what: 'capital', seat: 'foe', n: -1, why: 'due', by: 'fox' }, { what: 'grow', id: 'calf', attack: 1, health: 1 }];
    const told = (left: number) => played({ n: 1, by: 'you', kind: 'attack', source: null, undoes: null, beats: fight, board: { ...before, foe: { ...before.foe, capital: left, floor: [] } } } as unknown as Step<FinanceBoard>, { ...before, foe: { ...before.foe, capital: left + 21 } } as FinanceBoard, beat).map(({ beat: b }) => [b.kind, b.struck ?? null, b.ends ?? null]);
    expect(told(4)).toEqual([['blow', 'fox', null], ['burst', null, null], ['capital', null, false], ['blow', 'foe', false], ['grow', null, null]]);
    expect(told(0)).toEqual([['blow', 'fox', null], ['burst', null, null], ['capital', null, false], ['blow', 'foe', true]]);
  });
  it('does not call a Trader dead that was merged into another', () => {
    const [joins, grows] = shown('you', { what: 'leave', id: 'calf', to: 'discard', debt: 0, into: 'stag' }, { what: 'grow', id: 'stag', attack: 1, health: 3 });
    expect(joins.beat.kind).toBe('join');
    expect(joins.board.you.floor).toEqual(['stag', 'calf']);
    expect(grows.board.you.floor).toEqual(['stag']);
  });
  // Their loan was a stroke of the pump as it was made and another as the air went in, a blow at the banner was a slam and a fall of Capital, 2026-12-23.
  it('is heard once for each thing', () => {
    const step = (by: 'you' | 'foe', kind: string) => ({ n: 1, by, kind, source: null, beats: [], board: before }) as unknown as Step<FinanceBoard>;
    const hears = (by: 'you' | 'foe', kind: string, b?: object) => sound.hears!({ is: b ? 'beat' : 'move', step: step(by, kind), beat: b, before, after: before, usual: [] } as never)?.map((cue) => cue.voice) ?? [];
    expect([hears('foe', 'borrow'), hears('foe', 'borrow', { kind: 'air', much: 1 })]).toEqual([[], ['pump2']]);
    expect(hears('foe', 'attack', { kind: 'capital', good: false })).toEqual([]); // the blow that takes it is heard
    expect(hears('you', 'play', { kind: 'throw', at: ['fox'] })).toEqual([]); // and so is what it does to them
    expect(hears('you', 'attack', { kind: 'home', targets: [], burst: ['lem'] })).toEqual([]); // a token bursts: nothing gets back to a hand
  });
});
