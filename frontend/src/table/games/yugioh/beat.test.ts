import { expect, it } from 'vitest';
import type { Beat, Step } from '../../types';
import { played } from '../../beats';
import { patched } from '../../kit/compare';
import { beat, causeOf, leaves, type Happened } from './beat';
import { castOf } from './cast';
import { clockOf } from './strike';
import { greatest, historyOf } from './Story';
import type { DuelBoard } from './types';

/** 2026-12-23: a struck monster stood cracked until the life had gone down; and the one that had broken it walked on into the empty middle. */
it('breaks who falls under the blow, before the life goes down, and leaves nobody attacking one that is gone', () => {
  const side = (id: string | null, grave: string[] = []) => ({ monsters: [id], backs: [], hand: [], grave, banished: [], extra: [], life: 8000 });
  const cards = { a: { name: 'Blade', stands: 'atk' }, t: { name: 'Wall', stands: 'atk' } };
  const before = { active: 'you', you: side('a'), foe: side('t'), cards, chain: [], clashes: {}, moment: null } as unknown as DuelBoard;
  const after = { ...before, foe: { ...side(null, ['t']), life: 7400 } } as unknown as DuelBoard;
  const beats = [
    { what: 'attack', who: 'you', card: 'a', target: 't' },
    { what: 'clash', card: 'a', target: 't', attack: 1600, against: 1000, to_attacker: 0, to_target: 600 },
    { what: 'hurt', who: 'foe', n: 600, card: 'a' },
    { what: 'destroy', who: 'foe', card: 't', by: 'battle' },
  ];
  const step = { n: 1, by: 'you', kind: 'attack', source: 'a', targets: ['t'], beats, board: after } as unknown as Step<DuelBoard>;
  let board = before;
  const seen = beats.map((raw) => {
    const b = beat(raw, board, step)!;
    board = patched(board, b.set);
    return { what: b.kind, stands: board.foe.monsters[0], life: board.foe.life, fights: !!board.moment };
  });
  expect(seen).toEqual([
    { what: 'attack', stands: 't', life: 8000, fights: true }, { what: 'clash', stands: 't', life: 8000, fights: true },
    { what: 'destroy', stands: null, life: 8000, fights: false }, { what: 'hurt', stands: null, life: 7400, fights: false },
  ]);
});

/** 2026-12-23: a face-down card that was guessed right broke with its back up: nobody saw what it had been. */
it('turns up a card that was guessed right before it breaks, and shows nothing of one that was not', () => {
  const side = (backs: string[], grave: string[] = []) => ({ monsters: [], backs, hand: [], grave, banished: [], extra: [], life: 8000 });
  const back = { kind: 'back', hidden: true, answers: [] };
  const before = { active: 'you', you: side([]), foe: side(['t']), cards: { t: back }, chain: [], clashes: {}, moment: null } as unknown as DuelBoard;
  const seen = (right: boolean) => {
    const beats = [{ what: 'guess', who: 'you', card: 't', said: 'attack', right }, ...(right ? [{ what: 'destroy', who: 'foe', card: 't' }] : [])];
    const after = right ? { ...before, foe: side([], ['t']), cards: { t: { kind: 'trap', name: 'Mirror Force', answers: ['attack'] } } } : before;
    const step = { n: 1, by: 'you', kind: 'guess', source: 't', targets: [], beats, board: after } as unknown as Step<DuelBoard>;
    const { cards, foe } = patched(before, beat(beats[0], before, step)!.set);
    return [foe.backs, cards.t.hidden, cards.t.name];
  };
  expect(seen(true)).toEqual([['t'], undefined, 'Mirror Force']);
  expect(seen(false)).toEqual([['t'], true, undefined]);
});

/** 2026-12-23: a monster that attacked the player struck the bare floor, and the life went down a third of a second later, far from it. */
it('takes from a life at the very moment a monster runs into it', () => {
  const side = (id: string | null, life = 8000) => ({ monsters: [id], backs: [], hand: [], grave: [], banished: [], extra: [], life });
  const before = { active: 'you', you: side('a'), foe: side(null, 1600), cards: { a: { name: 'Blade', stands: 'atk' } }, chain: [], clashes: {}, moment: null } as unknown as DuelBoard;
  const told = (n: number) => {
    const beats = [{ what: 'clash', card: 'a', target: null, attack: n, to_target: n }, { what: 'hurt', who: 'foe', n, card: 'a' }];
    const step = { n: 1, by: 'you', kind: 'attack', source: 'a', targets: [], beats, board: before } as unknown as Step<DuelBoard>;
    const [blow, falls] = [beat(beats[0], before, step)!, beat(beats[1], before, step)!] as [Beat & Parameters<typeof clockOf>[1], Beat];
    const ms = 500 * blow.lasts!;
    return { late: ms - clockOf(ms, blow).meets, life: falls.set!['foe.life'], whole: clockOf(ms, blow).whole };
  };
  expect(told(1500)).toEqual({ late: 0, life: 100, whole: 500 });
  expect(told(1600)).toEqual({ late: 0, life: 0, whole: 800 });
});

