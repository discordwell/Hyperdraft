/** What the page of SCP promises: what is written over a card is true of it, a card goes where it is let go, a move is told as it happened, and nothing tells
 *  the thieves what was laid. Above each test: what a player met, and when (December 2026). */
import { act, cleanup, fireEvent, render, renderHook, waitFor } from '@testing-library/react';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { played } from '../../beats';
import { Here, type Play } from '../../here';
import MatchPage from '../../Match';
import { markIntro } from '../../memory';
import shownOf from '../../recorded/scp-shown.json';
import type { Move, Page, Step } from '../../types';
import { useArrived } from './Climb';
import { Ending } from './Ending';
import { closeFore, openFore } from './fore';
import { wonBy } from './House';
import { DoorPicture } from './Front';
import game from './index';
import { elsewhere, leads, moves } from './leads';
import { SIGNS } from './marks';
import { Offers } from './Offers';
import { rowOf, site, type Rect, type Site } from './plan';
import { Cloth, HEAD } from './Reveal';
import { beat as sentBeat, lands, leaves, sentOf } from './sent-ways';
import { Story } from './Story';
import { Suspects, Taken } from './Suspects';
import { Torn } from './Torn';
import type { Card, Cell, Scp } from './types';
import { useCarry } from './useCarry';
import { useLeaving } from './useLeaving';
import { usesOf } from './Uses';
import uses from './uses.json';
import { SAYS, aboutCard, beat, cameBack, sayWay, span, spanOf, stakeOf, tooLate, type Shown } from './words';

beforeEach(() => localStorage.clear());
afterEach(() => { cleanup(); vi.useRealTimers(); vi.unstubAllGlobals(); vi.restoreAllMocks(); });

// --- A move, as it is told ---------------------------------------------------------------------------------------------------------------

const side = (of: string, hand: string[] = [], more: object = {}) => ({ side: of, hand, hand_size: hand.length, library: 20, money: 9, graveyard: [], table: [], won: [], score: 0, ...more });
const cell = (p: number, card: string | null = null, heat = 1, doors: string[] = []) => ({ place: `cell/${p}`, corridor: `door/${p}`, heat, doors, card });
const NAMED = Object.fromEntries(['a', 'b', 'c', 'd', 'x', 'y'].map((id) => [id, { name: `Card ${id}`, kind: 'job', art: '' }]));
const LIE = { name: 'The Bureaucratic Labyrinth', kind: 'door', art: '' };
/** The thieves' chair, with these cards in the hand and `k` in cell 1. */
const board = (hand: string[], more: object = {}) => ({ cards: { ...NAMED, k: LIE }, you: side('thieves', hand), foe: side('guards'), cells: [cell(1, 'k'), cell(2), cell(3), cell(4)], office: { ...cell(0), heat: 0 }, run: null, turn: 3, ...more }) as unknown as Scp;
const step = (after: Scp, beats: object[], more: object = {}) => ({ n: 1, by: 'you', kind: 'open', label: '', source: null, targets: [], undoes: null, beats, board: after, ...more }) as unknown as Step<Scp>;
const told = (before: Scp, after: Scp, ...beats: object[]) => played(step(after, beats), before, beat);
const OPEN = { what: 'open', place: 'cell/1', card: 'k' };

// 24: "Not a monster" stood over The Concrete Saint as it burned the last card. Every card, in every way it can be turned up (tests/table/scp_shown.py writes
// them down), on the great curtain and on the last page.
it('every word over a card that is turned up is true of it', () => {
  type Told = { what: string; worth?: number };
  const cards = Object.entries(shownOf as unknown as Record<string, { id: string; kind: string; worth: number; ways: Record<string, Told[]> }>);
  const monsters = ['Stolen', 'Locked up', 'It stays', 'It slips away'], lies = ['A lie', 'Not a monster'], heads = new Set<string>();
  for (const [name, { id, kind, worth, ways }] of cards) for (const [way, beats] of Object.entries(ways)) {
    const place = /office/.test(way) ? 0 : 2, won = beats.find((b) => b.what === 'steal' || b.what === 'lock'), hand = ['a', 'b', 'c', 'd', 'x'];
    const all = { cards: { ...NAMED, [id]: { name, kind, worth, art: '' } } };
    const before = board(hand, { ...all, cells: [1, 2, 3, 4].map((p) => cell(p, p === place ? id : null)), run: { place: `cell/${place}`, door: null } }), after = { ...before, run: null };
    const shown = told(before, after, ...beats).map((p) => p.beat).filter((b): b is Shown => b.kind === 'reveal'), { word } = HEAD[shown[0].outcome];
    heads.add(word);
    expect([name, way, shown.length, (kind === 'monster' ? monsters : lies).includes(word), ['Stolen', 'Locked up'].includes(word)]).toEqual([name, way, 1, true, !!won]);
    if (won) expect(shown[0].n).toBe(won.worth);
    if (!beats.some((b) => b.what === 'over')) continue;
    const { container, unmount } = render(<Story steps={[step(before, [], { n: 0 }), step(after, beats)]} onRound={() => {}} />);
    expect(container.textContent).not.toMatch(/other curtains|never opened/); // what stands there was the last curtain, and not one of "the others"
    const line = container.querySelector('.scp-story-one b')?.textContent ?? '';
    expect([name, way, /A lie/.test(line), !/Worth/.test(line) || line.includes(`Worth ${worth}`)]).toEqual([name, way, kind !== 'monster', true]);
    unmount();
  }
  expect([...heads].sort()).toEqual([...monsters, ...lies].sort());
});

