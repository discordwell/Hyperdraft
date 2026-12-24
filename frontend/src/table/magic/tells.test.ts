import { expect, it } from 'vitest';
import type { Step } from '../types';
import type { Card, MagicBoard } from './shape';
import { tell } from './rules';
import { blowOf, type Hit } from './strikes';
import { lastSaid } from './tells';

const NAMES: Record<string, string> = { a: 'Goblin', b: 'Goblin', c: 'Goblin', h: 'Hellrider', e: 'Elf', r: 'Restoration Angel', m: 'Clue' };
const side = (id: string, creatures: string[], more: object = {}) => ({ id, life: 20, creatures, others: [], lands: [], graveyard: [], exile: [], hand: [], hand_size: 0, library: 9, ...more });
/** The table with these of theirs and of yours on it, and what lies in your graveyard and in exile. */
const board = (theirs: string[], mine: string[], grave: string[] = [], exile: string[] = [], others: string[] = []) => ({
  active: 'foe', step: 'damage', turn: 5, stack: [], combat: null, ask: null, you: side('p1', mine, { graveyard: grave, exile, others }), foe: side('p2', theirs),
  cards: Object.fromEntries(Object.entries(NAMES).map(([id, name]) => [id, id === 'm' ? { name, line: 'Artifact', text: '', token: true } : { name, line: 'Creature', text: '', power: 1, toughness: 1 }])) as unknown as Record<string, Card>,
}) as unknown as MagicBoard;
const blow = (...blows: Hit[]) => ({ kind: 'blow', source: blows[0][0], targets: blows.map(([, to]) => to), blows });
const damage = (label: string, after: MagicBoard, ...beats: object[]) => ({ kind: 'damage', by: 'foe', label, board: after, beats, source: null }) as unknown as Step<MagicBoard>;

// The critic, 2026-12-23: "Combat damage: you take 1", and under it "Gene Pollinator hits you for 1".
it('the sum of a fight is said only where it is one', () => {
  const at = board(['a', 'h'], []);
  expect(tell(damage('Combat damage: you take 1', at, blow(['a', 'p1', 1])), at)).toBe('· Combat damage');
  expect(tell(damage('Combat damage: you take 5', at, blow(['a', 'p1', 1]), blow(['h', 'p1', 4])), at)).toBe('· Combat damage: you take 5');
});

// The same: "Goblin hits you for 3, Goblin hits you for 1, Goblin hits you for 1" on the last page.
it('those who hit the same one are told together', () => {
  const at = board(['a', 'b', 'c', 'h'], ['e']), says = (...hits: Hit[]) => blowOf(blow(...hits), at).says;
  expect(says(['a', 'p1', 3], ['b', 'p1', 1], ['c', 'p1', 1])).toBe('Three Goblins hit you for 5');
  expect(says(['h', 'p1', 4], ['a', 'p1', 1], ['b', 'p1', 1])).toBe('Hellrider and two Goblins hit you for 6');
  expect(says(['a', 'e', 2], ['e', 'a', 1])).toBe('Goblin hits Elf for 2, Elf hits Goblin for 1');
});

// The same: "Gone: Restoration Angel", and she lay in the graveyard.
it('who dies is told once, with what killed them, and who is only out of the match is not called dead', () => {
  const was = board(['a'], ['e', 'r']), one = blow(['a', 'r', 4], ['r', 'a', 3]), other = blow(['a', 'p1', 1]), step = damage('Combat damage: you take 1', board([], ['e'], ['r']), one, other);
  expect(blowOf(one, was, step).says).toBe('Goblin hits Restoration Angel for 4, Restoration Angel hits Goblin for 3. Restoration Angel dies');
  expect(blowOf(other, was, step).says).toBe('Goblin hits you for 1');
  const does = (label: string, after: MagicBoard, more: object = {}) => tell({ kind: 'resolve', by: 'foe', label, board: after, ...more }, was);
  expect(does('Doom Blade happens', board(['a'], ['e'], ['r']))).toBe('· Doom Blade: Restoration Angel dies');
  expect(does("Shriekmaw's ability happens", board(['a'], ['e'], ['r']))).toBe("· Shriekmaw's ability: Restoration Angel dies");
  expect(does("Shriekmaw's ability happens", was)).toBe('');
  expect(does('Journey to Nowhere: your Restoration Angel exiled', board(['a'], ['e'], [], ['r']))).toBe('· Journey to Nowhere: your Restoration Angel exiled');
  expect(does('Your turn', board(['a'], ['e'], [], ['r']), { kind: 'turn', by: 'you' })).toBe('· Your turn. Restoration Angel goes into exile');
  expect(tell({ kind: 'act', by: 'you', label: 'Clue: Sacrifice: draw a card', source: 'm', board: was }, board(['a'], ['e', 'r'], [], [], ['m']))).toBe('uses Clue');
});

// The critic, 2026-12-24: "Combat damage: you take 9" on the last page as soon as somebody had blocked, where it says else who hit.
it('the last page names all who hit in the last fight, blocked or not, and half the lands as the reason', () => {
  const at = (life: number, mine = 4, theirs = 5) => { const b = board(['a', 'b', 'c', 'h'], ['e']); return { ...b, turn: 13, you: { ...b.you, life, lands: Array(mine).fill('l') }, foe: { ...b.foe, lands: Array(theirs).fill('l') } } as MagicBoard; };
  const step = (kind: string, life: number, beats: object[] = [], ...lands: number[]) => ({ kind, by: 'foe', undoes: null, label: '', source: null, targets: [], beats, board: at(life, ...lands) }) as unknown as Step<MagicBoard>;
  const fight = [step('main', 9), step('attack', 9), step('block', 9), step('damage', 7, [blow(['h', 'p1', 2])]), step('damage', -1, [blow(['a', 'p1', 3]), blow(['b', 'e', 2], ['e', 'b', 1]), blow(['c', 'p1', 3], ['h', 'p1', 2])]), step('over', -1)];
  expect(lastSaid(fight, false)).toBe('Hellrider and two Goblins hit you for 10');
  expect(lastSaid(fight.map((s) => ({ ...s, board: at(s.board.you.life, 3, 6) })), false)).toBe('3 lands in 7 turns.');
  expect(lastSaid([...fight.slice(0, 4), step('resolve', 0), step('over', 0)], false)).toBeNull();
  expect(lastSaid(fight.slice(0, 4), null)).toBeNull();
});