/** 2026-12-24: after the blow that ended the match its monster walked home, and the court broke 0.85 s after the contact: two events, and the cause of the second forgotten. */
it('keeps whoever took the last of a life there until the match is over, and that is a breath later', () => {
  const side = (id: string | null, life = 8000) => ({ monsters: [id], backs: [], hand: [], grave: [], banished: [], extra: [], life });
  const before = { active: 'you', you: side('a'), foe: side(null, 1600), cards: { a: { name: 'Blade', stands: 'atk' } }, chain: [], clashes: {}, moment: null } as unknown as DuelBoard;
  const after = (n: number) => {
    const beats = [{ what: 'attack', who: 'you', card: 'a', target: null }, { what: 'clash', card: 'a', target: null, attack: n, to_target: n }, { what: 'hurt', who: 'foe', n, card: 'a' }];
    const step = { n: 1, by: 'you', kind: 'attack', source: 'a', targets: [], beats, board: { ...before, foe: side(null, 1600 - n) }, undoes: null } as unknown as Step<DuelBoard>;
    const { beat: falls, board } = played(step, before, beat)[2];
    return { life: board.foe.life, stays: !!board.moment, lasts: falls.lasts ?? 1 };
  };
  expect(after(1500)).toEqual({ life: 100, stays: false, lasts: 1 });
  const last = after(1600), ms = last.lasts * 0.42 * 1300; // as pace.ts reads it
  expect([last.life, last.stays, ms > 300 && ms < 450]).toEqual([0, true, true]);
});

/** 2026-12-23: a monster of theirs came down on the court while it was still held up beside it: one card, seen twice. */
it('lays down the card that was held up, and leaves up a spell that brings another', () => {
  const none = { monsters: [null], backs: [null], hand: [], grave: [], banished: [], extra: [], life: 8000 };
  const before = { active: 'foe', you: none, foe: none, cards: {}, chain: [], clashes: {}, moment: null } as unknown as DuelBoard;
  const after = { ...before, foe: { ...none, monsters: ['m'] }, cards: { m: { name: 'Blade' }, s: { name: 'Call' } } } as unknown as DuelBoard;
  const lands = { what: 'land', who: 'foe', card: 'm', stands: 'atk' };
  const lays = (source: string) => beat(lands, before, { n: 1, by: 'foe', kind: 'summon', source, targets: [], beats: [lands], board: after } as unknown as Step<DuelBoard>)!.down;
  expect([lays('m'), lays('s')]).toEqual([true, undefined]);
});

/** 2026-12-23: a trap was put on the pile and then somebody broke. It goes to what it takes itself, and lies there until all is done. */
it('sends a card that takes something to it before that breaks, and one that takes nothing nowhere', () => {
  const side = (id: string | null, backs: string[] = [], grave: string[] = []) => ({ monsters: [id], backs, hand: [], grave, banished: [], extra: [], life: 8000 });
  const cards = { a: { name: 'Blade', kind: 'monster' }, s: { name: 'Raigeki Break', kind: 'trap' }, w: { name: 'Pot of Greed', kind: 'spell' } };
  const link = (card: string) => ({ card, by: 'foe', targets: [], undone: false });
  const works = (card: string, takes: string[]) => {
    const before = { active: 'you', you: side('a'), foe: side(null, [card]), cards, chain: [link(card)], clashes: {}, moment: null } as unknown as DuelBoard;
    const beats = [{ what: 'works', who: 'foe', card }, ...takes.map((id) => ({ what: 'destroy', who: 'you', card: id }))];
    const step = { n: 1, by: 'foe', kind: 'answer', source: card, targets: [], beats, board: { ...before, you: takes.length ? side(null, [], takes) : before.you, foe: side(null, [], [card]), chain: [] } } as unknown as Step<DuelBoard>;
    const table = { coming: step, beatMs: 500, lookingBack: false }, own = beat(beats[0], before, step), goes = own && castOf(before, { ...table, beat: own, beats: [own] });
    const then = takes.length ? patched(before, beat(beats[1], before, step)!.set) : before;
    return { on: goes?.on ?? null, fell: then.you.monsters[0] === null, lies: then.chain.map((l) => l.card), done: then.foe.grave };
  };
  expect(works('s', ['a'])).toEqual({ on: ['a'], fell: true, lies: ['s'], done: [] });
  expect(works('w', [])).toEqual({ on: null, fell: false, lies: ['w'], done: [] });
});

