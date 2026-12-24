import { describe, expect, it } from 'vitest';
import { played } from '../../beats';
import type { Beat, Move, Step } from '../../types';
import { SAYS, aboutCard, asksFor, beat, cameBack, fallsOf, isThrough, sayWay, span, spanOf, type Shown } from './words';
import { breaksIn, type Card, type Lie, type Scp } from './types';

const side = (side: string, hand: string[]) => ({ side, hand, hand_size: hand.length, library: 20, money: 5 });
const board = (hand: string[]) => ({ cards: { k1: { name: 'A lie' }, a: { name: 'Alpha' }, b: { name: 'Beta' } }, you: side('thieves', hand), foe: side('guards', []), cells: [{ heat: 2 }], office: {}, run: null }) as unknown as Scp;

// A lie burns before The Red-String Office draws. The count went 4, 6, 3: as if the two drawn cards had saved the hand (2026-12-22).
it('takes the cards a lie burns out of the hand before the cards drawn for it come in', () => {
  const before = board(['a', 'b', 'c', 'd']), after = board(['d', 'x', 'y']);
  const beats = [{ what: 'open', place: 'cell/1', card: 'k1' }, { what: 'lie', card: 'k1', n: 3 }, { what: 'burn', cards: ['a', 'b', 'c'], n: 3, why: 'lie' }, { what: 'draw', side: 'you' }, { what: 'draw', side: 'you' }];
  const step = { n: 1, by: 'you', kind: 'open', label: '', source: null, targets: [], undoes: null, beats, board: after } as unknown as Step<Scp>;
  expect(played(step, before, beat).map((p) => p.board.you.hand_size)).toEqual([1, 3]);
});

// The Helpful Knife burns two cards of whoever steals it. The great picture said "Stolen +1" and no more, and two cards were gone (2026-12-22).
it.each([
  ['stolen', [{ what: 'open', place: 'cell/1', card: 'k1' }, { what: 'steal', card: 'k1', worth: 1 }]],
  ['locked', [{ what: 'lock', place: 'cell/1', card: 'k1', worth: 1 }]],
])('says with a monster that is %s how many cards it burns', (outcome, first) => {
  const before = board(['a', 'b', 'c', 'd']), beats = [...first, { what: 'burn', cards: ['a', 'b'], n: 2, why: 'card' }];
  const step = { n: 1, by: 'you', kind: 'open', label: '', source: null, targets: [], undoes: null, beats, board: board(['c', 'd']) } as unknown as Step<Scp>;
  const shown = played(step, before, beat);
  expect(shown).toHaveLength(1);
  expect(shown[0].beat as Shown).toMatchObject({ outcome, n: 1, burns: 2, burned: ['a', 'b'] });
  expect(shown[0].beat.says).toMatch(/A lie.*burns 2 cards: Alpha, Beta$/); // the record said nothing of them (2026-12-24)
  expect(shown[0].board.you.hand_size).toBe(2);
});

// The curtain said 1 as if it were exact, and The Answer Box took 3 (2026-12-23).
it('says from the least to the most a lie may take, and on a board from before the lies were listed the most', () => {
  const lies: Lie[] = [{ name: 'The Answer Box', left: 2, burns: 3, money: 0 }, { left: 9, burns: 1, money: 0 }];
  expect(span(spanOf(lies, 'burns', 3))).toBe('1–3');
  expect(span(spanOf([lies[1]], 'burns', 1))).toBe('1');
  expect(span(spanOf(undefined, 'burns', 2))).toBe('2');
});

// They walked on through The Blindfold Theater for 1 heat, and it slammed shut behind the heat's own beat, with sparks and iron (2026-12-23).
it('leaves a door open that they have come through, whatever else comes of it', () => {
  const beats = [{ kind: 'take', card: 'd1' }, { kind: 'heat', place: 'cell/1' }] as unknown as Beat[], nobody = () => false;
  expect(isThrough(beats, 'd1', nobody)).toBe(true);
  expect(isThrough(beats, 'd2', nobody)).toBe(false); // the next one is shut
  expect(isThrough([{ kind: 'way', card: 'd1', by_crew: 'redline' }] as unknown as Beat[], 'd1', (crew) => crew === 'redline')).toBe(false);
});

