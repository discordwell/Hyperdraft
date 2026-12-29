/** What the page says of a match of Magic is so, and is said once. */
import { expect, it } from 'vitest';
import { insideOf } from '../Log';
import { agreed } from '../kit/compare';
import type { GameModule } from '../module';
import type { Move, Page, Step } from '../types';
import { gives } from './gift';
import { magic, tell } from './rules';
import { answerSays, awayIn, keepsSays } from './says';
import type { Card, Item, MagicBoard } from './shape';
import { doesOf } from './strikes';
import { idle, lastSaid } from './tells';

const side = (id: string, creatures: string[] = [], more: object = {}) => ({ id, life: 20, creatures, others: [], lands: [], graveyard: [], exile: [], hand: [], hand_size: 0, library: 9, ...more });
const CARDS = Object.fromEntries(Object.entries({ a: 'Goblin', b: 'Goblin', c: 'Goblin', h: 'Hellrider', cub: 'Badgermole Cub', elf: 'Llanowar Elves' }).map(([id, name]) => [id, { name, line: 'Creature', text: '', power: 1, toughness: 1 }]));
const board = (you: object = side('p1'), foe: object = side('p2'), more: object = {}) => ({ active: 'foe', step: 'main1', turn: 7, stack: [], combat: null, ask: null, you, foe, cards: CARDS, ...more }) as unknown as MagicBoard;
const step = (kind: string, label: string, after: MagicBoard, more: object = {}) => ({ n: 3, by: 'you', kind, label, source: null, targets: [], undoes: null, beats: [], board: after, ...more }) as unknown as Step<MagicBoard>;
const blow = (...blows: [string, string, number][]) => ({ kind: 'blow', source: blows[0][0], targets: blows.map(([, to]) => to), blows });

// 2026-12-23 and 24: "Gone: Restoration Angel", and she lay in the graveyard; the same creature told as gone in two lines.
it('the record says once who is gone and where to, in the line of what did it', () => {
  const before = board(side('p1'), side('p2', ['cub', 'elf'])), told = (label: string, after: MagicBoard) => {
    const at = step('resolve', label, after);
    return [tell(at, before), ...insideOf(at as Step, before as never, magic as unknown as GameModule, {} as Omit<Page, 'steps'>).map((l) => l.says)];
  };
  const iceberg = "Aang's Iceberg's ability: their Badgermole Cub exiled";
  expect(told(iceberg, board(side('p1'), side('p2', ['elf'], { exile: ['cub'] })))).toEqual([`· ${iceberg}`]);
  expect(told(iceberg, board(side('p1'), side('p2', [], { exile: ['cub'], graveyard: ['elf'] })))).toEqual([`· ${iceberg}, Llanowar Elves dies`]);
  expect(told('Day of Judgment', board(side('p1'), side('p2', [], { graveyard: ['cub', 'elf'] })))).toEqual(['· Day of Judgment: Badgermole Cub and Llanowar Elves die']);
});

// 2026-12-24: "Combat damage: you take 9" on the last page as soon as somebody had blocked, and not who had hit.
it('the last page names all who hit in the last fight, blocked or not, or that the lands did not come', () => {
  const at = (life: number, lands = 4) => board(side('p1', ['elf'], { life, lands: Array.from({ length: lands }, (_, i) => `l${i}`) }), side('p2', ['a', 'b', 'c', 'h'], { lands: Array.from({ length: 6 }, (_, i) => `m${i}`) }), { turn: 13 });
  const fight = (lands?: number) => [step('attack', '', at(9, lands)), step('damage', '', at(7, lands), { by: 'foe', beats: [blow(['h', 'p1', 2])] }),
    step('damage', '', at(-1, lands), { by: 'foe', beats: [blow(['a', 'p1', 3]), blow(['b', 'elf', 2], ['elf', 'b', 1]), blow(['c', 'p1', 3], ['h', 'p1', 2])] }), step('over', '', at(-1, lands))];
  expect(lastSaid(fight(), false)).toBe('Hellrider and two Goblins hit you for 10');
  expect(lastSaid(fight(3), false)).toBe('3 lands in 7 turns.');
  // 2026-12-29: "1 land in 6 turns", and the other one had fought as a creature and fallen: with it they were four.
  const awake = (b: MagicBoard) => ({ ...b, you: { ...b.you, creatures: [...b.you.creatures, 'tomb'] }, cards: { ...b.cards, tomb: { name: 'Overgrown Tomb', line: 'Land Creature' } } }) as unknown as MagicBoard;
  expect(lastSaid(fight(3).map((s, i) => (i ? s : { ...s, board: awake(s.board) })), false)).toBe('Hellrider and two Goblins hit you for 10');
  // 2026-12-28: "Elf Warrior, ? and Myr hit them for 8": a token that dies in the fight is on no board after it.
  const without = (gone: string, b: MagicBoard) => ({ ...b, cards: Object.fromEntries(Object.entries(b.cards).filter(([id]) => id !== gone)) });
  expect(lastSaid(fight().map((s) => (s.kind === 'attack' ? s : { ...s, board: without('h', s.board) })), false)).toBe('Hellrider and two Goblins hit you for 10');
  expect(lastSaid([step('damage', '', at(7), { beats: [blow(['h', 'p1', 2])] }), step('resolve', '', at(0)), step('over', '', at(0))], false)).toBeNull();
});

