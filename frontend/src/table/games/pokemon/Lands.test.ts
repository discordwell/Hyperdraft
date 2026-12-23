import { expect, it } from 'vitest';
import recorded from '../../recorded/pokemon.json';
import type { Beat, Step } from '../../types';
import { comesDown, energyCame, handCame, monCame, usedUp } from './arrive';
import sound from './sound';
import type { PokemonBoard } from './types';

const board = Object.values(recorded).map((r) => r.board as unknown as PokemonBoard).find((b) => b.you.active && b.foe.active)!;
const mine = board.you.active!, theirs = board.foe.active!;
const withEnergy = (b: PokemonBoard, id: string): PokemonBoard => ({
  ...b, you: { ...b.you, hand: b.you.hand.filter((c) => c !== id) },
  cards: { ...b.cards, [mine]: { ...b.cards[mine], energy: [...(b.cards[mine].energy ?? []), { id, type: 'Lightning' }] } },
});

// Attached Energy went back to its place in the hand and faded there (2026-12-23).
it('knows the Energy that has come to a Pokémon, and where from', () => {
  const held = { ...board, you: { ...board.you, hand: [...board.you.hand, 'new-energy'] } };
  expect(energyCame(held, withEnergy(held, 'new-energy'))).toEqual([{ id: 'new-energy', type: 'Lightning', on: mine, from: 'hand' }]);
  const thrown = { ...board, you: { ...board.you, discard: [...board.you.discard, 'old-energy'] } };
  expect(energyCame(thrown, withEnergy(thrown, 'old-energy'))[0].from).toBe('discard');
  expect(energyCame(board, board)).toEqual([]);
  // Energy Switch took it from one Pokémon to another without a sound or a way (2026-12-23).
  const at = (b: PokemonBoard, on: string, energy: { id: string; type: 'Lightning' }[]) => ({ ...b, cards: { ...b.cards, [on]: { ...b.cards[on], energy } } });
  const one = [{ id: 'moved', type: 'Lightning' as const }];
  expect(energyCame(at(at(board, mine, one), theirs, []), at(at(board, mine, []), theirs, one))).toEqual([{ id: 'moved', type: 'Lightning', on: theirs, from: 'mon', off: mine }]);
  expect(monCame({ ...board, you: { ...board.you, active: null } }, board)).toEqual([mine]);
});

const step = (beats: object[], kind = 'attack') => ({ n: 3, by: 'you', kind, label: '', source: mine, targets: [theirs], placement: null, board, beats, undoes: null }) as unknown as Step<PokemonBoard>;
const hears = (beat: object | null, s: Step<PokemonBoard>, usual: string[] = []) =>
  sound.hears({ is: 'beat', step: s, beat: beat as Beat | null, before: board, after: board, theirs: false, usual: usual.map((voice) => ({ voice })) })!.map((c) => c.voice);

// Every blow was heard twice: at its contact, and again as the move settled (2026-12-23).
it('lets a blow be heard once, and a great one as a great one', () => {
  const blow = (n: number) => ({ kind: 'damage', on: theirs, by: mine, n, type: 'Fire' });
  expect(hears(blow(20), step([blow(20)]))).toEqual(['graze', 'sparkFire']);
  expect(hears(blow(120), step([blow(120)]))[0]).toBe('hit');
  expect(hears(blow(240), step([blow(240)]))[0]).toBe('slam');
  expect(hears(blow(0), step([blow(0)]))).toEqual(['blocked']);
  expect(hears(null, step([blow(20)]), ['hit', 'end'])).toEqual(['end']);
});

it('has a voice for every cue it gives, and a place for every board', () => {
  const kinds = ['strike', 'flip', 'damage', 'counters', 'poison', 'burn', 'recoil', 'heal', 'status', 'shrug', 'well', 'ko', 'look', 'find', 'recover', 'discard', 'draw', 'prize', 'mulligan', 'nothing'];
  for (const type of ['Colorless', 'Fire', 'Water', 'Grass', 'Lightning', 'Psychic', 'Darkness', 'Fighting', 'Metal', 'Dragon']) {
    for (const kind of kinds) for (const v of hears({ kind, type, on: mine, by: theirs, n: 60, seat: 'you' }, step([]))) expect(sound.voices).toHaveProperty(v);
  }
  for (const room of sound.room({ page: 'match', board })) expect(sound.rooms).toHaveProperty(room);
});

