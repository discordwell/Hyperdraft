import { describe, expect, it } from 'vitest';
import { played } from '../../beats';
import { insideOf } from '../../Log';
import { PACE_MS, tellingOf } from '../../pace';
import type { Step } from '../../types';
import { beat, inOrder } from './beat';
import { bangsOf, takenAt } from './blow';
import { goesOn, nthIn } from './goes';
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
  // A critic's third evening on Hard, 2026-12-24: the clock that decided the match flew over and did not ring, and nobody saw why he attacked again.
  it('After Hours wakes him, and Bluff is seen on who may not block', () => {
    const [wakes] = shown('foe', { what: 'ready', id: 'fox' }), [barred] = shown('you', { what: 'now', id: 'fox', attack: 0, health: 0, words: ['no block'] });
    expect([wakes.beat.kind, wakes.beat.says, wakes.board.cards.fox.spent]).toEqual(['wake', 'Their Fox is ready again', false]);
    expect([barred.beat.kind, barred.beat.says, barred.board.cards.fox.cannot_block_this_turn]).toEqual(['barred', 'Their Fox cannot block this turn', true]);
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
  // A critic, 2026-12-23: the Crash on which the match turned fell apart into five small ones, 4.7 s, because their Vulture ate after each; in between
  // a dove hung there for 2.4 s with 0 Health and a groundhog for 3.5 s with -1, alive and smiling.
  describe('a Crash', () => {
    /** `dying` of yours with 1 Debt each, by turns with theirs, and those who live on dead ones, as the rules tell it: one after another, each with all it sets off. */
    const crash = (dying: number, by: 'you' | 'foe', eaters: string[] = ['vulture'], theirs = 0) => {
      const ids = Array.from({ length: dying }, (_, i) => `d${i}`), side = (i: number) => (i < theirs ? 'foe' : 'you'), body = (id: string, who: string, health: number, debt = 0) => [id, { name: id, called: who === 'foe' ? `their ${id}` : id, side: who, kind: 'trader', attack: 2, health, debt }];
      const card = { name: 'Crash', kind: 'order', draw: 'crash', cost: 4 }, all = Object.fromEntries([...ids.map((id, i) => body(id, side(i), 2, 1)), ...eaters.map((id) => body(id, 'foe', 9))]);
      const was = { ...before, cards: all, you: { ...before.you, floor: ids.filter((_, i) => side(i) === 'you') }, foe: { ...before.foe, floor: [...eaters, ...ids.filter((_, i) => side(i) === 'foe')], hand_size: 3, cash: 6 } } as unknown as FinanceBoard;
      const beats = [{ what: 'cash', seat: by, n: -4 }, { what: 'play', id: 'crash', seat: by, aims: [] }, ...[...ids, ...eaters].map((id) => ({ what: 'hurt', id, n: 3 })), { what: 'dead', ids },
        ...ids.flatMap((id, i) => [{ what: 'leave', id, to: 'discard', debt: 1 }, { what: 'capital', seat: side(i), n: -1, why: 'due', by: id }, ...eaters.map((e) => (e === 'grizzly' ? { what: 'capital', seat: 'you', n: -3, why: 'Grizzly', by: e } : { what: 'grow', id: e, attack: 1, health: 1 }))])];
      const end = { ...was, cards: { ...Object.fromEntries(eaters.map((id) => [id, all[id]])), crash: card }, you: { ...was.you, floor: [], discard: ids }, foe: { ...was.foe, floor: eaters } } as unknown as FinanceBoard;
      const steps = [{ n: 0, by: null, kind: 'deal', source: null, targets: [], placement: null, beats: [], undoes: null, label: '', board: was }, { n: 1, by, kind: 'play', source: 'crash', targets: [], placement: null, undoes: null, label: '', beats, board: end }] as unknown as Step<FinanceBoard>[];
      const told = tellingOf(steps, 1, { beat, about: finance.about, dies: finance.dies }, { others: (s) => s?.by === 'foe', read: () => true, waited: 0 });
      return { told: told.inside, ms: told.beats.map((b) => Math.round(b * PACE_MS)) };
    };
    it('is one thing: they are struck, they all burst, one tear, and whoever eats is told of all of it once', () => {
      const { told } = crash(4, 'foe');
      expect(told.map(({ beat: b }) => b.kind)).toEqual(['throw', 'hurt', 'burst', 'capital', 'grow']);
      const [, hurt, burst, tear, sum] = told;
      expect([hurt.beat.goes, burst.beat.burst]).toEqual([['d0', 'd1', 'd2', 'd3'], ['d0', 'd1', 'd2', 'd3']]);
      expect([burst.beat.eats, burst.board.you.floor]).toEqual([[{ id: 'vulture', of: 4 }], []]);
      expect([tear.beat.says, tear.board.you.capital]).toEqual(['loses 4 Capital for the Debt of your d0, your d1, your d2 and your d3', 16]);
      expect([sum.beat.says, sum.board.cards.vulture.health]).toEqual(['Their vulture gets +4/+4', 9 - 3 + 4]);
    });
    it('is over in about 2.4 s, however many die and whoever eats', () => {
      for (const by of ['you', 'foe'] as const) for (const n of [3, 5, 8, 15]) for (const eaters of [['vulture'], ['vulture', 'grizzly']]) for (const theirs of [0, 2]) {
        const { told, ms } = crash(n, by, eaters, theirs), all = ms.reduce((a, b) => a + b, 0), burst = told.findIndex(({ beat: b }) => b.kind === 'burst');
        expect(all, `${n} die, ${by} play it, ${eaters} beside them: ${ms}`).toBeLessThan(eaters.length > 1 ? 2750 : 2600); // who takes for the dead does it himself, after them
        expect(ms[burst - 1]).toBeLessThan(320); // nobody hangs there alive with nothing left
        const at = bangsOf(told[burst].beat, ms[burst]), apart = at.slice(1).map((t, i) => t - at[i]);
        expect(Math.max(...apart)).toBeLessThan(215);
        expect(ms[burst] - at[at.length - 1]).toBeGreaterThan(230); // the slips of the last one get there with the others
      }
    });
    // Grizzly's 3 Capital flew out of the dead as red slips, like their Debt, and nobody saw that a card had done it; a critic, 2026-12-24.
    it('takes what the dead owe in one tear, and then what somebody takes for them, by himself', () => {
      const { told } = crash(3, 'foe', ['grizzly']);
      expect(told.map(({ beat: b }) => b.kind)).toEqual(['throw', 'hurt', 'burst', 'capital', 'capital']);
      expect(told[2].beat.owes).toEqual([{ id: 'd0', n: 1 }, { id: 'd1', n: 1 }, { id: 'd2', n: 1 }]);
      expect([told[3].beat.says, told[3].beat.lost, told[3].beat.source]).toEqual(['loses 3 Capital for the Debt of your d0, your d1 and your d2', 3, 'you']);
      expect([told[4].beat.says, told[4].beat.lost, told[4].beat.source, told[4].beat.doers]).toEqual(['loses 9 Capital to their grizzly', 9, 'grizzly', ['grizzly']]);
    });
  });
  it('has who is insured stay as the others burst, and what comes out of the dead come at once', () => {
    const roach = (id: string) => ({ name: 'Baby Roach', called: id, side: 'you', kind: 'trader', attack: 1, health: 1, debt: 0, token: true }), end = { ...before, cards: { ...before.cards, stag: { ...before.cards.stag, health: 4 }, t1: roach('Baby Roach'), t2: roach('Baby Roach 2') }, you: { ...before.you, floor: ['stag', 't1', 't2'] }, foe: { ...before.foe, floor: [] } };
    const beats = [...['stag', 'calf', 'fox'].map((id) => ({ what: 'hurt', id, n: 9 })), { what: 'dead', ids: ['stag', 'calf', 'fox'] }, { what: 'insured', id: 'stag' }, { what: 'leave', id: 'calf', to: 'discard', debt: 0 }, { what: 'come', id: 't1', seat: 'you' }, { what: 'leave', id: 'fox', to: 'discard', debt: 0 }, { what: 'come', id: 't2', seat: 'you' }];
    const told = played({ n: 1, by: 'you', kind: 'play', source: null, undoes: null, beats, board: end } as unknown as Step<FinanceBoard>, before, beat);
    expect(told.map(({ beat: b }) => [b.kind, b.goes ?? b.burst ?? b.comes ?? b.targets])).toEqual([['hurt', ['calf', 'fox']], ['insured', ['stag']], ['burst', ['calf', 'fox']], ['come', ['t1', 't2']]]);
    expect([told[1].board.cards.stag.health, told[3].board.you.floor, told[3].beat.says]).toEqual([4, ['stag', 't1', 't2'], 'gets Baby Roach and Baby Roach 2']);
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
  it('has whatever a card does by its text come from that card: a line from him, and his name', () => {
    const of = (...beats: object[]) => shown('foe', ...beats).map(({ beat: b }) => [b.kind, b.source, b.doers, b.targets]);
    expect(of({ what: 'debt', id: 'stag', n: 2, by: 'fox' })).toEqual([['air', 'fox', ['fox'], ['stag']]]);
    expect(of({ what: 'now', id: 'stag', attack: 2, health: 0, by: 'fox' }, { what: 'now', id: 'calf', attack: 2, health: 0, by: 'fox' })).toEqual([['grow', 'fox', ['fox'], ['stag', 'calf']]]);
    expect(of({ what: 'grow', id: 'fox', attack: 1, health: 1, by: 'fox' })).toEqual([['grow', undefined, ['fox'], ['fox']]]); // himself: no line
    expect(of({ what: 'debt', id: 'stag', n: 3 })).toEqual([['air', undefined, [], ['stag']]]); // an order, which has flown there
    const earns = played({ n: 1, by: 'foe', kind: 'end', source: null, undoes: null, beats: ['stag', 'calf'].map((by) => ({ what: 'cash', seat: 'you', n: 1, by })), board: { ...before, you: { ...before.you, cash: 7 } } } as unknown as Step<FinanceBoard>, before, beat);
    expect(earns.map(({ beat: b, board }) => [b.kind, b.doers, b.much, board.you.cash, b.says])).toEqual([['cash', ['stag', 'calf'], 2, 7, 'gets 2 Cash from your Stag and your Bull Calf']]); // both at once
  });
  it('tells whom a card makes stronger or weaker by standing there, once it stands there', () => {
    const market = { name: 'Bear Market', kind: 'fixture', draw: 'bear-market', cost: 2 }, was = { ...before, cards: { ...before.cards, market }, you: { ...before.you, hand: ['market'], cash: 5 } } as unknown as FinanceBoard;
    const told = played({ n: 1, by: 'you', kind: 'play', source: 'market', undoes: null, beats: [{ what: 'cash', seat: 'you', n: -2 }, { what: 'play', id: 'market', seat: 'you' }, { what: 'lends', id: 'fox', attack: -2, health: 0, by: 'market' }], board: { ...was, you: { ...was.you, hand: [], cash: 3, fixtures: ['market'] } } } as unknown as Step<FinanceBoard>, was, beat);
    expect(told.map(({ beat: b, board }) => [b.kind, b.source, b.targets, b.good, board.you.fixtures, board.you.cash, board.cards.fox.attack])).toEqual([['grow', 'market', ['fox'], false, ['market'], 3, 1]]);
  });
  it('adds up what a Monopoly takes of a line of attackers', () => {
    const rents = shown('you', ...['stag', 'calf'].flatMap(() => [{ what: 'capital', seat: 'you', n: -1, why: 'Hyena', by: 'fox' }, { what: 'capital', seat: 'foe', n: 1, why: 'gain', by: 'fox' }]));
    expect(rents.map(({ beat: b, board }) => [b.kind, b.source, b.lost, board.you.capital, board.foe.capital])).toEqual([['capital', 'fox', 2, 18, 20], ['capital', 'fox', 0, 18, 22]]);
  });
  // Riptide took one of four attackers and their banner went on saying "26, -4", 2026-12-23.
  it('no longer foretells what an attack does once an order has sprung on it', () => {
    const lined = { ...before, attack: { done: true, line: ['stag', 'calf'], blocks: {}, may_block: {}, as_it_stands: { foe: { capital: 16 } } } } as unknown as FinanceBoard;
    const [springs] = played({ n: 1, by: 'you', kind: 'attack', source: null, undoes: null, beats: [{ what: 'spring', id: 'wave', card: 'Riptide', seat: 'foe', at: 'stag' }, { what: 'leave', id: 'stag', to: 'hand', debt: 0 }], board: before } as unknown as Step<FinanceBoard>, lined, beat);
    expect([springs.board.attack?.line, springs.board.attack?.as_it_stands]).toEqual([['stag', 'calf'], null]);
  });
  // Six Traders swept off the street by a Whale lay in a heap of bags in the middle, and all their numbers were gone in one picture; a critic, 2026-12-24.
  it('has the Whale\'s wave take them one after another from his side, each with what he owes, and be soon over', () => {
    const many = (n: number) => {
      const crowd = Array.from({ length: n }, (_, i) => `f${i}`), whale = { name: 'Whale', kind: 'trader', cost: 6, attack: 5, health: 7 };
      const cards = { ...before.cards, whale, ...Object.fromEntries(crowd.map((id) => [id, { name: 'Fox', called: id, side: 'foe', kind: 'trader', attack: 1, health: 1, debt: id === 'f1' ? 2 : 0 }])) };
      const was = { ...before, cards, you: { ...before.you, hand: ['whale'], discard: [], cash: 9 }, foe: { ...before.foe, floor: crowd, hand_size: 2, discard: [] } } as unknown as FinanceBoard;
      const beats = [{ what: 'cash', seat: 'you', n: -6 }, { what: 'play', id: 'whale', seat: 'you' }, { what: 'come', id: 'whale', seat: 'you' }, ...crowd.flatMap((id) => [{ what: 'leave', id, to: 'hand', debt: id === 'f1' ? 2 : 0 }, ...(id === 'f1' ? [{ what: 'capital', seat: 'foe', n: -2, why: 'due', by: id }] : [])])];
      const [, home, pays] = played({ n: 1, by: 'you', kind: 'play', source: 'whale', undoes: null, beats, board: { ...was, you: { ...was.you, hand: [], floor: ['stag', 'calf', 'whale'] }, foe: { ...was.foe, floor: [], hand_size: 2 + n, capital: was.foe.capital - 2 } } } as unknown as Step<FinanceBoard>, was, beat);
      return { crowd, home, pays };
    };
    const { crowd, home, pays } = many(6), at = (id: string) => (id === 'whale' ? 900 : crowd.indexOf(id) * 100), ms = home.beat.lasts! * 546;
    expect([home.beat.kind, home.beat.sends, home.beat.water, home.beat.owes, home.board.foe.hand_size, home.board.foe.floor]).toEqual(['home', 'whale', 'wave', [{ id: 'f1', n: 2 }], 8, []]);
    expect([pays.beat.kind, pays.beat.lost]).toEqual(['capital', 2]);
    const taken = [...takenAt(home.beat, ms, at)], times = taken.map(([, t]) => t);
    expect(taken.map(([id]) => id)).toEqual([...crowd].reverse());
    expect([...takenAt(home.beat, ms, (id) => (id === 'whale' ? -50 : at(id)))].map(([id]) => id)).toEqual(crowd);
    expect(times[5] - times[0]).toBeGreaterThan(450);
    expect(times[5] - times[0]).toBeLessThan(650);
    for (const n of [1, 6, 8]) expect(many(n).home.beat.lasts! * 546).toBeLessThan(546 * 1.25 + 500 + 40); // no turn is longer by more than half a second
    expect(many(1).home.beat.lasts! * 546).toBeLessThan(700);
  });
  it('has the water rise over the one a Riptide takes, and what he wore and owed fall off him', () => {
    const lined = { ...before, cards: { ...before.cards, calf: { ...before.cards.calf, debt: 2 } } } as unknown as FinanceBoard;
    const tell = (...more: object[]) => played({ n: 1, by: 'you', kind: 'attack', source: null, undoes: null, beats: [{ what: 'spring', id: 'wave', card: 'Riptide', seat: 'foe', at: 'calf' }, { what: 'leave', id: 'calf', to: 'hand', debt: 2 }, ...more], board: before } as unknown as Step<FinanceBoard>, lined, beat)[1].beat;
    expect([tell().water, tell().sends, tell().owes, tell().drops]).toEqual(['rises', undefined, [], [{ id: 'calf', n: 2 }]]); // nobody has to pay it
    expect([tell({ what: 'capital', seat: 'you', n: -2, why: 'due', by: 'calf' })].map((b) => [b.owes, b.drops])).toEqual([[[{ id: 'calf', n: 2 }], []]]);
  });
  // Phoenix burst, and a card came to the hand out of the deck, 2026-12-24.
  it('sees who goes back to the hand as he dies get there out of his ashes', () => {
    const [dies] = shown('foe', { what: 'leave', id: 'stag', to: 'discard', debt: 0 }, { what: 'draw', seat: 'you' });
    expect([dies.beat.again, dies.board.you.hand]).toEqual([[], []]);
    const board = { ...before, you: { ...before.you, floor: ['calf'], hand: ['stag'] } } as unknown as FinanceBoard;
    const [rises] = played({ n: 1, by: 'foe', kind: 'play', source: null, undoes: null, beats: [{ what: 'leave', id: 'stag', to: 'discard', debt: 0 }, { what: 'draw', seat: 'you' }], board } as unknown as Step<FinanceBoard>, before, beat);
    expect([rises.beat.again, rises.board.you.hand]).toEqual([['stag'], ['stag']]);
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
  // A thumb faded over him like a puff of blue smoke, and that he had no Credit any more was said by nothing (a critic, 2026-12-24).
  it('a Downgrade is seen to break off his places for Debt, and is heard once', () => {
    const rated = (credit: number) => ({ ...before, cards: { ...before.cards, fox: { ...before.cards.fox, credit }, down: { name: 'Downgrade', kind: 'order', draw: 'downgrade' } } }) as unknown as FinanceBoard;
    const told = (credit: number, left: number) => played({ n: 1, by: 'you', kind: 'play', source: 'down', undoes: null, beats: [{ what: 'play', id: 'down', seat: 'you', aims: ['fox'] }, { what: 'grow', id: 'fox', attack: -3, health: 0 }], board: rated(left) } as unknown as Step<FinanceBoard>, rated(credit), beat);
    expect(told(4, 0).map(({ beat: b }) => [b.kind, b.cuts])).toEqual([['throw', undefined], ['grow', ['fox']]]);
    expect(told(4, 4).map(({ beat: b }) => b.cuts)).toEqual([undefined, undefined]); // who is only weaker keeps them
    expect(sound.hears!({ is: 'beat', step: { by: 'you', kind: 'play' }, beat: told(4, 0)[1].beat, before, after: before, usual: [] } as never)).toBeNull();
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

// A critic's evening, 2026-12-24: 26 times a drum in three matches, and "Debt +1" a second each.
describe('what they do again and again', () => {
  const floor = ['a', 'b', 'c', 'd'], cards = Object.fromEntries(floor.map((id) => [id, { name: id.toUpperCase(), side: 'foe', attack: 1, health: 2, debt: 0 }]));
  const board = (line: string[], debts: Record<string, number> = {}) => ({ ...before, active: 'foe', cards: Object.fromEntries(floor.map((id) => [id, { ...cards[id], debt: debts[id] ?? 0, attack: 1 + (debts[id] ?? 0) }])), foe: { ...before.foe, floor }, you: { ...before.you, floor: [] }, attack: { line, blocks: {} } }) as unknown as FinanceBoard;
  /** So many attacks of theirs have gone before. */
  const match = (attacks: number) => {
    const all: Partial<Step<FinanceBoard>>[] = [{ by: null, kind: 'deal', board: board([]) }];
    for (let i = 0; i < attacks; i++) all.push({ by: 'foe', kind: 'fight', board: board([]) }, { by: 'you', kind: 'end', board: board([]) });
    floor.forEach((id, i) => all.push({ by: 'foe', kind: 'borrow', source: id, beats: [{ kind: '', what: 'debt', id, n: 1 }], board: board([], Object.fromEntries(floor.slice(0, i + 1).map((c) => [c, 1]))) }));
    floor.forEach((id, i) => all.push({ by: 'foe', kind: 'send', source: id, board: board(floor.slice(0, i + 1), Object.fromEntries(floor.map((c) => [c, 1]))) }));
    return all.map((s, n) => ({ n, label: '', source: null, targets: [], placement: null, undoes: null, beats: [], ...s }) as unknown as Step<FinanceBoard>);
  };
  const told = (steps: Step<FinanceBoard>[], kind: string, others = (x?: Step<FinanceBoard>) => x?.by === 'foe') => {
    let waited = 0, ms = 0;
    for (const s of steps.slice(1)) {
      const { before: b, stands, beats } = tellingOf(steps, s.n, finance, { others: (x) => others(x as Step<FinanceBoard>), read: () => true, waited }), all = b + stands + beats.reduce((sum, x) => sum + x, 0);
      waited += all;
      if (s.kind === kind) ms += all * PACE_MS;
    }
    return Math.round(ms);
  };
  const heard = (steps: Step<FinanceBoard>[], kind: string, watched?: boolean) => steps.filter((s) => s.kind === kind).flatMap((s) => sound.hears!({ is: kind === 'borrow' ? 'beat' : 'move', step: s, steps, beat: { kind: 'air', much: 1 }, before: s.board, after: s.board, theirs: s.by === 'foe', told: watched, usual: [] } as never) ?? []).map((cue) => cue.voice);
  it('one after another in their first two attacks, each with its drum; then in one movement, with one roll', () => {
    expect(heard(match(1), 'send')).toEqual(['drum', 'drum', 'drum', 'drum']);
    expect(heard(match(2), 'send')).toEqual(['drum', 'roll']);
        expect(told(match(2), 'send')).toBeLessThan(told(match(1), 'send') * 0.8);
  });
  it('they borrow in one breath, and each number is still seen to change', () => {
    const steps = match(0), them = steps.filter((s) => s.kind === 'borrow');
    expect(them.map((s) => nthIn(s, steps))).toEqual([0, 1, 2, 3]);
    expect(told(steps, 'borrow')).toBeLessThan(1500);
    for (const s of them.slice(1)) {
      const { beats } = tellingOf(steps, s.n, finance, { others: (x) => x?.by === 'foe', read: () => true, waited: 0 });
      expect([beats.length, beats[0] * PACE_MS > 100]).toEqual([1, true]);
    }
    expect(heard(steps, 'borrow')).toEqual(['pump2', 'pump3', 'pump4', 'pump5']);
    expect(goesOn(them[1], { ...them[0], by: 'you' }, steps)).toBeUndefined();
  });
  // While your AI plays, only the other side had the quicker pace (2026-12-24).
  it('your side has the same pace and the same sounds while your AI plays it; what you do yourself is heard each time', () => {
    const turned = (steps: Step<FinanceBoard>[]) => steps.map((s) => ({ ...s, by: s.by === 'foe' ? 'you' : s.by && 'foe' }) as Step<FinanceBoard>);
    const yours = (x?: Step<FinanceBoard>) => x?.by === 'you';
    expect(told(turned(match(2)), 'send', yours)).toBeLessThan(told(turned(match(1)), 'send', yours) * 0.8);
    expect(told(turned(match(0)), 'borrow', yours)).toBeLessThan(1500);
    for (const kind of ['send', 'borrow']) expect(heard(turned(match(2)), kind, true)).toEqual(heard(match(2), kind));
    expect(heard(turned(match(2)), 'send', false)).toEqual(['drum', 'drum', 'drum', 'drum']);
  });
});
