import { expect, it } from 'vitest';
import { insideOf } from '../Log';
import type { GameModule } from '../module';
import type { Move, Page, Step } from '../types';
import { magic, outOf } from './rules';
import type { MagicBoard } from './shape';

const side = (creatures: string[], more = {}) => ({ creatures, others: [], hand: [], lands: [], graveyard: [], exile: [], life: 20, ...more });
const board = (creatures: string[], more = {}) => ({ turn: 7, active: 'foe', combat: null, stack: [], cards: { cub: { name: 'Badgermole Cub', power: 2 }, elf: { name: 'Llanowar Elves', power: 1 } }, you: side([]), foe: side(creatures, more) });
const step = (label: string, after: object) => ({ n: 3, by: 'you', kind: 'resolve', label, source: null, targets: [], undoes: null, beats: [], board: after }) as unknown as Step;
const told = (label: string, after: object) => {
  const at = step(label, after), before = board(['cub', 'elf']);
  return [magic.tell!(at as never, before as never), ...insideOf(at, before as never, magic as unknown as GameModule, {} as Omit<Page, 'steps'>).map((l) => l.says)];
};

it('the record says once who is gone, in the line of what did it, and not again under it', () => {
  const iceberg = "Aang's Iceberg's ability: their Badgermole Cub exiled";
  expect(told(iceberg, board(['elf'], { exile: ['cub'] }))).toEqual([`· ${iceberg}`]);
  expect(told(iceberg, board([], { exile: ['cub'], graveyard: ['elf'] }))).toEqual([`· ${iceberg}, Llanowar Elves dies`]);
  expect(told('Day of Judgment', board([], { graveyard: ['cub', 'elf'] }))).toEqual(['· Day of Judgment: Badgermole Cub and Llanowar Elves die']);
});

it('nobody has a turn yet while the hands are drawn and paid for: the strip asks for the card that goes to the bottom, and no turn is called', () => {
  const at = (turn: number, step: string, kind: string) => ({ ...board([]), turn, step, active: 'you', ask: { kind } }) as unknown as MagicBoard;
  const said = (b: MagicBoard) => [magic.turnName!(b), magic.yourMove!(b), magic.banner!(b)];
  expect(said(at(0, 'mulligan', 'mulligan'))).toEqual(['The first hand', 'Keep this hand?', null]);
  expect(said(at(0, 'mulligan', 'choose'))).toEqual(['The first hand', 'What goes to the bottom?', null]);
  expect(said(at(1, 'mulligan', 'choose'))).toEqual(['The first hand', 'What goes to the bottom?', null]); // the drafted game counts from one
  expect(said(at(1, 'main1', 'main'))).toEqual(['Turn 1', undefined, 'Your turn']);
});

// The critic, 2026-12-24: what an answer hung on stood nowhere.
it('the question names the X of the spell that is to be answered', () => {
  const asked = (stack: object) => magic.yourMove!({ ...board([]), turn: 5, step: 'main1', active: 'foe', ask: { kind: 'respond' }, stack: [{ name: "Nature's Rhythm", by: 'foe', kind: 'spell', x: null, ...stack }] } as unknown as MagicBoard);
  expect([asked({ x: 4 }), asked({ x: 0 }), asked({}), asked({ kind: 'trigger', x: 2 })]).toEqual(["Theirs: Nature's Rhythm, X = 4. Your answer?", "Theirs: Nature's Rhythm, X = 0. Your answer?", "Theirs: Nature's Rhythm. Your answer?", "Theirs: Nature's Rhythm. Your answer?"]);
});

// On 2026-12-23 Marang River Regent, put down where Llanowar Elves stood, had chosen the elves to go back to the hand.
it('a creature let go on one of theirs means that one with what it asks; let go on your own ground it means nobody', () => {
  const b = { ...board(['cub']), you: side(['elf']), ask: { kind: 'target', source: 'regent' } } as unknown as MagicBoard;
  expect([magic.asking!(b, 'cub'), magic.asking!(b, 'elf')]).toEqual(['regent', null]);
});

// The critic, 2026-12-23: what was brought back or made was simply there.
it('what nobody played comes from where it was: its pile, who made it, or the library', () => {
  const before = { ...board(['elf'], { graveyard: ['cub'], hand_size: 2 }), you: side([], { hand_size: 2 }) }, cards = { ...before.cards, wolf: { name: 'Wolf', token: true }, bat: { name: 'Bat' }, wood: { name: 'Forest', types: ['Land'] } };
  const now = { ...before, cards, foe: side(['elf', 'cub', 'wolf', 'bat'], { hand_size: 2, lands: ['wood'] }) } as unknown as MagicBoard, from = (id: string, source: string | null = 'elf') => outOf(id, { source }, before as unknown as MagicBoard, now);
  expect([from('cub'), from('wolf'), from('bat'), from('wood')]).toEqual(['zone:foe.graveyard', 'thing:elf', 'zone:foe.library', null]);
  expect(from('wolf', null)).toBeNull(); // nobody says who made it
  expect(outOf('bat', { source: 'elf' }, { ...before, foe: { ...before.foe, hand_size: 3 } } as unknown as MagicBoard, now)).toBeNull(); // it was in their hand
});

// Burst Lightning let go in the middle of the table burned one's own Hired Claw, which lay nearest (2026-12-24).
it('a spell that hurts asks first when it is let go on your own, and one that helps does not', () => {
  const texts = { burn: 'Kicker {4}\nThis spell deals 2 damage to any target.', kill: 'Destroy target creature or planeswalker.', shrink: 'Target creature gets -3/-3 until end of turn.', path: 'Exile target creature. Its controller gains life.', hold: "Enchant creature\nWhen this Aura enters, tap enchanted creature.\nEnchanted creature doesn't untap during its controller's untap step.", back: "Return target nonland permanent to its owner's hand.",
    count: 'This spell deals damage equal to 2 plus the number of Lesson cards in your graveyard to target creature.', charm: 'Choose one —\n• This spell deals 4 damage to target player.\n• Target creature gains double strike until end of turn.',
    blink: 'Exile target creature you control, then return it to the battlefield.', grow: 'Target creature gets +3/+3 until end of turn.', bite: 'Target creature you control deals damage equal to its power to target creature you don\u2019t control.' };
  const table = { you: { id: 'p1', ...side(['cub']) }, foe: { id: 'p2', ...side(['elf']) }, cards: Object.fromEntries(Object.entries(texts).map(([id, text]) => [id, { text, modes: id === 'charm' ? ['This spell deals 4 damage to target player.', 'Target creature gains double strike until end of turn.'] : [] }])) } as unknown as MagicBoard;
  const asks = (source: string, at: string, kind = 'cast', modes: number[] = []) => magic.asksFirst!({ kind, source, targets: [at], modes } as unknown as Move, table);
  expect(Object.keys(texts).filter((id) => asks(id, 'cub', 'cast', id === 'charm' ? [1] : []))).toEqual(['burn', 'kill', 'shrink', 'path', 'hold', 'back', 'count']);
  expect(asks('charm', 'p1', 'cast', [0])).toBe(true);
  expect([asks('burn', 'elf'), asks('burn', 'p2'), asks('burn', 'p1'), asks('burn', 'cub', 'act')]).toEqual([false, false, true, false]);
});
