import { describe, expect, it } from 'vitest';
import type { Move } from '../types';
import { TABLE, answer, endMoveOf, outOfReach, place, question, refusalOf, standingOf, takenUp, tapOf, thing, waysOf } from './acting';

const move = (id: string, more: Partial<Move> = {}): Move => ({
  id, label: id, kind: 'play', source: null, targets: [], modes: [], placement: null, x: null, why_not: null, chance: false, attackers: [], blocks: [], ...more,
});
const held = (source: string | null, ...picked: string[]) => ({ source, picked });

describe('what a hand may do with the legal moves', () => {
  it('lets a card that asks nothing go anywhere on the board', () => {
    const moves = [move('draw', { source: 'a' })];
    expect(answer(moves, held('a'), TABLE)).toEqual({ kind: 'move', move: moves[0] });
    expect(answer(moves, held('a'), thing('b'))).toBeNull();
  });

  it('asks a move\'s place first and then its targets, in their order', () => {
    const moves = ['0', '1'].flatMap((p) => ['x', 'y'].map((t) => move(`${p}${t}`, { source: 'a', placement: p, targets: [t] })));
    expect([...question(moves, held('a')).spots.keys()]).toEqual([place('0'), place('1')]);
    const then = answer(moves, held('a'), place('1'));
    expect(then).toEqual({ kind: 'more', hold: held('a', place('1')) });
    expect(answer(moves, held('a', place('1')), thing('y'))).toEqual({ kind: 'move', move: moves[3] });
  });

  it('keeps the order of two targets, and may stop after one where the card says "up to two"', () => {
    const moves = [move('x', { source: 'a', targets: ['x'] }), move('xy', { source: 'a', targets: ['x', 'y'] }), move('yx', { source: 'a', targets: ['y', 'x'] })];
    expect(answer(moves, held('a'), thing('x'))?.kind).toBe('more');
    const asked = question(moves, held('a', thing('x')));
    expect(asked.whole.map((m) => m.id)).toEqual(['x']);
    expect([...asked.spots.keys()]).toEqual([thing('y')]);
    expect(answer(moves, held('a', thing('y')), thing('x'))).toEqual({ kind: 'move', move: moves[2] });
  });

  it('takes up a card that can only be aimed one way for that at once', () => {
    const ninja = ['x', 'y'].map((t) => move(t, { source: 'a', placement: 'use:0', targets: [t] }));
    expect(takenUp(ninja, 'a')).toEqual(held('a', place('use:0')));
    expect(answer(ninja, takenUp(ninja, 'a'), thing('y'))).toEqual({ kind: 'move', move: ninja[1] });
    expect(takenUp([...ninja, move('cast', { source: 'a' })], 'a')).toEqual(held('a'));
    expect(takenUp([move('evoke', { source: 'a', placement: 'use:evoke' })], 'a')).toEqual(held('a'));
  });

  it('asks which way when a target can be hit in several', () => {
    const moves = [1, 2].map((n) => move(`m${n}`, { source: 'a', targets: ['x'], modes: [n] }));
    expect(answer(moves, held('a'), thing('x'))).toEqual({ kind: 'ways', moves });
  });

  it('takes the open board for the one place there is, and never for one of two', () => {
    const one = [move('p', { source: 'a', placement: '0' })];
    expect(answer(one, held('a'), TABLE)).toEqual({ kind: 'move', move: one[0] });
    expect(answer([...one, move('q', { source: 'a', placement: '1' })], held('a'), TABLE)).toBeNull();
  });

  it('never takes the open board for the one target there is', () => {
    expect(answer([move('t', { source: 'a', targets: ['x'] })], held('a'), TABLE)).toBeNull();
  });

  it('plays a card let go on the open board, and never puts it in the one place it could be burned instead', () => {
    const moves = [move('play', { source: 'a' }), move('burn', { source: 'a', placement: 'fire' })];
    expect(answer(moves, held('a'), TABLE)).toEqual({ kind: 'move', move: moves[0] });
    expect(answer(moves, held('a'), place('fire'))).toEqual({ kind: 'move', move: moves[1] });
    expect(waysOf(moves, held('a'), question(moves, held('a')))).toBeNull();
  });

  it('asks which of its uses is meant: beside what it can be aimed at, with those that cannot be made now', () => {
    const moves = [move('send', { source: 'a' }), move('hit', { source: 'a', targets: ['x'] }), move('rest', { source: 'a', why_not: 'It is tired' })];
    expect(waysOf(moves, held('a'), question(moves, held('a')))).toEqual({ ways: [moves[0], moves[2]], aimless: false });
    expect(waysOf(moves.slice(1), held('a'), question(moves.slice(1), held('a')))).toBeNull();
    const two = [move('up', { source: 'a', placement: 'faceup' }), move('down', { source: 'a', placement: 'facedown' })];
    const nowhere = new Set(['faceup', 'facedown']); // no such place on the board: they are ways
    expect(waysOf(two, held('a'), question(two, held('a'), nowhere))).toEqual({ ways: two, aimless: true });
  });

  it('never spends a thing by a second click on it: what it can do to itself is a button', () => { // Mogg Fanatic, clicked twice, shot itself
    const moves = [move('them', { source: 'a', targets: ['b'] }), move('itself', { source: 'a', targets: ['a'] })];
    const asked = question(moves, held('a'));
    expect(answer(moves, held('a'), thing('a'))).toBeNull();
    expect(answer(moves, held('a'), thing('b'))).toEqual({ kind: 'move', move: moves[0] });
    expect(waysOf(moves, held('a'), asked, false)?.ways).toEqual([moves[1]]);
    const used = moves.map((m) => ({ ...m, placement: 'use:0' })), after = held('a', place('use:0'));
    expect(answer(used, after, thing('a'))).toBeNull();
    expect(waysOf(used, after, question(used, after), false)?.ways).toEqual([used[1]]);
    expect(answer([used[1]], held('a'), place('use:0'))?.kind).toBe('more'); // and choosing the use is not doing it yet
  });

  it('lights places and targets at once when the choice starts from nothing', () => {
    const moves = [move('nap', { placement: 'nap' }), move('hit', { targets: ['x'] }), move('no', { placement: 'full', why_not: 'It is full' })];
    expect([...question(moves, held(null)).spots.keys()]).toEqual([place('nap'), thing('x')]);
    expect(standingOf(moves, null, 'x')).toBe('spot');
  });

  it('says why a thing cannot be used only when nothing it has can be', () => {
    const moves = [move('1', { source: 'a', why_not: 'Needs 3 mana' }), move('2', { source: 'b', why_not: 'no' }), move('3', { source: 'b' })];
    expect(refusalOf(moves, 'a')).toBe('Needs 3 mana');
    expect(refusalOf(moves, 'b')).toBeNull();
    expect([standingOf(moves, null, 'a'), standingOf(moves, null, 'b'), standingOf(moves, null, 'c')]).toEqual(['no', 'use', null]);
  });

  it('taps a land by a click only when that is all it can do', () => {
    const mana = move('g', { source: 'a', kind: 'mana' });
    expect(tapOf([mana, move('other', { source: 'b' })], 'a')).toBe(mana);
    expect(tapOf([mana, move('send', { source: 'a', kind: 'send' })], 'a')).toBeNull();
    expect(tapOf([mana, move('b', { source: 'a', kind: 'mana' })], 'a')).toBeNull();
  });

  it('finds every move the board gives no way to', () => {
    const moves = [move('end', { kind: 'end_turn' }), move('a', { source: 'a' }), move('b', { source: 'gone' }), move('c', { source: 'a', targets: ['far'] }), move('yes'), move('off', { why_not: 'no' })];
    const stands = new Set(['thing:a', 'move:end']);
    expect(outOfReach(moves, (k) => stands.has(k)).map((m) => m.id)).toEqual(['b', 'c', 'yes']);
    // SCP's Rewritten Report puts a stolen monster into a cell: the cell stands and the monster does not, and twelve buttons lay over the hand all turn (2026-12-23).
    const back = [move('d', { source: 'a', placement: 'cell', targets: ['far'] }), move('e', { source: 'a', placement: 'gone', targets: ['far'] })];
    expect(outOfReach(back, (k) => stands.has(k) || k === 'place:cell').map((m) => m.id)).toEqual(['e']);
    expect(endMoveOf(moves)?.id).toBe('end');
    // "Attack first" stands on the end: the big button is the attack.
    expect(endMoveOf([move('end', { kind: 'end', why_not: 'Attack first' }), move('fight', { kind: 'fight' }), move('s', { source: 'a' })])?.id).toBe('fight');
  });
});