// 29: two Volunteer Bells were kept against three cards that would burn, for each draws two as it burns. It draws when the burning is over, and the match was: the list said "(draw 2)" twice all the same.
it('a card that brings something as it burns is not counted on where the hand runs out', () => {
  const BELL = { name: 'The Volunteer Bell', kind: 'job', art: '', text: 'Draw 3 cards. If it burns instead, draw 2 when the burning is over.' };
  const has = board(['p', 'q'], { cards: { ...NAMED, k: LIE, p: BELL, q: BELL } }), then = board([], { cards: has.cards }), burn = { what: 'burn', cards: ['p', 'q'], n: 3 };
  const says = (...beats: object[]) => told(has, then, ...beats).map((p) => p.beat.says).join(' ');
  expect(says({ ...burn, n: 2 })).toMatch(/Bell \(draw 2\), The Volunteer Bell \(draw 2\)$/);
  expect(says(burn, { what: 'over', cause: 'burned out' })).toMatch(/Burned: The Volunteer Bell, The Volunteer Bell\. 1 more had to burn, and there was none/);
  expect(tooLate(has.cards, has.you.hand)).toEqual(['The Volunteer Bell']);
  expect(SAYS.night(7, ['The Amnestic Broadcast'], 2, tooLate(has.cards, has.you.hand))).toMatch(/they win: what The Volunteer Bell would bring comes too late then\.$/);
});

// 22: the count of the hand went 4, 6, 3, as if two drawn cards had saved it; and "Stolen +1" stood there while two cards were gone. 24: a bluff took ten money,
// the curtain said "A lie", and a second later a small "-10" stood in a corner.
it('a curtain shows all it takes, before anything else comes', () => {
  const burn = (...cards: string[]) => ({ what: 'burn', cards, n: cards.length, why: 'lie' }), hand = ['a', 'b', 'c', 'd'];
  const drawn = told(board(hand), board(['d', 'x', 'y']), OPEN, { what: 'lie', card: 'k', n: 3 }, burn('a', 'b', 'c'), { what: 'draw', side: 'you' }, { what: 'draw', side: 'you' });
  expect(drawn.map((p) => p.board.you.hand_size)).toEqual([1, 3]);
  for (const [outcome, ...first] of [['stolen', OPEN, { what: 'steal', card: 'k', worth: 1 }], ['locked', { what: 'lock', place: 'cell/1', card: 'k', worth: 1 }]] as const) {
    const [shown, ...more] = told(board(hand), board(['c', 'd']), ...first, burn('a', 'b'));
    expect([more.length, shown.board.you.hand_size]).toEqual([0, 2]);
    expect(shown.beat).toMatchObject({ outcome, n: 1, burns: 2, burned: ['a', 'b'], says: expect.stringMatching(/burns 2 cards: Card a, Card b$/) });
  }
  const [shown, ...more] = told(board(hand), board(['b', 'c', 'd']), OPEN, { what: 'money', side: 'you', n: -8 }, { what: 'lie', card: 'k', n: 1 }, burn('a'), { what: 'money', side: 'foe', n: 2 });
  expect([more.length, shown.board.you.money, shown.board.foe.money]).toEqual([0, 1, 11]);
  expect(shown.beat).toMatchObject({ kind: 'reveal', outcome: 'lie', pays: 8, burned: ['a'], brings: [{ side: 'guards', what: 'money', n: 2 }] });
  // 29: The Blank Folder took Chief Sato too, and the picture said only what became of cards and money.
  const crew = (table: string[]) => { const at = board(hand, { cards: { ...NAMED, k: { ...LIE, text: 'A lie. It also arrests one of the crew.' }, sato: { name: 'Chief Sato', kind: 'crew', art: '' } }, you: side('thieves', hand, { table }) }); return told(at, at, OPEN, { what: 'lie', card: 'k', n: 0 })[0].beat.arrests; };
  expect([crew(['sato']), crew([])]).toEqual([true, undefined]);
  const { container } = render(<Torn hand={['a', 'b', 'c']} burned={['b', 'c']} s={{ u: 1, w: 1728, h: 890, x: 0, y: 0, phone: false } as Site} k={1} find={(id) => NAMED[id] as unknown as Card} />);
  expect([...container.querySelectorAll('.scp-torn > span')].map((card) => card.hasAttribute('data-burns'))).toEqual([false, true, true]); // only the history said which
});

// 24: the same Paperclip Colony filled the page three times over. What is known by now is shorter to look at, unless cards burn with it.
it('a monster of a name that was stolen before is shown for less long', () => {
  const lasts = (won: string[], ...more: object[]) => { const at = board(['a'], { you: side('thieves', ['a'], { won }), cards: { ...NAMED, k: LIE, w: LIE } }); return told(at, at, OPEN, { what: 'steal', card: 'k', worth: 1 }, ...more)[0].beat.lasts!; };
  expect([lasts(['w']) < lasts([]), lasts(['b']) < lasts([]), lasts(['w'], { what: 'burn', cards: ['a'], n: 1 }) < lasts([])]).toEqual([true, false, false]);
});

