import { fireEvent, render } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import type { Step } from '../../types';
import { lineOf, turningOf, wentBy, type Round } from './rounds';
import { Story } from './Story';
import type { CatCard, CatsBoard, House, Who } from './types';

/** How far you are ahead after each round, and the round that is named. */
const named = (...stood: number[]) => turningOf(stood.map((n, i) => ({ round: i + 1, swing: n - (stood[i - 1] ?? 0) })), stood[stood.length - 1], stood.length);

it('names the round that decided the match, not a larger one after it', () => {
  expect(named(0, 2, 0, -3, -11, -17, -17, -17, -20, -29)).toBe(5);
});

it('names the round that took the lead away, also when the match stayed open to its last trick', () => {
  expect(named(2, 0, 4, 3, 1, 5, 7, 9, -1, -2)).toBe(9);
});

it('does not name a round the loser made good again', () => {
  expect(named(-8, -6, 1, 3, 0, 2, -4, -6, -7, -9)).toBe(7);
  expect(named(4, 0, 2, 0, 1, 0, 2, 3, 1, 0)).toBeNull();
});

/** A house as it stands: cats at its places, and what it has of them. */
const house = (more: Partial<Record<'couch' | 'sunbeam' | 'bowl', string[]>> & { each?: [couch: number, sun: number, bowl: number]; more?: number; sick?: boolean }) => {
  const { couch = [], sunbeam = [], bowl = [], each: [a, b, c] = [0, 2, 3], more: deeds = 0, sick = false } = more, points = { couch: a * couch.length, sunbeam: b * sunbeam.length, bowl: c * bowl.length, more: deeds };
  return { couch, sunbeam, bowl, points, counts: { couch: couch.length, sunbeam: sunbeam.length, bowl: bowl.length }, sun_each: b, bowl_each: c, sick, score: Object.values(points).reduce((sum, n) => sum + n, 0) } as unknown as House;
};

it('a finger reads the rounds, and goes back to the one it has read', () => {
  const board = (turn: number, you: number, trick: object | null = null) => ({ turn, rounds: 3, you: house({ more: you }), foe: house({}), trick, cards: { a: { key: 'tabitha', name: 'Tabitha' }, b: { key: 'greg', name: 'Greg' } } });
  const steps = [board(1, 0), ...[2, 3, 9].map((score, i) => board(i + 2, score, { by: 'you' }))].map((b, n) => ({
    n, undoes: null, board: { ...b, trick: { by: 'you' } }, beats: n ? [{ kind: 'fight', winner: 'you', lead: 'a', answer: 'b', place: 'couch' }] : [],
  })) as unknown as Step<CatsBoard>[];
  const back = vi.fn(), { container } = render(<Story steps={steps} onRound={back} />), rounds = [...container.querySelectorAll('.cats-story-rounds button')], line = () => container.querySelector('.cats-story-line')!;
  const strip = container.querySelector('.cats-story-rounds')!;
  strip.getBoundingClientRect = () => ({ left: 0, width: 300 }) as DOMRect;
  const touches = (x: number) => {
    const on = rounds[Math.floor(x / 100)];
    fireEvent(on, Object.assign(new MouseEvent('pointerdown', { bubbles: true, clientX: x }), { pointerType: 'touch' }));
    fireEvent.click(on);
  };
  const first = line().textContent;
  touches(first?.startsWith('Round 1') ? 150 : 50);
  expect(line().textContent).not.toBe(first);
  expect(back).not.toHaveBeenCalled();
  fireEvent.click(line());
  expect(back).toHaveBeenCalledTimes(1);
});

const CARDS: Record<string, [name: string, says?: string]> = {
  mittens: ['Mittens', '{sofa:theirs}While she is on their couch, {plate:2 each}every cat on it is worth 2 points.'], landlord: ['The Landlord', '{sofa}For each cat on your couch {plate:+1 each}they get 1 point.'],
  pomf: ['Empress Pomf', '{rosette}When she wins, {plate:+1 each}1 point for each cat already lying there.'], reginald: ['Sir Reginald', '{sun}In his sunbeam, {head:4}once 4 cats lie there, {plate:3 each}each is worth 3.'],
  kevin: ['Loud Kevin'], dinners: ['Two Dinners'], phantom: ['The Phantom'], toby: ['Toby'], bun: ['Cinnamon Bun'],
};
const card = (id: string) => (CARDS[id] ? ({ name: CARDS[id][0], says: CARDS[id][1] ?? '' } as CatCard) : undefined);
/** The line of a round `best` won over `other`, from one table to the next. */
function line(best: string, other: string, place: Round['place'], winner: Who, was: { you?: House; foe?: House }, is: { you?: House; foe?: House }, beats: object[] = []) {
  const [before, after] = [was, is].map(({ you = house({}), foe = house({}) }) => ({ you, foe })) as unknown as CatsBoard[], lead = ({ you, foe }: CatsBoard) => you.score - foe.score, swing = lead(after) - lead(before);
  const round = { round: 1, n: 1, place, winner, best, other, swing, before, after, beats } as unknown as Round;
  return `${lineOf(round, card)}. ${wentBy(swing)}.`;
}
const four = ['a', 'b', 'c', 'd'];