// "Start with" and "Put on the Bench" answer a question and are no play of their own: nothing was heard (2026-12-23).
it('lets whatever comes to the court be heard, however it came', () => {
  const settles = (before: PokemonBoard, after: PokemonBoard, kind: string) => sound.hears({ is: 'beat', step: step([], kind), beat: null, before, after, theirs: false, usual: [] })!.map((c) => c.voice);
  expect(comesDown({ ...board, you: { ...board.you, active: null } }, board)).toEqual([mine]); // `Lands.tsx` says it when it is down
  const back = { ...board, you: { ...board.you, active: 'other', bench: [mine, ...board.you.bench] } };
  expect(comesDown(back, board)).toEqual([mine]);
  expect(comesDown(board, board)).toEqual([]);
  expect(settles(board, withEnergy(board, 'new-energy'), 'pick')).toEqual(['energy']);
  expect(settles(board, board, 'pick')).toEqual([]);
  expect(settles(board, board, 'attack')).toEqual([`cast${board.cards[mine].type}`]); // one that harms nobody has no beat
});

// Prize cards and cards taken back were dealt from the deck, and your own cards came without a sound after a move that had beats (2026-12-23).
it('knows where your new cards come from, and lets what is drawn be heard', () => {
  const got = (n: number) => ({ ...board, you: { ...board.you, hand: [...board.you.hand, ...Array.from({ length: n }, (_, i) => `new-${i}`)] } });
  const prize = { kind: 'prize', seat: 'you', n: 1 };
  expect(handCame(board, got(2), step([]))).toEqual([{ id: 'new-0', from: 'deck' }, { id: 'new-1', from: 'deck' }]);
  expect(handCame(board, got(1), step([prize]))[0].from).toBe('prizes');
  expect(handCame({ ...board, you: { ...board.you, discard: ['new-0'] } }, got(1), step([]))[0].from).toBe('discard');
  const settles = (n: number, beats: object[]) => sound.hears({ is: 'beat', step: step(beats, 'play'), beat: null, before: board, after: got(n), theirs: false, usual: [{ voice: 'draw' }] })!.map((c) => c.voice);
  expect(settles(1, [])).toEqual(['draw']);
  expect(settles(4, [{ kind: 'discard', seat: 'foe', n: 1 }])).toEqual(['deal', 'deal', 'deal', 'deal']);
  expect(settles(1, [prize])).toEqual([]);
});

it('knows an Item or a Supporter you have used up, and no card that is only thrown away', () => {
  const id = board.you.hand.find((c) => board.cards[c]?.kind === 'Item' || board.cards[c]?.kind === 'Supporter') ?? 'an-item';
  const held = { ...board, you: { ...board.you, hand: [...board.you.hand.filter((c) => c !== id), id] }, cards: { ...board.cards, [id]: { ...board.cards[id], kind: 'Item' as const } } };
  const after = { ...held, you: { ...held.you, hand: held.you.hand.filter((c) => c !== id), discard: [...held.you.discard, id] } };
  expect(usedUp(held, after, { source: id, by: 'you' })).toBe('Item');
  expect(usedUp(held, after, { source: 'another', by: 'you' })).toBeNull();
  expect(usedUp(held, after, { source: id, by: 'foe' })).toBeNull();
  expect(usedUp(after, after, { source: id, by: 'you' })).toBeNull();
  const told = (is: 'move' | 'beat', beats: object[]) => sound.hears({ is, step: { ...step(beats, 'play'), source: id }, beat: null, before: held, after, theirs: false, usual: [] })?.map((c) => c.voice) ?? [];
  expect([told('move', []), told('beat', [])]).toEqual([[], ['item']]);
  expect([told('move', [{ kind: 'draw', seat: 'foe', n: 6 }]), told('beat', [{ kind: 'draw', seat: 'foe', n: 6 }])]).toEqual([['item'], []]); // it shines, and then its work is seen
});