const EMPTY = { monsters: [null, null, null, null, null], backs: [null, null, null, null, null], hand: [], grave: [], banished: [], extra: [], life: 8000 };
/** What is told of a step in which `beats` happen and `m` comes to stand on `side`: what each beat holds up, and who stands there after it. */
function told(by: 'you' | 'foe', source: string | null, side: 'you' | 'foe', beats: Record<string, unknown>[], m: Record<string, unknown>, chain: unknown[] = []) {
  const before = { active: by, you: EMPTY, foe: EMPTY, cards: {}, chain, clashes: {}, moment: null } as unknown as DuelBoard;
  const after = { ...before, chain: [], [side]: { ...EMPTY, monsters: ['m', null, null, null, null] }, cards: { m } } as unknown as DuelBoard;
  const step = { n: 1, by, kind: 'pick', source, targets: [], beats, undoes: null, board: after } as unknown as Step<DuelBoard>;
  return played(step, before, beat).map(({ beat: b, board }) => ({ what: b.kind, shows: b.shows ?? null, down: !!b.down, stands: board[side].monsters[0], lasts: b.lasts ?? 1 }));
}
const comes = (who: string, from: string | null) => [{ what: 'comes', who, card: 'm', from }, { what: 'land', who, card: 'm', stands: 'atk', how: 'special' }];

/** 2026-12-23: Black Luster Soldier, paid for by two choices, stood on the court from one picture to the next: not held up, not laid down. */
it('holds up whoever of theirs comes by a choice, and lays that very card down; the greatest has longer for both', () => {
  const [up, down] = told('foe', null, 'foe', comes('foe', 'hand'), { kind: 'monster', name: 'Blade Knight', atk: 1600, stands: 'atk' });
  expect([up, down]).toEqual([{ what: 'comes', shows: 'm', down: false, stands: null, lasts: 1 }, { what: 'land', shows: null, down: true, stands: 'm', lasts: 1 }]);
  const great = told('foe', null, 'foe', comes('foe', 'hand'), { kind: 'monster', name: 'Black Luster Soldier', atk: 3000, stands: 'atk' });
  expect(great.map((b) => b.lasts > 1)).toEqual([true, true]);
  // The one that was played itself is up already, one that a card makes has no card to hold up, and yours you have just chosen.
  expect(told('foe', 'm', 'foe', comes('foe', 'hand'), {}).map((b) => b.what)).toEqual(['land']);
  expect(told('foe', 's', 'foe', comes('foe', null), {}).map((b) => b.what)).toEqual(['land']);
  expect(told('foe', null, 'you', comes('you', 'grave'), {}).map((b) => b.what)).toEqual(['land']);
});

/** 2026-12-23: after each of your own summons and sets the court was closed for two thirds of a second, half of it without anything moving. */
it('lets you go on at once after your own card is laid, unless something else is still at work', () => {
  const land = { what: 'land', who: 'you', card: 'm', stands: 'atk', how: 'summon' }, gives = { what: 'heal', who: 'you', n: 500 };
  expect(told('you', 'm', 'you', [land], {})).toEqual([]);
  expect(told('you', null, 'you', comes('you', 'deck'), {})).toEqual([]);
  expect(told('you', 'm', 'you', [gives, land], {}).map((b) => b.what)).toEqual(['heal']);
  expect(told('you', 'm', 'you', [land, gives], {}).map((b) => b.what)).toEqual(['land', 'heal']);
  expect(told('you', null, 'you', [land], {}, [{ card: 's', by: 'you', targets: [], undone: false }]).map((b) => b.what)).toEqual(['land']);
  // What they do begins when it lies there; that they only let it come takes no time at all.
  const step = (by: string, ...beats: Record<string, unknown>[]) => ({ by, kind: beats.length ? 'summon' : 'pass', beats, board: { cards: { m: {} } } }) as unknown as Step<DuelBoard>, none = { chain: [] } as unknown as DuelBoard;
  expect([[land], [gives]].map((own) => [step('foe', gives), step('foe'), step('you', land), undefined].map((next) => leaves(step('you', ...own), none, next) > 0))).toEqual([[true, false, false, true], [false, false, false, false]]);
});