// 2026-12-23: a turn was called while the hands were still drawn. 2026-12-24: what an answer hung on, the X of their spell, stood nowhere.
it('the strip asks for what is really asked: the hand before the first turn, and their spell with its X', () => {
  const asked = (at: string, kind: string, more: object = {}) => { const b = board(side('p1'), side('p2'), { turn: 1, step: at, active: 'you', ask: { kind }, ...more }); return [magic.yourMove!(b), magic.banner!(b)]; };
  expect(asked('mulligan', 'mulligan')).toEqual(['Keep this hand?', null]);
  expect(asked('mulligan', 'choose')).toEqual(['What goes to the bottom?', null]);
  expect(asked('main1', 'main')).toEqual([undefined, 'Your turn']);
  expect(asked('main1', 'respond', { stack: [{ name: "Nature's Rhythm", by: 'foe', kind: 'spell', x: 4 }] })[0]).toBe("Theirs: Nature's Rhythm, X = 4. Your answer?");
});

const TEXTS = {
  burn: 'Kicker {4}\nThis spell deals 2 damage to any target.', kill: 'Destroy target creature or planeswalker.', shrink: 'Target creature gets -3/-3 until end of turn.', back: "Return target nonland permanent to its owner's hand.",
  aura: "Enchant creature\nWhen this Aura enters, tap enchanted creature.\nEnchanted creature doesn't untap during its controller's untap step.", count: 'This spell deals damage equal to 2 plus the number of Lesson cards in your graveyard to target creature.',
  blink: 'Exile target creature you control, then return it to the battlefield.', grow: 'Target creature gets +3/+3 until end of turn.', bite: 'Target creature you control deals damage equal to its power to target creature you don\u2019t control.',
};
// 2026-12-24: Burst Lightning let go in the middle of the table burned one's own Hired Claw. 2026-12-23: Marang River Regent, put down where their Llanowar Elves stood, had chosen the elves.
it('a spell that hurts asks first when it is let go on your own; a creature put down on one of theirs means that one, on your own ground nobody', () => {
  const table = board(side('p1', ['cub']), side('p2', ['elf']), { cards: Object.fromEntries(Object.entries(TEXTS).map(([id, text]) => [id, { text, modes: [] }])) });
  const asks = (source: string, at: string) => magic.asksFirst!({ kind: 'cast', source, targets: [at], modes: [] } as unknown as Move, table);
  expect(Object.keys(TEXTS).filter((id) => asks(id, 'cub'))).toEqual(['burn', 'kill', 'shrink', 'back', 'aura', 'count']);
  expect([asks('burn', 'elf'), asks('burn', 'p2'), !!asks('burn', 'p1')]).toEqual([false, false, true]);
  const regent = board(side('p1', ['elf']), side('p2', ['cub']), { ask: { kind: 'target', source: 'regent' } });
  expect([magic.asking!(regent, 'cub'), magic.asking!(regent, 'elf')]).toEqual(['regent', null]);
});

// 2026-12-23: Travel Preparations wore a skull over what it made larger (its flashback says "exile it"), and Vivien Reid one while she was cast, for what she could do turns later. Gearhulk's counters were ringed in the red of an exile.
it('the sign over a creature is read from what will happen to it, and not from a cost, a reminder or a later turn', () => {
  const does = (line: string, text: string) => doesOf({ kind: 'spell', text: '', targets: [] } as unknown as Item, { line, text } as Card), grows = 'Put a +1/+1 counter on each of up to two target creatures.\nFlashback {1}{W} (You may cast this card from your graveyard for its flashback cost. Then exile it.)';
  expect(does('Sorcery', grows)).toBe('grow');
  expect(does('Instant', 'Exile target creature. Its controller gains life equal to its power.')).toBe('kill');
  expect(does('Instant', 'Counter target spell unless its controller pays {3}. If that spell is countered this way, exile it.')).toBe('stop');
  expect(does('Creature — Zombie', 'Deathtouch\nWhen this creature enters, destroy target nonblack creature.')).toBe('kill');
  expect(does('Legendary Planeswalker — Vivien', '+1: Look at the top four cards of your library.\n−3: Destroy target artifact, enchantment, or creature with flying.')).toBeNull();
  expect(does('Creature — Devil', '{T}: This creature deals 1 damage to any target.')).toBeNull();
  expect([grows, 'Trample\nWhen this creature enters, distribute four +1/+1 counters among any number of target creatures you control.', TEXTS.grow, TEXTS.shrink, TEXTS.aura].map(gives)).toEqual([true, true, true, false, false]);
});