// 22: guards whose lie had scared the thieves off were not told so, and neither was anybody at the end, when the curtains open. At a door it says nothing of the
// curtain, and the thieves learn nothing.
it('the guards are told when a lie was believed, and both at the end where the thieves turned back', () => {
  const laid = (mine: string, kind: string, door: string | null) => board([], { you: side(mine), foe: side(mine === 'guards' ? 'thieves' : 'guards'), cards: { k: { name: 'It', kind, art: '' } }, run: { place: 'cell/1', door } });
  const tape = (mine: string, kind: string, door: string | null) => { const at = laid(mine, kind, door); return told(at, { ...at, run: null }, { what: 'back', place: 'cell/1' })[0]?.beat.tape; };
  const [lie, monster, atDoor, theirs] = [tape('guards', 'door', null), tape('guards', 'monster', null), tape('guards', 'door', 'd'), tape('thieves', 'door', null)];
  expect([lie, theirs]).toEqual([expect.stringMatching(/believed/), undefined]);
  expect(new Set([lie, monster, atDoor]).size).toBe(3);
  const at = laid('thieves', 'door', null), out = { ...at, run: null }, over = { what: 'over', winner: 'foe', behind: [{ place: 'cell/1', heat: 1, card: at.cards.k }] }, onRound = vi.fn();
  render(<Story steps={[step(at, [], { n: 0 }), step(out, [], { n: 1, kind: 'back' }), step(out, [over], { n: 2 })]} onRound={onRound} />);
  fireEvent.click(document.querySelector('.scp-story-one button')!);
  expect(onRound).toHaveBeenCalledWith(1);
  // 29: of four cards that lay there at the end two were named, for the thieves had opened the others before and left them. And "Look back" showed the house as dark as at the end.
  cleanup();
  const two = { ...out, cells: [cell(1, 'k'), cell(2, 'a')] } as unknown as Scp, both = { ...over, behind: [1, 2].map((p) => ({ place: `cell/${p}`, heat: 1, card: at.cards.k })) };
  render(<Story steps={[step(at, [], { n: 0 }), step(two, [OPEN, { what: 'lie', card: 'k', n: 1 }]), step(two, [{ what: 'steal', card: 'x', worth: 9 }, both], { n: 2 })]} onRound={onRound} />);
  expect(document.querySelectorAll('.scp-story-one')).toHaveLength(2);
  // 29: The Basement Ocean, opened in round 10 and not paid for, stood at the end under "What they never opened", and the list told of it as of a theft.
  const heads = (...left: object[]) => {
    cleanup();
    const mine = { ...two, you: side('guards'), foe: side('thieves') } as unknown as Scp;
    render(<Story steps={[step(mine, [], { n: 0 }), step(mine, left), step(mine, [{ what: 'lock', card: 'x', worth: 2 }, { ...both, winner: 'you' }], { n: 2 })]} onRound={onRound} />);
    return document.querySelector('.scp-story')!.textContent!.includes('never opened');
  };
  expect([heads(), heads(OPEN, { what: 'stays', place: 'cell/1', card: 'k' })]).toEqual([true, false]);
  const ocean = board([], { cards: { k: { name: 'The Basement Ocean', kind: 'monster', art: '', text: 'The thieves must pay 3 to carry it out, or it stays.' } }, run: { place: 'cell/1', door: null } });
  expect(told(ocean, ocean, OPEN, { what: 'stays', place: 'cell/1', card: 'k' })[0].beat.says).toBe('Behind the last door: The Basement Ocean. The thieves cannot pay 3, and it stays.');
  const end = { won: true, cause: 'stolen', turns: 3 };
  expect([end, null].map((ended) => wonBy({ ended, lookingBack: false }, at))).toEqual(['thieves', null]);
});

// 24: The Press Conference showed the card without a moment of its own; The Mirror was behind the last door, and then nothing stood on the page; the door that
// The Burning Elevator took had another name than the "?" before it, and nothing was seen to fall. 23: what a curtain brings was told while it still hung there.
it('what is looked at, what goes back and what is wrecked is seen', () => {
  const saint = { ...NAMED, k7: { name: 'The Concrete Saint', kind: 'monster', art: '' }, 'in/1': { hidden: true } }, looks = (mine: string) => {
    const at = (card: string) => board([], { you: side(mine), cards: saint, cells: [cell(1, card)] });
    return told(at('in/1'), at('k7'), { what: 'look', place: 'cell/1', card: 'k7' }, { what: 'draw', side: 'you' });
  };
  expect(looks('thieves')[0].beat).toMatchObject({ kind: 'look', card: 'k7', says: 'Behind the curtain of cell 1: The Concrete Saint, a monster' });
  expect(looks('thieves')[0].board.cells[0].card).toBe('in/1'); // the one in its cell stays shut until then
  expect(looks('guards').map((p) => p.beat.kind)).not.toContain('look');
  const poor = board([], { you: side('guards', [], { money: 3 }), cards: saint, cells: [cell(1, 'k7')] }); // The Press Conference, and 3 money: no question comes
  expect(told(poor, poor, { what: 'poor', place: 'cell/1', n: 4 }, { what: 'look', place: 'cell/1', card: 'k7' })[0].beat).toMatchObject({ kind: 'poor', n: 4, says: 'The guards have 3 money and cannot pay 4' });
  const slips = step(board([]), [OPEN, { what: 'slips', card: 'k', place: 'cell/1' }]);
  expect([cameBack({ coming: null, step: slips }), cameBack({ coming: {}, step: slips }), cameBack({ coming: null, step: step(board([]), [OPEN]) })]).toEqual(['k', undefined, undefined]);
  const doors = (...those: string[]) => board([], { cells: [cell(1, null, 0, those)] });
  expect([['k', 'x2'], ['x1', 'x2']].map((was) => told(doors(...was), doors('x2'), { what: 'wreck', card: 'k' })[0].beat.targets)).toEqual([['k'], ['x1']]);
  const inside = board([], { run: { place: 'cell/1' } }), opened = (...more: object[]) => sentBeat(OPEN, inside, step(board([]), [OPEN, { what: 'steal', worth: 2 }, ...more], { by: 'foe', kind: 'run' }))!;
  expect([opened().holds, (opened({ what: 'draw', side: 'you', n: 1 }).holds as number) < 1]).toEqual([undefined, true]);
});