// The match they had struck in the shaft burned on over the picture of what they had taken, as long as the step was told (2026-12-23).
it('is over with a break-in of theirs once the curtain is open, though its step goes on', () => {
  const coming = { kind: 'run', placement: 'cell/1' }, out = { run: null }, inside = { run: { place: 'cell/1' } } as unknown as Pick<Scp, 'run'>;
  expect(breaksIn({ coming, beats: [], board: out })).toBe('cell/1');
  expect(breaksIn({ coming, beats: [{ kind: 'run' }, { kind: 'heat' }], board: inside })).toBe('cell/1');
  expect(breaksIn({ coming, beats: [{ kind: 'run' }, { kind: 'heat' }, { kind: 'reveal' }], board: out })).toBeNull();
  expect(breaksIn({ coming, beats: [{ kind: 'run' }, { kind: 'reveal' }, { kind: 'burn' }], board: inside })).toBeNull(); // The Concrete Saint burns two more cards after it
  expect(breaksIn({ coming: { kind: 'gain', placement: null }, beats: [], board: out })).toBeNull();
});

// A button at a door has two words and a price since 2026-12-23: what it means is told of it.
it.each([
  ['break', 'Chief Sato breaks it: 2', null, 'Chief Sato breaks the door for 2 money, and you walk on.'],
  ['break', 'Break it', 'Nobody in your crew breaks a wall', 'Nobody in your crew breaks a wall.'],
  ['way', 'The Borrowed Lock: walk past it, and it is used up', null, 'The Borrowed Lock: walk past it, and it is used up.'],
  ['take', 'Walk on: 2 heat', null, 'Walk on: 2 heat. The door stays closed behind you.'],
  ['close', 'Close The Night Desk: 0', null, 'It stays closed from now on. You pay nothing.'],
])('says what %s means: %s', (kind, label, why_not, said) => {
  expect(sayWay({ kind, label, why_not } as Move, false)).toBe(said);
});

it('says of a shot that it is the end when it burns more than the hand has', () => {
  const walk = { kind: 'take', label: 'Walk on: 2 of your cards burn', why_not: null } as Move;
  expect(sayWay(walk, false, 1)).toBe('Walk on: 2 of your cards burn. You have 1, so you lose the match.');
  expect(sayWay(walk, false, 2)).toBe('Walk on: 2 of your cards burn. The door stays closed behind you.');
});

// Heat said the same three sentences on every cell, of a lie too that it might be locked up (2026-12-23).
it('says of heat what it does to the very card it is on', () => {
  const monster = { name: 'The Concrete Saint', kind: 'monster', need: 3 } as Card, lie = { name: 'The Answer Box', kind: 'trap' } as Card, hidden = { hidden: true, laid: true } as unknown as Card;
  expect(SAYS.heat(1, monster)).toBe('1 of the 3 heat this monster needs to be locked up.');
  expect(SAYS.heat(3, monster)).toBe('3 heat: enough to lock this monster up.');
  expect(SAYS.heat(1, lie)).toBe('1 heat: this lie burns 1 card more.');
  expect(SAYS.heat(2, hidden)).toBe('2 heat: a lie burns 2 cards more, and a monster that needs 2 or less can be locked up.');
});

// A door in the hand had its price in the corner like a card that is paid for when it is played, and not what the leader takes off (2026-12-23).
it('says what closing a door takes, and who has made it less', () => {
  const door = { name: 'The Black Vault', kind: 'door', door: 'wall', strength: 8, cost: 2, text: '' } as Card;
  expect(aboutCard(door).text).toBe('Strength 8. Closing it costs 2.');
  expect(aboutCard({ ...door, cost: 0, printed: 2, cost_by: ['Warden Vela Cross'] }).text).toBe('Strength 8. Closing it costs 0 instead of 2, because of Warden Vela Cross.');
});

// Archive Sprint takes two of five cards. It said "Choose one", twice (2026-12-24).
it('says how many cards it asks for, and after the first how many more', () => {
  const asks = (left: number, card = 'k1', kind = 'find') => ({ question: { who: 'you', kind, card, cards: [], left } }) as unknown as Scp;
  const none = { question: null } as Scp;
  expect([asksFor(asks(2), none), asksFor(asks(1), asks(2)), asksFor(asks(1), undefined), asksFor(asks(1), asks(1, 'k2'))]).toEqual(['Choose two', 'Choose one more', 'Choose one', 'Choose one']);
  expect(asksFor(none, asks(1))).toBeUndefined();
});