// 2026-12-24: an exiled creature did not say whether it comes back; the button "Scry 2" said nothing under the pointer.
it('an exiled card says whether it comes back, and an answer without a card says what it does', () => {
  const away = (more: object) => awayIn(board(side('p1'), side('p2'), { cards: { elf: { name: 'Elf', ...more } } }), 'elf', { kind: 'dies', from: 'foe.creatures', to: 'foe.exile' } as const);
  expect([away({ held_by: 'Seam Rip' }), away({ returns: 'end' }), away({})]).toEqual([expect.stringMatching(/as long as Seam Rip/), expect.stringMatching(/comes back when this turn ends/), expect.stringMatching(/does not come back/)]);
  expect(keepsSays({ name: 'Keen-Eyed Curator', held: ['elf'] } as Card, board())).not.toMatch(/comes? back/); // it only counts them there
  const asks = board(side('p1'), side('p2'), { ask: { kind: 'choice', source: 'h' } });
  expect(['Scry 2', 'Gain 3 life', 'Two +1/+1 counters', 'no more', 'pay 3'].filter((label) => !answerSays({ label: `Hellrider: ${label}` }, asks))).toEqual([]);
  expect(answerSays({ label: 'Hellrider: Gain 3 life' }, asks)).toContain('from 20 to 23');
});

// Told wrong to players, 2026-12-29: "uses Unearth" of a card that was only cycled, and Ragavan "died" where Kari Zev exiles him.
it('a card that is cycled is not used, and a token that is exiled does not die', () => {
  expect(tell({ kind: 'act', by: 'foe', label: 'Unearth: Cycle' })).toBe('cycles Unearth');
  const side = (creatures: string[]) => ({ id: 'x', creatures, others: [], lands: [], graveyard: [], exile: [], hand: [] });
  const at = (creatures: string[], text: string) => ({ you: { ...side(creatures), id: 'you' }, foe: { ...side([]), id: 'foe' }, stack: text ? [{ id: 's', card: null, name: 'Kari Zev', by: 'you', kind: 'trigger', text, targets: [], x: null }] : [], cards: { r: { name: 'Ragavan', token: true, power: 2, toughness: 1 } } }) as unknown as MagicBoard;
  const says = (text: string) => tell({ kind: 'resolve', by: 'you', label: "Kari Zev's ability happens", board: at([], '') }, at(['r'], text));
  expect([says('Exile that token at end of combat.'), says('Sacrifice a creature.')]).toEqual([expect.stringMatching(/Ragavan goes into exile/), expect.stringMatching(/Ragavan dies/)]);
});

// Who filmed the draft a third time, 2026-12-29: Overrun went to the table with nobody there to overrun with, and nothing said so.
it('a spell that would change nothing on the table is known, one that makes somebody larger is not', () => {
  const spell = { ...CARDS, o: { name: 'Overrun', line: 'Sorcery', text: '' } }, hand = { hand: ['o'], hand_size: 1 }, spent = { hand: [], hand_size: 0, graveyard: ['o'], lands: [] };
  const none = board(side('p1', [], hand), undefined, { cards: spell }), some = board(side('p1', ['a'], hand), undefined, { cards: spell });
  expect(idle('o', none, board(side('p1', [], spent), undefined, { cards: spell }))).toBe(true);
  expect(idle('o', some, board(side('p1', ['a'], spent), undefined, { cards: { ...spell, a: { ...CARDS.a, power: 4, toughness: 4 } } }))).toBe(false);
});

// Two who filmed it, 2026-12-29: Electrolyze and Burst Lightning, held over whom they hit, showed nothing.
it('of two ways of the same spell what both do at the least is known: who dies in either, the smaller damage', () => {
  const now = board(undefined, side('p2', ['a', 'b'])), then = (dead: string[], life: number, more: object = {}) => board(undefined, side('p2', ['a', 'b'].filter((id) => !dead.includes(id)), { life, graveyard: dead }), more);
  expect(agreed(now, then(['a'], 18), then(['a', 'b'], 16), true)).toMatchObject({ foe: { creatures: ['b'], graveyard: ['a'], life: 18 } });
  expect(agreed(now, then([], 20), then([], 16), true)).toMatchObject({ foe: { life: 20 } });
});