// 29: the lie that burned a thief out with an empty hand hung for half as long as any other, for it had taken no card.
it('what burns the thieves out hangs longer than what burns their cards', () => {
  const lie = (hand: string[], cards: string[], ...more: object[]) => told(board(hand), board([]), OPEN, { what: 'lie', n: 2 }, { what: 'burn', cards, n: 2 }, ...more)[0].beat as Shown, end = { what: 'over', cause: 'burned out', winner: 'foe' };
  const lives = lie(['a', 'b'], ['a', 'b']), dies = lie([], [], end), half = lie(['a'], ['a'], end);
  expect([lives.missing, dies.missing, half.missing]).toEqual([0, 2, 1]);
  expect(dies.lasts!).toBeGreaterThan(lives.lasts!);
  const theirs = told(board([]), board([]), { what: 'play', card: 'k' }, { what: 'burn', cards: [], n: 1 }, end).map((p) => p.beat).find((b) => b.kind === 'burn')!; // a card of the guards' own turn
  expect(theirs).toMatchObject({ missing: 1, by_card: 'k' });
});

// 29: a card that breaks in was held over the door of a cell; what lies there is unsure in a preview, the page threw, and the card was lost out of the hand.
it('a break-in whose outcome is unsure has a stake all the same', () => {
  const unsure = { unsure: true } as never, at = { ...cell(1, 'k'), takes: { burns: [0, 2], money: [0, 1] }, lies: [] } as unknown as Cell;
  const then = board([], { run: { place: 'cell/1', takes: { burns: [0, 3], money: unsure }, lies: unsure } });
  expect(stakeOf(at, board(['a']), false, then)).toEqual({ burns: [0, 3], money: [0, 0], hand: 0 });
  expect(stakeOf({ ...at, lies: unsure }, board(['a']), false).money).toEqual([0, 0]);
});

// What the guards lay stays hidden: neither how long it is on its way nor when the next move begins may tell a monster, a lie and a door from one another.
it('everything the guards lay takes the same time', () => {
  const at = (hand: number, ...cells: object[]) => board([], { active: 'foe', foe: side('guards', [], { hand_size: hand }), cells: [...cells, cell(4)], cards: { 'in/1': { hidden: true, laid: true }, 'in/2': { hidden: true, laid: true }, 'door/3/0': { hidden: true } } });
  const was = at(5, cell(1), cell(2, 'in/2'), cell(3)), all = [
    ['lay', at(4, cell(1, 'in/1'), cell(2, 'in/2'), cell(3))], ['door', at(4, cell(1), cell(2, 'in/2'), cell(3, null, 0, ['door/3/0']))], ['heat', at(5, cell(1), cell(2, 'in/2', 2), cell(3))],
  ].map(([kind, after]) => step(after as Scp, [], { n: 2, by: 'foe', kind }));
  expect([new Set(all.map((s) => lands(s, 520))).size, new Set(all.map((s) => leaves(s, was))).size]).toEqual([1, 1]);
  expect(lands(all[0], 520)).toBeGreaterThan(0);
  const doors = (...those: string[]) => ({ ...at(5, cell(1, null, 0, those)), cards: { k5: { name: 'The Black Vault', kind: 'door' }, 'door/1/1': { hidden: true } } }) as unknown as Scp; // 29: a second door before the same cell was simply there
  expect(sentOf(doors('k5'), doors('door/1/1', 'k5'))).toEqual([{ what: 'door', place: 1, i: 0 }]);
});

// --- What is said ------------------------------------------------------------------------------------------------------------------------

// 23: the curtain said 1 as if it were exact, and The Answer Box took 3; of a lie the heat said that it might be locked up; a door in the hand had not what the
// leader takes off its price. 24: the guards were not told who breaks a door they may close.
it('a number is said with what it rests on', () => {
  const lies = [{ name: 'The Answer Box', left: 2, burns: 3, money: 0 }, { left: 9, burns: 1, money: 0 }];
  expect([span(spanOf(lies, 'burns', 3)), span(spanOf([lies[1]], 'burns', 1))]).toEqual(['1–3', '1']);
  const walk = { kind: 'take', label: 'Walk on: 2 of your cards burn', why_not: null } as Move;
  expect([/you lose the match/.test(sayWay(walk, false, 1)), /you lose the match/.test(sayWay(walk, false, 2))]).toEqual([true, false]);
  expect(sayWay({ kind: 'break', label: 'Chief Sato breaks it: 5', why_not: 'It costs 5, and you have 2' } as Move, false)).toMatch(/^It costs 5, and you have 2/);
  const monster = { name: 'The Concrete Saint', kind: 'monster', need: 3 } as Card, lie = { name: 'The Answer Box', kind: 'trap' } as Card;
  expect([SAYS.heat(1, monster), SAYS.heat(1, lie)].map((words) => /lock/.test(words))).toEqual([true, false]);
  const door = { name: 'The Black Vault', kind: 'door', door: 'wall', strength: 8, cost: 0, printed: 2, cost_by: ['Warden Vela Cross'], text: '' } as Card;
  expect(aboutCard(door).text).toMatch(/costs 0 instead of 2, because of Warden Vela Cross\.$/);
  expect(SAYS.closed('Marshal Rane Cross', 0, 6)).toMatch(/Marshal Rane Cross breaks it for no money/);
  expect(SAYS.closed('Chief Sato', 5, 2)).toMatch(/for 5 money, and they have 2/);
});

