import { fireEvent, render } from '@testing-library/react';
import { expect, it, vi } from 'vitest';
import type { Step } from '../../types';
import { roundsOf, tellOf, turningOf, wentBy, type Round } from './rounds';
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

const CARDS = { mittens: 'Mittens', landlord: 'The Landlord', pomf: 'Empress Pomf', loafington: 'Sir Reginald', kevin: 'Loud Kevin', doctor: 'Doctor Naptime', carnage: 'Maximum Carnage', hairball: 'Hairball', phantom: 'The Phantom', toby: 'Toby', cinnamon: 'Cinnamon Bun', whiskers: 'Mister Whiskers', inkblot: 'Madam Inkblot', mayhem: 'Princess Mayhem' } as Record<string, string>;
const card = (id: string) => (CARDS[id] ? ({ key: id, name: CARDS[id] } as CatCard) : undefined);
/** The line of a round `best` won over `other`, from one table to the next. `without`: the points it would have gone your way without each. */
function line(best: string, other: string, place: Round['place'], winner: Who, was: { you?: House; foe?: House }, is: { you?: House; foe?: House }, without: Partial<Round['without']>, beats: object[] = []) {
  const [before, after] = [was, is].map(({ you = house({}), foe = house({}) }) => ({ you, foe })) as unknown as CatsBoard[], lead = ({ you, foe }: CatsBoard) => you.score - foe.score, swing = lead(after) - lead(before);
  const round = { round: 1, n: 1, place, winner, best, other, swing, before, after, beats, without: { cats: {}, sick: {}, ...without } } as unknown as Round;
  return `${tellOf(round, card).line}. ${wentBy(swing)}.`;
}
const four = ['a', 'b', 'c', 'd'];
const sends = (by: string, does: string, side: Who, from: string, to: string, cats = four, to_side = side) => cats.map((cat) => ({ kind: 'moves', cat, sent_by: by, does, side, place: from, to_side, to_place: to }));

it('names who won where without that the points would have gone the other way, and not a cat that brought one of seven', () => { // critic-12a, Cats, point 3
  const carnage = [{ foe: house({}) }, { foe: house({ bowl: ['carnage', 'landlord'], more: 1 }) }] as const;
  expect(line('carnage', 'landlord', 'bowl', 'foe', ...carnage, { cats: { landlord: -6 }, won: 7 })).toBe('Maximum Carnage beat The Landlord: two cats at their bowl. 7 points their way.');
  expect(line('phantom', 'toby', 'bowl', 'you', {}, { you: house({ bowl: ['phantom'] }) }, { won: -3 })).toBe('The Phantom beat Toby: one cat at your bowl. 3 points your way.');
});

it('names the cat without whose doing the points would not have gone that way', () => {
  expect(line('phantom', 'doctor', 'bowl', 'foe', { foe: house({ bowl: four }) }, { foe: house({ bowl: ['doctor', 'phantom'], sunbeam: four, each: [0, 5, 3] }) }, { cats: { doctor: 4 }, sick: { foe: 0 }, won: 5 }, [...sends('doctor', 'sends', 'foe', 'bowl', 'sunbeam'), ...sends('doctor', 'sends', 'foe', 'bowl', 'sunbeam', ['doctor'])])).toBe('Doctor Naptime sent 4 cats from their bowl to their sunbeam. 14 points their way.');
  expect(line('mittens', 'toby', 'couch', 'foe', { foe: house({ couch: ['a', 'b'] }) }, { foe: house({ couch: ['a', 'b', 'mittens'], each: [2, 2, 3] }) }, { cats: { mittens: 0 }, won: 0 })).toBe('Mittens beat Toby for the couch, and makes each of the 3 cats on their couch worth 2 points. 6 points their way.');
  expect(line('pomf', 'toby', 'couch', 'foe', { foe: house({ couch: ['a', 'b', 'c'] }) }, { foe: house({ couch: ['a', 'b', 'c', 'pomf', 'toby'], more: 3 }) }, { cats: { pomf: 0 } })).toBe('Empress Pomf beat Toby for the couch, and got a point for each cat there. 3 points their way.');
  expect(line('phantom', 'toby', 'couch', 'you', { foe: house({ sunbeam: ['landlord'] }) }, { you: house({ couch: ['phantom', 'toby'] }), foe: house({ sunbeam: ['landlord'], more: 2 }) }, { cats: { landlord: 0 }, won: 0 })).toBe('The Phantom beat Toby for the couch, but The Landlord gets them a point for each cat on your couch. 2 points their way.');
  expect(line('phantom', 'cinnamon', 'bowl', 'you', {}, { you: house({ bowl: ['phantom'] }), foe: house({ bowl: ['cinnamon'], each: [0, 2, 5] }) }, { cats: { cinnamon: 0 } })).toBe('The Phantom beat Cinnamon Bun, who is worth 5 points at their bowl. 2 points their way.');
  expect(line('inkblot', 'toby', 'couch', 'you', {}, { you: house({ more: 4 }) }, { cats: { inkblot: 0 } }, [{ kind: 'leaves', cat: 'phantom', sent_by: 'inkblot', does: 'sends', side: 'you' }, { kind: 'points', cat: 'inkblot', side: 'you', points: 4 }])).toBe('Madam Inkblot sent The Phantom away for 4 points. 4 points your way.');
  expect(line('mayhem', 'toby', 'bowl', 'you', { foe: house({ bowl: four }) }, { you: house({ bowl: four }) }, { cats: { mayhem: 0 } }, sends('mayhem', 'sends', 'foe', 'bowl', 'bowl', four, 'you'))).toBe('Princess Mayhem won, and traded the cats at both bowls. 24 points your way.');
  expect(line('whiskers', 'toby', 'sunbeam', 'foe', {}, { foe: house({ sunbeam: ['whiskers', 'toby'] }) }, { cats: { whiskers: 0 }, won: 0 })).toBe('Mister Whiskers beat Toby, and they picked the sunbeam. 4 points their way.');
});