it('says of a round what made it go that way, in the words of the table and with the points that came', () => {
  expect(line('dinners', 'toby', 'bowl', 'foe', { you: house({ bowl: four }) }, { you: house({ bowl: [...four, 'x'], each: [0, 2, -1], sick: true }) })).toBe('everybody at your bowl got sick. 17 points their way.');
  expect(line('phantom', 'toby', 'sunbeam', 'foe', { foe: house({ sunbeam: ['reginald', 'a', 'b'] }) }, { foe: house({ sunbeam: ['reginald', 'a', 'b', 'phantom'], each: [0, 3, 3] }) })).toBe('a fourth cat in their sunbeam, and Sir Reginald makes each worth 3. 6 points their way.');
  expect(line('phantom', 'toby', 'sunbeam', 'foe', { foe: house({ sunbeam: ['reginald', 'a'] }) }, { foe: house({ sunbeam: ['reginald', 'a', 'phantom', 'toby'] }) })).toBe('a fourth cat in their sunbeam, and Sir Reginald keeps each worth 2. 4 points their way.');
  expect(line('mittens', 'toby', 'couch', 'foe', { foe: house({ couch: ['a', 'b'] }) }, { foe: house({ couch: ['a', 'b', 'mittens'], each: [2, 2, 3] }) })).toBe('Mittens makes each of the 3 cats on their couch worth 2. 6 points their way.');
  expect(line('pomf', 'toby', 'couch', 'foe', { foe: house({ couch: ['a', 'b', 'c'] }) }, { foe: house({ couch: ['a', 'b', 'c', 'pomf', 'toby'], more: 3 }) })).toBe('Empress Pomf beat Toby for the couch, and got a point for each cat there. 3 points their way.');
  expect(line('landlord', 'toby', 'couch', 'foe', { you: house({ couch: four }) }, { you: house({ couch: four }), foe: house({ couch: ['landlord'], more: 4 }) })).toBe('The Landlord came to their house, and gets a point for each cat on your couch. 4 points their way.');
  const drives = four.map((cat) => ({ kind: 'moves', cat, sent_by: 'kevin', does: 'drives', side: 'you', place: 'couch', to_side: 'you', to_place: 'sunbeam' }));
  expect(line('kevin', 'toby', 'couch', 'you', { you: house({ couch: four }) }, { you: house({ couch: ['kevin'], sunbeam: four }) }, drives)).toBe('Loud Kevin drove 4 cats from your couch to your sunbeam. 8 points your way.');
  expect(line('phantom', 'toby', 'couch', 'you', {}, { you: house({ couch: ['phantom', 'toby'], more: 1 }) })).toBe('The Phantom beat Toby for the couch. 1 point your way.');
});

it('says why, where one side won a round and the points went to the other', () => {
  expect(line('phantom', 'toby', 'couch', 'you', { foe: house({ sunbeam: ['landlord'] }) }, { you: house({ couch: ['phantom', 'toby'] }), foe: house({ sunbeam: ['landlord'], more: 2 }) })).toBe('The Phantom beat Toby for the couch, but The Landlord gets them a point for each cat on it. 2 points their way.');
  expect(line('phantom', 'bun', 'bowl', 'you', {}, { you: house({ bowl: ['phantom'] }), foe: house({ bowl: ['bun'], each: [0, 2, 5] }) })).toBe('The Phantom beat Cinnamon Bun for the bowl, but Cinnamon Bun went home to their bowl. 2 points their way.');
  const sick = (cats: string[]) => ({ you: house({ bowl: cats, each: [0, 2, -1], sick: true }) });
  expect(line('phantom', 'toby', 'bowl', 'you', sick([...four, 'x']), sick([...four, 'x', 'phantom', 'toby']))).toBe('The Phantom beat Toby for the bowl, but everybody there is sick. 2 points their way.');
});

it('does not call them sick who are well again before the round is over', () => {
  const drives = [...four, 'x'].map((cat) => ({ kind: 'moves', cat, sent_by: 'kevin', does: 'drives', side: 'foe', place: 'bowl', to_side: 'foe', to_place: 'couch' }));
  expect(line('kevin', 'x', 'bowl', 'foe', { foe: house({ bowl: four }) }, { foe: house({ bowl: ['kevin'], couch: [...four, 'x'] }) }, [{ kind: 'sick', side: 'foe' }, ...drives])).toBe('Loud Kevin drove 5 cats from their bowl to their couch. 9 points your way.');
});