// 27: The Broken Curfew was held over a cell, and the stake counted it among the five cards that could burn. The Counterfeit Oracle is told by its own break-in.
it('the stake of a break-in with a card is what that break-in would take, from the cards that are left then', () => {
  const lie = (most: number) => ({ takes: { burns: [0, most], money: [0, 0] } }), before = board(['a', 'b', 'c', 'd', 'x']), there = { ...before.cells[0], ...lie(4) } as Scp['cells'][0];
  const then = (place: string, most: number) => board(['a', 'b', 'c', 'd'], { run: { place, door: null, ...lie(most) } });
  expect(stakeOf(there, before, false)).toMatchObject({ burns: [0, 4], hand: 5 });
  expect(stakeOf(there, before, false, then('cell/1', 4))).toMatchObject({ burns: [0, 4], hand: 4 });
  expect(stakeOf(there, before, false, then('cell/1', 2))).toMatchObject({ burns: [0, 2], hand: 4 });
  expect(stakeOf(there, before, false, then('cell/2', 2))).toMatchObject({ burns: [0, 4], hand: 5 });
  expect(stakeOf(there, before, false, undefined, true)).toMatchObject({ burns: [0, 4], hand: 4 }); // 29: past the only door the curtain opens at once, and no preview knows what then
});

// 23: "If it is a lie: 1" stood over a curtain that could take all four cards. 24: "0" stood there, and their last card burned. What opening it can take is a
// range, with a skull where it may be the end; and a monster that lies there twice is counted twice.
it('at a curtain stand the least and the most it can take, and whether it may be the end', () => {
  const at = (burns: [number, number], hand: number, money: [number, number] = [0, 0]) => { const { container, unmount } = render(<Taken burns={burns} money={money} hand={hand} />), said = container.textContent; unmount(); return said; };
  expect([at([1, 3], 4), at([1, 3], 2), at([3, 3], 2), at([0, 0], 2, [2, 4])]).toEqual(['1–3', '1–3?', '3', '02–4']);
  const skull = (burns: [number, number], hand: number) => { const { container, unmount } = render(<Taken burns={burns} money={[0, 0]} hand={hand} />), there = !!container.querySelector('em'); unmount(); return there; };
  expect([skull([1, 3], 4), skull([1, 3], 2), skull([3, 3], 2), skull([3, 3], 3)]).toEqual([false, true, true, false]);
  const monster = (name: string, left: number) => ({ name, art: '', need: 3, worth: 2, left });
  const { container } = render(<Suspects unseen={{ cards: 9, monsters: [monster('Saint', 2), monster('Rain', 1)] }} heat={0} mine={false} />);
  expect(container.querySelector('.scp-share')!.textContent).toBe('3/9');
});

