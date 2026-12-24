import { render } from '@testing-library/react';
import { expect, it } from 'vitest';
import { beatsOf } from './bets';
import game from './index';
import { withSigns } from './AsOnTable';
import { comesTrue, marksIn, rowOf, rowsUnder, type Fared } from './Marks';

const met: Fared = { won: true, leads: true, place: 'couch', counts: false, by: false, hushed: false };

it('a sentence keeps its words when its signs stand in it, and its signs alone are the row under the cat', () => {
  const says = 'When she wins, you may send one of your cats away for 4 points.', marked = '{rosette}When she wins, {off}you may send one of your cats away {plate:+4}for 4 points.';
  expect(marksIn(marked)).toEqual(['rosette', 'off', 'plate:+4']);
  const { container } = render(<p>{withSigns(marked)}</p>);
  expect(container.textContent).toBe(says);
  expect([...container.querySelectorAll('[data-mark]')].map((e) => e.getAttribute('data-mark'))).toEqual(['rosette', 'off', 'plate:+4']);
});

it('a row is never wider than its place, and no sign smaller than 24 pixels', () => {
  const marks = ['nap', 'dish', 'sun:to'];
  expect(rowOf(marks, 38, 200)).toMatchObject({ size: 38 });
  for (const wide of [100, 74, 58]) {
    const { size, over } = rowOf(marks, 38, wide);
    expect(size).toBeGreaterThanOrEqual(24);
    expect(size * 3 - over * 2).toBeLessThanOrEqual(wide + 0.01);
  }
});

it('the rows of a full hand stand under their own cats, inside a phone and apart from each other', () => {
  const [one, two, three] = ['{hushed}', '{rosette}{steal}', '{rosette}{off}{plate:+4}'];
  for (const wide of [360, 390, 844]) for (const hand of [[three], [one, two, three, one, two, two], [three, two, two, two, two, three], [two, two, two, two, two, two, two], [three, three, three, three, three, three, three]]) {
    const step = Math.min(78, wide / hand.length), middles = hand.map((_, i) => wide / 2 + (i - (hand.length - 1) / 2) * step), rows = rowsUnder(hand, middles, step, 30, [5, wide - 5]);
    rows.forEach(({ x, w, size }, i) => {
      expect(size).toBeGreaterThanOrEqual(24);
      expect(x - w / 2).toBeGreaterThanOrEqual(i ? rows[i - 1].x + rows[i - 1].w / 2 + 6.9 : 4.9);
      expect(x + w / 2).toBeLessThanOrEqual(wide - 4.9);
      expect(Math.abs(x - middles[i]) + w / 2 - size / 2).toBeLessThan(step / 2); // a finger on its last sign is still on this cat
    });
  }
});

it('the signs beside a fight are lit by what comes true in it, and tell nothing before it is known', () => {
  const wins = '{rosette}When he wins, {arrow}you lead.', loses = '{torn}When he loses, {plate:+4}4 points.', couch = '{sofa}On the couch {brass:+3}3 better.', near = '{brass:±3}When it is close, {rosette}he wins.';
  expect([wins, loses].map((s) => comesTrue(s, met))).toEqual([true, false]);
  expect([wins, loses].map((s) => comesTrue(s, { ...met, won: false }))).toEqual([false, true]);
  expect([wins, loses, near].map((s) => comesTrue(s, { ...met, won: null }))).toEqual([null, null, null]);
  expect([comesTrue(couch, met), comesTrue(couch, { ...met, place: 'bowl' })]).toEqual([true, false]);
  expect([comesTrue(near, met), comesTrue(near, { ...met, by: true })]).toEqual([false, true]); // he won by his number, or by being close
  expect(comesTrue(wins, { ...met, hushed: true })).toBe(false); // the Brigadier stops it
  // Of a cat of theirs the couches are told the other way round: the one it lies on is theirs, the one it minds from anywhere is yours.
  const at = (says: string, theirs: boolean, place: 'couch' | 'bowl') => comesTrue(says, { ...met, theirs, place });
  expect([at('{sofa:theirs}On their couch', true, 'couch'), at('{sofa:theirs}On their couch', true, 'bowl'), at('{sofa}For each cat on your couch', true, 'bowl'), at('{sofa:none}your couch', true, 'bowl'), at('{sofa:to theirs}she sits', true, 'bowl')]).toEqual([true, false, true, true, true]);
  expect([at('{sofa:theirs}For each cat on their couch', false, 'bowl'), at('{sofa:also}as well', false, 'bowl')]).toEqual([true, true]);
  expect(comesTrue('{torn}When she loses, {off:theirs}the cat that beat her runs off.', { ...met, won: false, hushed: true })).toBe(false);
});

it('what makes a cat stronger is said of the couch it comes from, theirs or yours', () => {
  const card = { name: 'Pomf', kind: 'cat', key: 'pomf', breed: 'fluffy', says: '' }, parts = [['number', 8], ['couch', 22]];
  const now = (trick: object, id: string) => game.about!(card as never, id, { trick, marks: { mine: { number: 30, parts } } } as never)?.now;
  for (const [by, answers, leads] of [['foe', 'your', 'their'], ['you', 'their', 'your']]) {
    const trick = { by, lead: 'lead', number: 30, parts, answer: 'answer', answer_number: 30, answer_parts: parts };
    expect([now(trick, 'lead'), now(trick, 'answer'), now(trick, 'mine')]).toEqual([`Now 30: 8, +22 ${leads} couch.`, `Now 30: 8, +22 ${answers} couch.`, 'Now 30: 8, +22 your couch.']);
  }
});

it('counts those of theirs a cat beats: all of them is a sure win, none of them a sure loss', () => {
  const met = (...beats: (boolean | null)[]) => beatsOf(beats.map((b, i) => [`cat${i}`, 3, b])); // `b`: whether it beats yours
  expect(met(false, false, false)).toEqual({ told: '3/3', none: false });
  expect(met(true, false, false)).toEqual({ told: '2/3', none: false });
  expect(met(true, null, false)).toEqual({ told: '1-2/3', none: false });
  expect(met(true, null, true)).toEqual({ told: '0-1/3', none: false });
  expect(met(true, true, true)).toEqual({ told: '0/3', none: true });
});

it('says on the big button what it does, short: which one is meant is ringed', () => {
  const says = (kind: string, label: string, source: string | null = null) => game.pickWord!({ kind, label, source } as never, { cards: { toby: { name: 'Toby' } } } as never);
  expect(says('place', 'To the bowl, The Alley Phantom goes back to the hand')).toBe('Lie down here');
  expect(says('choose', 'Take Toby from their bowl, the one from your deck', 'toby')).toBe('Take this one');
  expect(says('choose', 'Send Toby away', 'toby')).toBe('Send this one away');
  expect(says('choose', 'Send them to their bowl', 'toby')).toBe('Send them to their bowl');
});