/** 2026-12-24: Mobius broke a face-down card, and red shards were all that was ever seen of it: it had been Mirror Force. */
it('turns up what is struck face-down, all at once, before it breaks', () => {
  const back = { kind: 'back', hidden: true, down: true, answers: [] }, trap = { kind: 'trap', name: 'Mirror Force', answers: ['attack'] }, wall = { kind: 'monster', name: 'Sangan', atk: 1000 };
  const before = { active: 'you', you: { ...EMPTY, backs: ['s'] }, foe: { ...EMPTY, monsters: ['m', null], backs: ['a', null] }, cards: { a: back, m: { ...back, stands: 'set' }, s: { name: 'Some Storm', kind: 'spell' } }, chain: [], clashes: {}, moment: null } as unknown as DuelBoard;
  const after = { ...before, foe: { ...EMPTY, grave: ['a', 'm'] }, cards: { ...before.cards, a: trap, m: wall } } as unknown as DuelBoard;
  const beats = [{ what: 'bare', cards: { a: trap, m: wall } }, { what: 'destroy', who: 'foe', card: 'a' }, { what: 'destroy', who: 'foe', card: 'm' }];
  const step = { n: 1, by: 'you', kind: 'pick', source: null, targets: [], beats, undoes: null, board: after } as unknown as Step<DuelBoard>;
  const seen = played(step, before, beat).map(({ beat: b, board }) => ({ what: b.kind, lie: [board.foe.backs[0], board.foe.monsters[0]], open: ['a', 'm'].map((id) => (board.cards[id].hidden ? null : board.cards[id].name)) }));
  expect(seen).toEqual([{ what: 'bare', lie: ['a', 'm'], open: ['Mirror Force', 'Sangan'] }, { what: 'destroy', lie: [null, null], open: ['Mirror Force', 'Sangan'] }]);
});

/** 2026-12-24: Lightning Vortex that asks for a card first struck the canal: it was in no chain any more when it came to work. */
it('strikes what it takes from where it lies, when it has asked for something first', () => {
  const cards = { v: { name: 'Lightning Vortex', kind: 'spell', up: true }, a: { name: 'Blade', atk: 1900 }, b: { name: 'Lance', atk: 1000 }, h: { name: 'Frog' } };
  const before = { active: 'you', you: { ...EMPTY, hand: ['h'], hand_size: 1, backs: ['v'] }, foe: { ...EMPTY, monsters: ['a', 'b'] }, cards, chain: [], clashes: {}, moment: null } as unknown as DuelBoard;
  const after = { ...before, you: { ...EMPTY, grave: ['h', 'v'] }, foe: { ...EMPTY, grave: ['a', 'b'] } } as unknown as DuelBoard;
  const beats = [{ what: 'discard', who: 'you', card: 'h' }, { what: 'works', who: 'you', card: 'v' }, ...['a', 'b'].map((card) => ({ what: 'destroy', who: 'foe', card }))];
  const step = { n: 1, by: 'you', kind: 'pick', source: null, targets: ['h'], beats, undoes: null, board: after } as unknown as Step<DuelBoard>;
  const [pays, works] = played(step, before, beat), table = { coming: step, beatMs: 500, lookingBack: false };
  expect([pays.beat.kind, pays.board.you.hand, pays.board.you.grave]).toEqual(['discard', [], ['h']]);
  expect(castOf(works.board, { ...table, beat: works.beat, beats: [pays.beat, works.beat] })).toMatchObject({ id: 'v', on: ['a', 'b'], held: false });
});

it('knows in whose element something goes: whoever cost a tribute and did it, until somebody else begins', () => {
  const cards = { m: { name: 'Mobius', kind: 'monster', attribute: 'WATER', atk: 2400, tributes: 1, stands: 'atk' }, b: { name: 'Bug', kind: 'monster', attribute: 'EARTH', atk: 450, stands: 'atk' } } as unknown as DuelBoard['cards'];
  const by = (...told: [what: string, card?: string][]) => causeOf(told.map(([what, card]) => ({ what, card })) as Happened[], cards)?.attribute;
  expect(by(['aim', 'm'], ['bare'], ['destroy', 'x'])).toBe('WATER');
  expect(by(['tribute', 't'], ['land', 'm'], ['discard', 'x'])).toBe('WATER');
  expect(by(['aim', 'm'], ['answer', 's'], ['destroy', 'x'])).toBeUndefined(); // the answer did it
  expect(by(['aim', 'b'], ['destroy', 'x'])).toBeUndefined();
  expect(by(['clash', 'm'], ['destroy', 'x'])).toBeUndefined();
});