// The same Paperclip Colony filled the page for 1.6 seconds three times (2026-12-24).
it('hangs a stolen monster over the page for half as long once one of its name is stolen, and longer if cards burn with it', () => {
  const lasts = (won: string[], ...more: object[]) => {
    const at = board(['a', 'b']), was = { ...at, you: { ...at.you, won }, cards: { ...at.cards, w1: { name: 'A lie' }, w2: { name: 'Another' } } } as unknown as Scp;
    const beats = [{ what: 'open', place: 'cell/1', card: 'k1' }, { what: 'steal', card: 'k1', worth: 1 }, ...more];
    return played({ n: 1, by: 'you', kind: 'open', label: '', source: null, targets: [], undoes: null, beats, board: was } as unknown as Step<Scp>, was, beat)[0].beat.lasts;
  };
  expect([lasts([]), lasts(['w2']), lasts(['w1']), lasts(['w1'], { what: 'burn', cards: ['a'], n: 1, why: 'card' })]).toEqual([2.6, 2.6, 1.3, 3.1]);
});

// Press Conference showed the card without a moment of its own (2026-12-24).
it('hangs a small curtain where the thieves have looked, and none for the guards', () => {
  const cards = { ...board([]).cards, k7: { name: 'The Concrete Saint', kind: 'monster' } }, cells = [{ place: 'cell/1', card: 'in/1', heat: 1 }];
  const told = (mine: string) => {
    const was = { ...board([]), cards: { ...cards, 'in/1': { hidden: true } }, cells, you: side(mine, []) } as unknown as Scp, after = { ...was, cards, cells: [{ ...cells[0], card: 'k7' }] } as unknown as Scp;
    return played({ n: 1, by: 'you', kind: 'play', label: '', source: 'a', targets: [], undoes: null, beats: [{ what: 'look', place: 'cell/1', card: 'k7' }, { what: 'draw', side: 'you' }], board: after } as unknown as Step<Scp>, was, beat);
  };
  const [looked] = told('thieves');
  expect(looked.beat).toMatchObject({ kind: 'look', card: 'k7', place: 'cell/1', says: 'Behind the curtain of cell 1: The Concrete Saint, a monster' });
  expect(looked.board.cells[0].card).toBe('in/1'); // the one in its cell stays shut until then
  expect(told('guards').map((x) => x.beat.kind)).not.toContain('look');
});

it('says who breaks a door once it is closed, for what, and when they cannot pay it', () => {
  expect([SAYS.closed('Marshal Rane Cross', 0, 6), SAYS.closed('Chief Sato', 3, 6), SAYS.closed('Chief Sato', 5, 2), SAYS.closed(undefined, 0, 6)]).toEqual([
    'Once it is closed, Marshal Rane Cross breaks it for no money.', 'Once it is closed, Chief Sato breaks it for 3 money.', 'Once it is closed, Chief Sato breaks it for 5 money, and they have 2.', 'Nobody of their crew can break it.']);
});

// The best bluff of a match took ten money: the curtain said "A lie" and was gone, and a second later a small "-10" stood in a corner (2026-12-24).
describe('what a curtain takes and gives', () => {
  const at = board(['a', 'b']), cards = { ...at.cards, k1: { name: 'The Bureaucratic Labyrinth', kind: 'door' } };
  const was = { ...at, cards: { ...at.cards, k1: { hidden: true, laid: true } }, you: { ...at.you, side: 'thieves', money: 18 }, foe: { ...at.foe, side: 'guards', money: 3 } } as unknown as Scp, after = { ...was, cards } as unknown as Scp;
  const told = (before: Scp, ...beats: object[]) => played({ n: 1, by: 'you', kind: 'open', label: '', source: null, targets: [], undoes: null, beats: [{ what: 'open', place: 'cell/1', card: 'k1' }, ...beats], board: after } as unknown as Step<Scp>, before, beat);
  const lie = (n: number) => ({ what: 'lie', card: 'k1', n }), money = (side: string, n: number) => ({ what: 'money', side, n }), burn = (...c: string[]) => ({ what: 'burn', cards: c, n: c.length });

  it('is seen on it, all of it, and not once more afterwards', () => {
    const [shown, ...more] = told(was, money('you', -10), lie(1), burn('a'), money('foe', 2));
    expect(more).toEqual([]);
    expect(shown.beat).toMatchObject({ kind: 'reveal', outcome: 'lie', pays: 10, burned: ['a'], brings: [{ side: 'guards', what: 'money', n: 2 }] });
    expect([shown.board.you.money, shown.board.foe.money, shown.board.you.hand]).toEqual([8, 5, ['b']]);
    expect(shown.beat.says).toBe(`Behind the last door: The Bureaucratic Labyrinth, which burns 1 card: ${at.cards.a.name}. The thieves lose 10 money. The guards gain 2 money.`);
  });

  it('is half as long to look at when there is nothing, or when they knew it for a lie', () => {
    const lasts = (before: Scp, ...beats: object[]) => told(before, ...beats)[0].beat.lasts!, knew = { ...was, cards } as unknown as Scp;
    expect(lasts(was, lie(0))).toBe(1.3);
    expect(lasts(knew, lie(0))).toBe(1.3);
    expect(lasts(was, lie(1), burn('a'))).toBe(3.1); // until they have come out of the hand and are ash
    expect(lasts(knew, lie(1), burn('a'))).toBeLessThan(2.5);
    expect(lasts(was, money('you', -10), lie(0))).toBeGreaterThan(2.6); // so much money takes longer to fall
  });
});