// 24: The Mirror That Interviews You lay in the office again, and told the thieves "It has gone back to your hand once".
it('a card speaks to whoever reads it, in the hand, at the curtain and among the lies', () => {
  const words = { text: 'It goes back to your hand.', across: "It goes back to the guards' hand." }, ghost = { name: 'The Ghost', kind: 'trap', side: 'guards', ...words } as unknown as Card;
  const laid = board([], { cells: [{ ...cell(1, 'k'), lie_burns: 1 }] }), theirs = [aboutCard(ghost).text, aboutCard(ghost, 'k', laid).text, SAYS.lies({ left: 1, burns: 1, money: 0, name: 'The Ghost', ...words }), SAYS.suspect({ name: 'The Mirror', art: '', need: 3, worth: 2, left: 1, ...words }, false)];
  for (const said of theirs) expect(said).toMatch(/the guards' hand/);
  expect(aboutCard({ ...ghost, across: undefined } as unknown as Card).text).toContain('your hand');
});

// R, 23 (ADDENDUM-55): signs and numbers on a card. Every sign it asks for is one the house can draw.
it('no card asks for a sign that is not there', () => {
  for (const name of Object.keys(uses)) for (const { when, what } of usesOf({ name, text: '' })) for (const { is } of [...when, ...what]) expect(SIGNS, name).toHaveProperty(is);
});

// --- Where a card goes -------------------------------------------------------------------------------------------------------------------

const HOLDS = { past: 'Break in past one door. Every other door is met as always.', wreck: 'Wreck a door, open or closed.', look: 'Look at a cell: what is in it and every door before it.', cool: 'Take all the heat off a laid card.' };
const house = (you: string, hand: string[] = []) => board([], {
  you: side(you, hand), office: cell(0, null, 0, ['desk']), cells: [cell(1, null, 0, ['d1']), cell(2, null, 0, ['d2', 'd3']), cell(3, null, 0)],
  cards: { ...Object.fromEntries(Object.entries(HOLDS).map(([id, text]) => [id, { name: id, kind: 'job', text }])), wall: { name: 'Wall', kind: 'door', text: 'This door is open until the guards close it.' }, mon: { kind: 'monster' }, lie: { kind: 'trap' } },
});

// 24: "Break in past one door" went back when it was let go on the cell behind that door, and "Look at a cell" on the door before it.
it('a card that names a door is taken on the cell behind it, and one that names a cell on its door', () => {
  const at = house('thieves'), spots = (...ids: string[]) => new Map(ids.map((id): [string, Move[]] => [id, [{ kind: 'play' } as Move]]));
  const doors = spots('thing:d1', 'thing:d2', 'thing:d3'), cells = spots('place:cell/1', 'place:cell/2', 'place:cell/3');
  for (const held of ['past', 'wreck']) expect(['cell/1', 'door/1', 'cell/2', 'cell/3'].map((on) => leads(`place:${on}`, doors, at, held))).toEqual(['thing:d1', 'thing:d1', null, null]); // before cell 2 stand two
  expect([leads('thing:d3', cells, at, 'look'), leads('place:door/3', cells, at, 'look'), leads('thing:d1', cells, at, 'cool')]).toEqual(['place:cell/2', 'place:cell/3', null]);
  expect(leads('place:cell/1', spots('place:door/1'), at, 'wall')).toBeNull(); // into a cell it is laid as a lie
  const beside = ['door', 'lay', 'play'].map((kind) => elsewhere(new Map([['place:cell/1', [{ kind } as Move]]])));
  expect([new Set(beside).size, beside.every(Boolean), elsewhere(new Map())]).toEqual([3, true, null]); // let go beside all of it, it says where it goes
});

// 24: pressed once more, a monster that was ready took a third heat for its two. The Archivist's trade was refused with "A card lies here already". The Embassy
// was carried onto The Broken Auction to be sold, and was played.
it('a press on a cell and a card let go do what stands ready there', () => {
  const move = (id: string, kind: string, more: Partial<Move>) => ({ id, kind, label: id, source: null, targets: [], placement: null, why_not: null, ...more }) as Move;
  const guards = house('guards', ['mon', 'lie', 'wall', 'past']), thieves = house('thieves', ['mon', 'lie']);
  const ready = moves([move('h1', 'heat', { placement: 'cell/1' }), move('l1', 'lock', { placement: 'lock/1' }), move('h2', 'heat', { placement: 'cell/2' }), move('l2', 'lock', { placement: 'lock/2', why_not: 'It needs 2 more heat' })], guards);
  expect(['cell/1', 'cell/2'].map((at) => ready.filter((m) => m.placement === at).map((m) => m.id))).toEqual([['l1'], ['h2']]);
  const trades = ['mon', 'lie', 'wall', 'past'].map((card) => move(card, 'use', { source: 'boss', targets: [card], placement: 'cell/1' }));
  expect(moves(trades, guards).filter((m) => m.source !== 'boss').map((m) => [m.id, m.source, m.placement])).toEqual([['mon', 'mon', 'cell/1'], ['lie', 'lie', 'cell/1']]);
  const sales = (why_not: string | null) => ['mon', 'lie'].map((card) => move(card, 'use', { source: 'auction', targets: [card], why_not }));
  expect(moves(sales(null), thieves).slice(2).map((m) => [m.source, m.targets])).toEqual([['mon', ['auction']], ['lie', ['auction']]]);
  expect(moves(sales('Once a turn'), thieves)).toHaveLength(2);
  // 29: Rotation Drill could not begin with the last cell, and after the third no other but the last could be chosen.
  const swaps = [['mon', 'lie'], ['mon', 'wall'], ['lie', 'wall']].map((two) => move(two.join(), 'play', { source: 'past', targets: two }));
  expect(['mon', 'lie', 'wall'].map((first) => moves(swaps, guards).filter((m) => m.targets[0] === first).map((m) => m.targets[1]).sort())).toEqual([['lie', 'wall'], ['mon', 'wall'], ['lie', 'mon']]);
});

// 27, a phone: whoever let the finger rest on the lamp was told what it is, and from then on it stayed where it was however far the finger went.
it('a lamp comes along when the finger that has rested on it pulls', () => {
  const heat = { id: 'heat' } as Move, make = vi.fn(), none = () => undefined;
  const Lamp = () => {
    const { at, take } = useCarry(() => heat);
    return <i data-testid="lamp" data-at={at ? '' : undefined} onPointerDown={take} />;
  };
  const { getByTestId } = render(<Here.Provider value={{ table: { yours: true }, sent: false, rest: none, look: none, drop: none, make } as unknown as Play}><Lamp /></Here.Provider>);
  const lamp = getByTestId('lamp'), finger = (type: string, x: number, on: Element | Window = window) => act(() => void on.dispatchEvent(Object.assign(new MouseEvent(type, { bubbles: true, clientX: x, clientY: 300 }), { pointerId: 1, pointerType: 'touch' })));
  lamp.hasPointerCapture = () => false;
  document.elementFromPoint = () => lamp;
  finger('pointerdown', 40, lamp);
  finger('pointercancel', 40, lamp); // told what it is: `reading.ts`
  finger('pointermove', 90);
  expect(lamp.dataset.at).toBe('');
  finger('pointerup', 90);
  expect(make).toHaveBeenCalledWith(heat);
});

// 24: The Archive Sprint said "Choose one", twice. Six of the seventeen cards of The Last Shepherd were doubles, and after the first the others slid along
// under a pointer that pressed again.
it('cards held out lie still: alike as one, with how many are left to choose, and one press takes', () => {
  const make = vi.fn(), s = site(1728, 894), names: Record<string, string> = { k1: 'Archive Sprint', k2: 'Bell', k3: 'King', k4: 'Bell', k5: 'Motorcade' };
  const cards = Object.fromEntries(Object.entries(names).map(([id, name]) => [id, { name, kind: 'job', side: 'thieves', cost: 1, art: '', text: '' }]));
  const drawn = (left: number, held: string[]) => {
    const at = board([], { cards, cells: [], question: { who: 'you', kind: 'find', card: 'k1', cards: held, left } }), none = () => undefined, nowhere = { current: { x: 0, y: 0 } };
    const take = held.map((id) => ({ id: `pick:${id}`, kind: 'pick', label: '', source: null, targets: [id], placement: null, modes: [], why_not: null, chance: false }));
    const play = { game: {}, board: at, table: { moves: take, yours: true }, bind: () => none, el: () => null, rest: none, make, pointer: nowhere, pressedAt: nowhere, aimed: null } as unknown as Play;
    return <Here.Provider value={play}><Offers s={s} row={rowOf(s, true)} /></Here.Provider>;
  };
  const { container, rerender } = render(drawn(2, ['k2', 'k3', 'k4', 'k5']));
  const row = () => [...container.querySelectorAll<HTMLElement>('.scp-offer')].map((o) => [o.style.left, o.querySelector('b')?.textContent ?? '', o.querySelector('em')?.textContent ?? '']), first = row();
  expect(first.map(([, ...rest]) => rest)).toEqual([['Bell', '×2'], ['King', ''], ['Motorcade', '']]);
  expect(container.querySelector('.scp-offers-by')).toHaveTextContent('Choose two');
  rerender(drawn(1, ['k4', 'k5']));
  expect(row()).toEqual([[first[0][0], 'Bell', ''], [first[1][0], '', ''], first[2]]);
  expect(container.querySelector('.scp-offers-by')).toHaveTextContent('Choose one more');
  fireEvent.click(container.querySelector('.scp-take')!, { detail: 1, clientX: 400, clientY: 400 });
  expect(make.mock.calls.map(([m]) => m.id)).toEqual(['pick:k4']);
});

// 23: on a phone the deck was 33 by 14 px and 11 px from the money, and a tap on the money drew a card.
it('under a thumb the money and the deck are large and apart, and nothing lies over anything', () => {
  for (const [w, h] of [[390, 844], [390, 664], [360, 640], [430, 932], [844, 390], [740, 360]]) for (const thieves of [true, false]) {
    const s = site(w, h - 40), at = rowOf(s, thieves), on = ([x0, y0, x1, y1]: Rect): Rect => [s.x + at.x + x0 * at.u, s.y + at.y + y0 * at.u, s.x + at.x + x1 * at.u, s.y + at.y + y1 * at.u];
    const [money, deck] = [on(at.purse), on(at.deck)], all = [at.tokens, at.purse, at.deck, at.gone, at.controls].filter((r): r is Rect => r !== null).map(on);
    if (thieves || w < 700) { // the guards' deck hangs on the wall there
      for (const [x0, y0, x1, y1] of [money, deck]) expect(Math.min(x1 - x0, y1 - y0)).toBeGreaterThanOrEqual(43.9);
      expect(deck[0] - money[2]).toBeGreaterThanOrEqual(19.9);
    }
    for (const [i, a] of all.entries()) {
      expect([a[0] >= 0, a[2] <= w, a[3] <= (w < 700 ? s.y + at.hand[1] : h - 40)]).toEqual([true, true, true]);
      for (const b of all.slice(i + 1)) expect(a[2] <= b[0] || b[2] <= a[0] || a[3] <= b[1] || b[3] <= a[1]).toBe(true);
    }
  }
});

// --- The page ----------------------------------------------------------------------------------------------------------------------------

const last = async () => (await import('../../recorded/last/scp.json')).default as unknown as Record<'won' | 'lost', Page<Scp>>;

/** The page of a match, where a card asks you this. */
async function asked(change: (was: Scp) => object, answers: (was: Scp) => Move[]): Promise<HTMLElement> {
  const page = (await last()).lost, was = page.steps[0].board, at = { ...was, active: 'you', ...change(was) } as unknown as Scp;
  const now = { ...page, id: 'm1', last: 0, over: null, turn: 'you', ask: 'main', moving: 'you', moves: answers(was), steps: [{ ...page.steps[0], n: 0, by: null, kind: 'deal', beats: [], board: at }] };
  vi.stubGlobal('fetch', async () => new Response(JSON.stringify(now)));
  markIntro('scp');
  render(<MemoryRouter initialEntries={['/play/m1']}><Routes><Route path="/play/:matchId" element={<MatchPage />} /></Routes></MemoryRouter>);
  return waitFor(() => { const el = document.querySelector<HTMLElement>('.scp'); expect(el?.querySelector('.scp-answers, .scp-offers-by')).toBeTruthy(); return el!; }, { timeout: 9000 });
}
const answer = (id: string, label: string, more: Partial<Move>) => ({ id, kind: 'pick', label, source: null, targets: [], placement: null, modes: [], x: null, why_not: null, chance: false, attackers: [], blocks: [], ...more }) as Move;

// 24: The Press Conference asked with one button in a box over the hand, and to show the cell was hidden behind a press on it. The Midnight Directive gave them
// seven actions, and their lamps said that none was left.
it('asks with every answer side by side, and says how many actions their next turn begins with', async () => {
  await asked((was) => ({ foe: { ...was.foe, actions: 0, actions_next: 7 }, question: { who: 'you', kind: 'press', card: was.you.graveyard[0], cards: [] } }),
    () => [answer('pick:0/1', 'Show them cell 1', { placement: 'cell/1', chance: true }), answer('pick:1/1', 'Pay them 4 money', {})]);
  expect(document.querySelectorAll('.scp-answers button')).toHaveLength(2);
  expect(document.querySelector('.t-choice')).toBeNull();
  const lamps = document.querySelector('.scp-bulbs, .scp-matches-left')!;
  expect([lamps.getAttribute('data-say'), lamps.querySelectorAll('[data-waits]').length, lamps.querySelectorAll('[data-on]').length]).toEqual(['Their actions next turn: 7.', 7, 0]);
}, 20_000);

// 24: The Archive Sprint stood there three times at once: the card, a plate with its picture, and the panel.
it('a card that holds others out stands there once', async () => {
  const house = await asked((was) => ({ question: { who: 'you', kind: 'pick', card: was.you.graveyard[0], cards: was.you.graveyard.slice(1, 3) } }), (was) => was.you.graveyard.slice(1, 3).map((id) => answer(`pick:${id}`, `Take ${id}`, { source: id })));
  expect([house.querySelectorAll('.scp-offers-by').length, house.querySelectorAll('.scp-asks').length]).toEqual([1, 0]);
}, 20_000);

// 29: a lie leans in its cell on cardboard, and a monster breathes there: to the guards. Were it so on the thieves' page as well, they had only to look.
it('what is a lie and what a monster is seen in its cell by the guards alone', async () => {
  const laid = (was: Scp) => ({ cards: { ...was.cards, m9: { name: 'The Concrete Saint', kind: 'monster', worth: 2, need: 3, art: '' }, l9: LIE }, cells: [cell(1, 'm9'), cell(2, 'l9'), cell(3), cell(4)], question: { who: 'you', kind: 'press', card: was.you.graveyard[0], cards: [] } });
  const marks = (house: HTMLElement) => ['[data-lie]', '[style*="--breath"]'].map((mark) => house.querySelectorAll(`.scp-laid${mark}`).length), pay = () => [answer('pick:0/1', 'Show them cell 1', { placement: 'cell/1', chance: true }), answer('pick:1/1', 'Pay them 4 money', {})];
  const guards = marks(await asked(laid, pay)); // the match that is kept is theirs
  cleanup();
  expect([guards, marks(await asked((was) => ({ ...laid(was), you: was.foe, foe: was.you }), pay))]).toEqual([[1, 1], [0, 0]]);
}, 20_000);

// 24: "Your loot is worth 9 points", on an empty wall. 29: "The Red Rite's loot is worth 10 points", and nobody could tell of what.
it('the last page hangs up every monster that was won, and they come to the score', async () => {
  for (const { steps, over, decks } of Object.values(await last())) {
    const at = steps[steps.length - 1].board, whose = over!.won ? 'you' : 'foe', points = /^(stolen|locked up)$/.test(over!.cause);
    const { container, unmount } = render(<Ending won={over!.won} words="" cause="" told={null} did={null} story={null} record={null} again={<i />} decks={null} back={<i />} seen board={at} table={{ over, page: { decks } } as never} />);
    const hung = [...container.querySelectorAll('.scp-end-loot > span b')].map((el) => Number(el.textContent));
    if (over!.won || points) expect([hung.length, hung.reduce((sum, n) => sum + n, 0)]).toEqual([at[whose].won.length, at[whose].score]);
    expect(container.querySelector<HTMLElement>('.scp-end')!.dataset.winner).toBe(at[whose].side);
    unmount();
  }
});

// 23: from the guards' chair the thieves held a card up with the guards' own back on it, and it turned over into one of theirs.
it('a back is that of whoever holds the card', () => {
  for (const [you, foe] of [['guards', 'thieves'], ['thieves', 'guards']]) for (const [size, whose] of [['large', foe], ['hand', you]] as const) {
    const { container, unmount } = render(<Here.Provider value={{ board: { you: { side: you }, foe: { side: foe } } } as unknown as Play}><game.Face id="?" card={undefined} size={size} /></Here.Provider>);
    expect(container.querySelector<HTMLElement>('.scp-card')!.dataset.side).toBe(whose);
    unmount();
  }
});

// The curtain that closes over the door until the match is there: whatever becomes of the match, nobody is left behind it.
it('the curtain before a match opens by itself, and at once when there is none', () => {
  vi.useFakeTimers();
  const hangs = () => document.querySelector('.scp-fore')?.hasAttribute('data-shut') ?? null;
  const door = (going: boolean, failed = false) => <><div className="t-door">{failed && <p role="alert">The match did not open. Try again.</p>}</div><DoorPicture you="corridor" foe="graves" going={going} /></>;
  const { rerender } = render(door(false));
  rerender(door(true));
  act(() => void vi.advanceTimersByTime(20_000));
  expect(hangs()).toBe(true);
  rerender(door(false));
  act(() => void vi.advanceTimersByTime(7000));
  expect(hangs()).toBeNull();
  rerender(door(true));
  rerender(door(false, true));
  expect(hangs()).toBe(false);
  closeFore();
  openFore();
  window.dispatchEvent(new Event('pointerdown'));
  expect(hangs()).toBeNull();
});

// 22: on a phone the door hides its curtain, so it had no width, and painting it took the whole page down. 23: while somebody climbed, the drain was drawn again
// without end.
it('the page survives a curtain out of sight and a thing made anew at every drawing', () => {
  const paint = vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockImplementation(() => { throw new Error('painted'); });
  expect(() => render(<Cloth power={1} />)).not.toThrow();
  expect(paint).not.toHaveBeenCalled();
  vi.useFakeTimers();
  let drawn = 0;
  const { result, rerender } = renderHook(({ on }) => { if (++drawn > 20) throw new Error('drawn without end'); return useLeaving(on ? { rungs: 1 } : null, 480); }, { initialProps: { on: true } });
  rerender({ on: false });
  expect(result.current.shown).toEqual({ rungs: 1 });
  act(() => void vi.advanceTimersByTime(500));
  expect(result.current.shown).toBeNull();
});

// 28: The Counterfeit Oracle sent the crew in, and the guards were asked "Choose one" on a plate of the frame's, over a corridor that was not there yet.
it('a card that sends the crew in has them there when the guards are asked, as a break-in has', () => {
  vi.useFakeTimers({ toFake: ['setTimeout', 'clearTimeout', 'performance'] });
  const before = { ...board([]), you: side('guards'), foe: side('thieves') } as unknown as Scp, run = { place: 'cell/1', door: 'd' } as unknown as Scp['run'], table = { lookingBack: false, pace: 1000, beats: [], beat: null };
  for (const [kind, placement] of [['run', 'cell/1'], ['play', 'cell/1']]) {
    const coming = step({ ...before, run }, [{ what: 'run', place: 'cell/1' }], { kind, placement });
    const at = (now: Scp, tells: Step<Scp> | null) => ({ board: now, table: { ...table, coming: tells }, sent: null }) as unknown as Play;
    let play = at(before, coming);
    const { result, rerender, unmount } = renderHook(() => useArrived((play.board as Scp).run, play.table as never), { wrapper: ({ children }) => <Here.Provider value={play}>{children}</Here.Provider> });
    act(() => void vi.advanceTimersByTime(900)); // the card is shown, or they are seen to climb
    play = at({ ...before, run } as Scp, null);
    rerender();
    act(() => void vi.advanceTimersByTime(50));
    expect([kind, result.current]).toEqual([kind, run]);
    unmount();
  }
});