it('names who made a bowl sick, and says so where it was sick already', () => {
  const [well, sick] = [house({ bowl: four }), house({ bowl: [...four, 'hairball'], each: [0, 2, -1], sick: true })];
  expect(line('phantom', 'toby', 'bowl', 'foe', { you: well }, { you: sick }, { cats: { hairball: 2 }, sick: { you: 3 } }, [{ kind: 'fills', cat: 'hairball', side: 'you' }])).toBe('Hairball came to your bowl, and everybody there got sick. 17 points their way.');
  expect(line('phantom', 'toby', 'bowl', 'you', { you: sick }, { you: house({ bowl: [...four, 'hairball', 'phantom', 'toby'], each: [0, 2, -1], sick: true }) }, { sick: { you: 6 }, won: 1 })).toBe('The Phantom beat Toby for the bowl, but everybody there is sick. 2 points their way.');
  expect(line('kevin', 'x', 'bowl', 'foe', { foe: house({ bowl: four }) }, { foe: house({ bowl: ['kevin'], couch: [...four, 'x'] }) }, { cats: { kevin: 0 } }, [{ kind: 'sick', side: 'foe' }, ...sends('kevin', 'drives', 'foe', 'bowl', 'couch', [...four, 'x'])])).toBe('Loud Kevin drove 5 cats from their bowl to their couch. 9 points your way.'); // well again before the round is over
});

it('the head over a round is that of the cat its line tells of', () => { // 2026-12-24: the Doctor sent ten cats away, and another cat looked down on it
  const board = (turn: number, foe: number, trick: object | null) => ({ turn, rounds: 2, you: house({}), foe: house({ couch: ['b'], more: foe }), trick, cards: { a: card('phantom'), b: card('landlord') } });
  const steps = [board(1, 0, { by: 'you' }), board(2, 5, { by: 'you' }), board(3, 9, null)].map((b, n) => ({
    n, undoes: null, board: b, beats: n ? [{ kind: 'fight', winner: 'you', lead: 'a', answer: 'b', place: 'bowl', without: n === 1 ? { cats: { b: 0 }, sick: {}, won: -5 } : { cats: {}, sick: {}, won: 0 } }] : [],
  })) as unknown as Step<CatsBoard>[];
  const { container } = render(<Story steps={steps} onRound={() => {}} />);
  expect([...container.querySelectorAll('.cats-story-cat')].map((head) => head.getAttribute('data-look'))).toEqual(['b', 'a']);
});

// 2026-12-24: Princess Mayhem traded a couch of three away in round 2 and Mittens ran off in round 6, and the page that said who had won showed neither.
it('a round in which cats changed houses or ran off has the head of the one that did it, on its side, though nobody got points', () => {
  const quiet = (beats: object[]) => line('mayhem', 'mittens', 'couch', 'foe', {}, {}, {}, beats);
  expect(quiet(sends('mayhem', 'sends', 'you', 'couch', 'couch', four, 'foe'))).toBe('Princess Mayhem won, and traded the cats on both couches. .');
  expect(quiet([{ kind: 'leaves', cat: 'mittens', side: 'you' }])).toBe('Princess Mayhem beat Mittens, who went away. .');
  expect(quiet([])).toBe('Princess Mayhem beat Mittens for the couch. .');
  const board = (turn: number) => ({ turn, rounds: 3, you: house({}), foe: house({}), trick: { by: 'foe' }, cards: { a: card('mayhem'), b: card('mittens') } });
  const beats = [[], sends('a', 'sends', 'you', 'couch', 'couch', four, 'foe'), [{ kind: 'leaves', cat: 'b', side: 'you' }], []];
  const steps = beats.map((more, n) => ({ n, undoes: null, board: board(n + 1), beats: n ? [{ kind: 'fight', winner: 'foe', lead: 'a', answer: 'b', place: 'couch' }, ...more] : [] })) as unknown as Step<CatsBoard>[];
  const { container } = render(<Story steps={steps} onRound={() => {}} />);
  expect([...container.querySelectorAll<HTMLElement>('.cats-story-rounds button')].map((b) => [b.dataset.did, b.querySelector('.cats-story-cat')!.getAttribute('data-look')])).toEqual([['foe', 'a'], ['you', 'b'], [undefined, 'a']]);
});

it('says beside who won what brought half of it or more', () => {
  expect(line('phantom', 'landlord', 'bowl', 'foe', {}, { foe: house({ bowl: ['phantom', 'landlord'], more: 7 }) }, { cats: { landlord: -6 }, won: 4 })).toBe('The Phantom beat The Landlord, who gets them a point for each cat on your couch. 13 points their way.');
});

it('adds up what a round would have come to over all that its winner chose in it', () => {
  const board = (turn: number, you: number, trick: object | null) => ({ turn, rounds: 2, you: house({ more: you }), foe: house({}), trick, cards: {} });
  const steps = [board(1, 0, { by: 'you' }), board(1, 2, { by: 'you' }), board(2, 6, null)].map((b, n) => ({
    n, undoes: null, board: b, beats: [[], [{ kind: 'fight', winner: 'you', lead: 'a', answer: 'b', place: 'couch', without: { cats: { a: -1, b: 5 }, sick: {}, won: -2 } }], [{ kind: 'leaves', cat: 'c', without: { cats: { a: 0 }, sick: { foe: 3 } } }]][n],
  })) as unknown as Step<CatsBoard>[];
  expect(roundsOf(steps)[0].without).toEqual({ cats: { a: -1, b: 9 }, sick: { foe: 5 }, won: -2 });
});