it('burns the card that fire takes out of a hand, and yours lies there until it has', () => {
  const cards = { t: { name: 'Thestalos', kind: 'monster', attribute: 'FIRE', atk: 2400, tributes: 1, stands: 'atk' }, h: { name: 'Frog' } };
  const board = { active: 'foe', you: { ...EMPTY, hand: ['h'], hand_size: 1 }, foe: { ...EMPTY, hand_size: 2, monsters: ['t'] }, cards, chain: [], clashes: {}, moment: null } as unknown as DuelBoard;
  const seen = (who: 'you' | 'foe') => {
    const step = { n: 1, by: 'foe', kind: 'summon', source: 't', targets: [], undoes: null, board, beats: [{ what: 'land', who: 'foe', card: 't', stands: 'atk' }, { what: 'discard', who, card: 'h' }] } as unknown as Step<DuelBoard>;
    const { beat: b, board: now } = played(step, board, beat)[1];
    return [(b as { burns?: boolean }).burns, now.you.hand, now.foe.hand_size];
  };
  expect(seen('you')).toEqual([true, ['h'], 2]);
  expect(seen('foe')).toEqual([true, ['h'], 1]);
});

/** 2026-12-24: the Vortex that took four monsters and decided the match was not among what the last page tells. */
it('counts a spell that takes monsters among the greatest blows, by what they could strike with', () => {
  const cards = { v: { name: 'Lightning Vortex' }, a: { atk: 1900 }, b: { atk: 3000 } };
  const board = (life: number, monsters: string[], turn: number) => ({ turn, own_turn: turn, active: 'foe', you: { ...EMPTY, life, monsters }, foe: EMPTY, cards }) as unknown as DuelBoard;
  const hurt = (n: number) => ({ what: 'hurt', who: 'you', n, card: 'x' });
  const step = (n: number, beats: Record<string, unknown>[], b: DuelBoard) => ({ n, by: 'foe', kind: 'play', source: null, targets: [], beats, undoes: null, board: b }) as unknown as Step<DuelBoard>;
  const steps = [
    step(0, [], board(8000, ['a', 'b'], 1)), step(1, [hurt(800)], board(7200, ['a', 'b'], 2)), step(2, [hurt(900)], board(6300, ['a', 'b'], 3)), step(3, [hurt(1000)], board(5300, ['a', 'b'], 4)),
    step(4, [{ what: 'works', who: 'foe', card: 'v' }, ...['a', 'b'].map((card) => ({ what: 'destroy', who: 'you', card }))], board(5300, [], 5)), step(5, [hurt(5300)], board(0, [], 6)),
  ];
  expect(greatest(historyOf(steps).blows, 'you').map((b) => [b.at.n, b.much, b.fell ?? 0])).toEqual([[3, 1000, 0], [4, 4900, 2], [5, 5300, 0]]);
});

/** Critic, 2026-12-24: what a card takes itself had no blow. It is on its way first, longer for more; and out of one ring both lives are hit at once. */
it('lets what a card takes fly before the life goes down, and takes from both at once where it goes to both', () => {
  const side = () => ({ monsters: [], backs: [], hand: [], grave: [], banished: [], extra: [], life: 8000 });
  const board = { active: 'you', you: side(), foe: side(), cards: { r: { name: 'Ring' } }, chain: [], clashes: {}, moment: null } as unknown as DuelBoard;
  const told = (...beats: object[]) => {
    let now = board;
    return beats.map((raw) => {
      const b = beat(raw as Record<string, unknown>, now, { n: 1, by: 'you', kind: 'play', source: 'r', targets: [], beats, board } as unknown as Step<DuelBoard>);
      if (b) now = patched(now, b.set);
      return b && [now.you.life, now.foe.life, b.lasts];
    });
  };
  const burn = (n: number, more = {}) => ({ what: 'burn', card: 'r', who: 'foe', n, ...more }), hurt = (who: string, n: number) => ({ what: 'hurt', card: 'r', who, n });
  const [little, much] = [told(burn(500), hurt('foe', 500)), told(burn(2000), hurt('foe', 2000))];
  expect([little[0]!.slice(0, 2), little[1]!.slice(0, 2)]).toEqual([[8000, 8000], [8000, 7500]]);
  expect(much[0]![2]!).toBeGreaterThan(little[0]![2]!);
  const both = told(burn(1900, { both: true }), hurt('foe', 1900), hurt('you', 1900));
  expect([both[1]!.slice(0, 2), both[2]]).toEqual([[6100, 6100], null]);
});