// The Mirror That Interviews You had gone back to the office, and told the thieves "It has gone back to your hand once" (2026-12-24).
it('speaks to whoever reads it, on a card, at the curtain and of a lie', () => {
  const words = { text: 'It goes back to your hand.', across: "It goes back to the guards' hand." }, mirror = { name: 'The Mirror', kind: 'monster', side: 'guards', need: 3, worth: 2, ...words };
  const lie = { name: 'The Ghost', kind: 'trap', side: 'guards', text: 'A lie. It comes back to your hand.', across: "A lie. It comes back to the guards' hand." };
  const laid = { office: { place: 'cell/0', card: null }, cells: [{ place: 'cell/1', card: 'k1', lie_burns: 1 }] } as unknown as Scp;
  expect(aboutCard(mirror as unknown as Card).text).toContain("the guards' hand");
  expect(aboutCard({ ...mirror, across: undefined } as unknown as Card).text).toContain('your hand');
  expect(aboutCard(lie as unknown as Card, 'k1', laid).text).toMatch(/It comes back to the guards' hand\.$/);
  expect(SAYS.suspect({ name: 'The Mirror', art: '', need: 3, worth: 2, left: 1, ...words }, false)).toContain("the guards' hand");
  expect(SAYS.lies({ left: 1, burns: 1, money: 0, name: lie.name, text: lie.text, across: lie.across })).toBe("The Ghost. A lie. It comes back to the guards' hand.");
});

// "The Mirror That Interviews You" was behind the last door, and then nothing stood on the page: it had gone back to the office (2026-12-24).
it('knows the monster that has just gone back to the guards, until something else is done', () => {
  const step = (...beats: object[]) => ({ beats }) as unknown as Step<Scp>, slips = step({ what: 'open', card: 'k1' }, { what: 'slips', card: 'k1', place: 'cell/2' });
  expect([cameBack({ coming: null, step: slips }), cameBack({ coming: {}, step: slips }), cameBack({ coming: null, step: step({ what: 'open', card: 'k1' }) })]).toEqual(['k1', undefined, undefined]);
});

// What the Wrecking Crew does to a door looked like any other break: it slid aside (critic-14a, 2026-12-24).
it('lets the halves of a door fall that is wrecked by the blow, and of no other', () => {
  const at = { ...board(['a']), cells: [{ heat: 2, doors: ['k1', 'b'] }], run: { door: 'k1', at: 0, path: ['k1'], place: 'cell/1' } } as unknown as Scp;
  const goes = (...more: object[]) => {
    const beats = [{ what: 'break', card: 'k1', by: 'a', n: 1 }, ...more] as unknown as Beat[];
    const told = played({ n: 1, by: 'you', kind: 'break', label: '', source: 'a', targets: [], undoes: null, beats, board: at } as unknown as Step<Scp>, at, beat).map((b) => b.beat);
    return told.map((_, i) => fallsOf(told.slice(0, i + 1), beats, 'k1'));
  };
  expect([goes(), goes({ what: 'wreck', card: 'k1' }), goes({ what: 'wreck', card: 'b' })]).toEqual([[undefined], ['loose', 'down'], [undefined, undefined]]);
});

// The Burning Elevator on a door nobody had closed yet: the card that is turned up as it goes has another name than the "?" that stood there, and nothing was seen to fall (2026-12-24).
it('wrecks the very door that goes, whether it was known or not', () => {
  const at = (doors: string[]) => ({ ...board([]), cells: [{ heat: 0, card: null, doors }] }) as unknown as Scp;
  const wrecks = (card: string, was: string[], is: string[]) => {
    const step = { n: 1, by: 'you', kind: 'play', label: '', source: null, targets: [], undoes: null, beats: [{ what: 'wreck', card }], board: at(is) } as unknown as Step<Scp>;
    return played(step, at(was), beat)[0].beat.targets;
  };
  expect(wrecks('k1', ['k1', 'x2'], ['x2'])).toEqual(['k1']);
  expect(wrecks('k1', ['x1', 'x2'], ['x2'])).toEqual(['x1']);
});
